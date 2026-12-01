/**
 * Journalise une erreur inattendue côté serveur et renvoie une réponse 500 générique,
 * sans divulguer le détail technique au client.
 */
function sendServerError(res, context, error) {
  console.error(`[${context}] Erreur :`, error);
  return res.status(500).json({
    success: false,
    message: 'Une erreur interne est survenue.'
  });
}

module.exports = {
  sendServerError
};
