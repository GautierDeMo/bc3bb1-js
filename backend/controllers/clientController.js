const db = require('../config/db');
const { sendServerError } = require('../utils/httpResponses');

/**
 * Liste des clients, pour le choix du client dans le formulaire véhicule
 */
async function listClients(_req, res) {
  try {
    const [rows] = await db.query('SELECT id, nom, prenom FROM clients ORDER BY nom, prenom');
    return res.status(200).json({
      success: true,
      clients: rows
    });
  } catch (error) {
    return sendServerError(res, 'ClientController.listClients', error);
  }
}

module.exports = {
  listClients
};
