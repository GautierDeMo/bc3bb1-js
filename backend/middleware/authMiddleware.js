/**
 * Middleware d'authentification
 * Équivalent à la fonction is_logged_in() du fichier functions.php
 */
function requireAuth(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  return res.status(401).json({
    success: false,
    message: 'Accès non autorisé. Veuillez vous connecter.'
  });
}

module.exports = {
  requireAuth
};
