const db = require('../config/db');
const { parsePositiveInt } = require('../utils/validation');
const { sendServerError } = require('../utils/httpResponses');

// Requête de base : chaque véhicule avec son client éventuel (LEFT JOIN garde les véhicules sans client)
const SELECT_VEHICLES = `
  SELECT v.id, v.immatriculation, v.marque, v.modele, v.annee, v.client_id,
          v.created_at, v.updated_at,
          c.nom AS client_nom, c.prenom AS client_prenom
  FROM vehicules v
  LEFT JOIN clients c ON c.id = v.client_id`;

/**
 * Transforme une ligne SQL en objet véhicule, avec le client imbriqué ou null
 */
function toVehicle(row) {
  return {
    id: row.id,
    immatriculation: row.immatriculation,
    marque: row.marque,
    modele: row.modele,
    annee: row.annee,
    client: row.client_id === null
      ? null
      : { id: row.client_id, nom: row.client_nom, prenom: row.client_prenom },
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

async function findVehicleById(id) {
  const [rows] = await db.query(`${SELECT_VEHICLES} WHERE v.id = ?`, [id]);
  return rows[0] ? toVehicle(rows[0]) : null;
}

function sendNotFound(res) {
  return res.status(404).json({ success: false, message: 'Véhicule introuvable.' });
}

function sendInvalidId(res) {
  return res.status(400).json({ success: false, message: 'Identifiant de véhicule invalide.' });
}

/**
 * Traduit les erreurs MySQL attendues en réponses HTTP claires, et masque les autres
 */
function handleDbError(error, res, context) {
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'Un véhicule avec cette immatriculation existe déjà.'
    });
  }
  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({
      success: false,
      message: "Le client sélectionné n'existe pas."
    });
  }
  if (error.code === 'ER_CHECK_CONSTRAINT_VIOLATED') {
    return res.status(400).json({
      success: false,
      message: 'Les données du véhicule sont invalides.'
    });
  }

  return sendServerError(res, `VehicleController.${context}`, error);
}

/**
 * Liste de tous les véhicules, les plus récents en premier
 */
async function listVehicles(_req, res) {
  try {
    const [rows] = await db.query(`${SELECT_VEHICLES} ORDER BY v.created_at DESC, v.id DESC`);
    return res.status(200).json({
      success: true,
      vehicles: rows.map(toVehicle)
    });
  } catch (error) {
    return handleDbError(error, res, 'listVehicles');
  }
}

/**
 * Ajout d'un véhicule (données déjà validées par le middleware validateVehicle)
 */
async function createVehicle(req, res) {
  const data = req.vehicleData;

  try {
    const [result] = await db.query(
      'INSERT INTO vehicules (immatriculation, marque, modele, annee, client_id) VALUES (?, ?, ?, ?, ?)',
      [data.immatriculation, data.marque, data.modele, data.annee, data.client_id]
    );
    const vehicle = await findVehicleById(result.insertId);
    return res.status(201).json({
      success: true,
      message: 'Véhicule ajouté.',
      vehicle
    });
  } catch (error) {
    return handleDbError(error, res, 'createVehicle');
  }
}

/**
 * Modification complète d'un véhicule existant (PUT : tous les champs sont renvoyés,
 * données déjà validées par le middleware validateVehicle)
 */
async function updateVehicle(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (id === null) {
    return sendInvalidId(res);
  }
  const data = req.vehicleData;

  try {
    const [result] = await db.query(
      'UPDATE vehicules SET immatriculation = ?, marque = ?, modele = ?, annee = ?, client_id = ? WHERE id = ?',
      [data.immatriculation, data.marque, data.modele, data.annee, data.client_id, id]
    );
    if (result.affectedRows === 0) {
      return sendNotFound(res);
    }
    const vehicle = await findVehicleById(id);
    return res.status(200).json({
      success: true,
      message: 'Véhicule modifié.',
      vehicle
    });
  } catch (error) {
    return handleDbError(error, res, 'updateVehicle');
  }
}

/**
 * Suppression d'un véhicule
 */
async function deleteVehicle(req, res) {
  const id = parsePositiveInt(req.params.id);
  if (id === null) {
    return sendInvalidId(res);
  }

  try {
    const [result] = await db.query('DELETE FROM vehicules WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return sendNotFound(res);
    }
    return res.status(200).json({ success: true, message: 'Véhicule supprimé.' });
  } catch (error) {
    return handleDbError(error, res, 'deleteVehicle');
  }
}

module.exports = {
  listVehicles,
  createVehicle,
  updateVehicle,
  deleteVehicle
};
