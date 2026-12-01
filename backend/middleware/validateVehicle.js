const { parsePositiveInt } = require('../utils/validation');

// Première automobile (Benz Patent-Motorwagen) : même borne que la contrainte CHECK en base
const MIN_YEAR = 1886;
const MAX_TEXT_LENGTH = 50;
// 2 à 20 caractères : lettres, chiffres, tirets ou espaces (formats français actuels, anciens et étrangers)
const PLATE_PATTERN = /^[A-Z0-9][A-Z0-9 -]{0,18}[A-Z0-9]$/;
// Champs texte obligatoires et leur libellé dans les messages d'erreur
const REQUIRED_TEXT_FIELDS = [
  { name: 'marque', label: 'La marque' },
  { name: 'modele', label: 'Le modèle' }
];

function isEmpty(value) {
  return value === undefined || value === null || value === '';
}

/**
 * Middleware : valide et normalise le corps d'une requête d'ajout ou de modification de véhicule.
 * Renvoie 400 avec toutes les erreurs, ou range les données propres dans req.vehicleData.
 * Seuls les champs connus sont repris : un champ inattendu (id, created_at…) est ignoré.
 */
function validateVehicle(req, res, next) {
  const body = req.body || {};
  const errors = [];
  const data = {};

  const plate = typeof body.immatriculation === 'string' ? body.immatriculation.trim().toUpperCase() : '';
  if (!PLATE_PATTERN.test(plate)) {
    errors.push("L'immatriculation est obligatoire (2 à 20 caractères : lettres, chiffres, tirets ou espaces).");
  }
  data.immatriculation = plate;

  for (const { name, label } of REQUIRED_TEXT_FIELDS) {
    const value = typeof body[name] === 'string' ? body[name].trim() : '';
    if (!value || value.length > MAX_TEXT_LENGTH) {
      errors.push(`${label} est obligatoire (${MAX_TEXT_LENGTH} caractères maximum).`);
    }
    data[name] = value;
  }

  if (isEmpty(body.annee)) {
    data.annee = null;
  } else {
    // Borne haute vérifiée ici : une fonction comme CURDATE() est interdite dans un CHECK
    const maxYear = new Date().getFullYear() + 1;
    const year = parsePositiveInt(body.annee);
    if (year === null || year < MIN_YEAR || year > maxYear) {
      errors.push(`L'année doit être un nombre entier entre ${MIN_YEAR} et ${maxYear}.`);
    }
    data.annee = year;
  }

  if (isEmpty(body.client_id)) {
    data.client_id = null;
  } else {
    const clientId = parsePositiveInt(body.client_id);
    if (clientId === null) {
      errors.push('Le client sélectionné est invalide.');
    }
    data.client_id = clientId;
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors.join(' '), errors });
  }

  req.vehicleData = data;
  return next();
}

module.exports = {
  validateVehicle
};
