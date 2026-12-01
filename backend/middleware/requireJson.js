/**
 * Middleware : refuse les requêtes d'écriture qui n'envoient pas du JSON.
 *
 * Un formulaire HTML d'un autre site peut envoyer un POST "application/x-www-form-urlencoded"
 * sans requête preflight CORS, avec le cookie de session (sameSite 'none' en production).
 * Exiger "application/json" force le preflight, que la configuration CORS bloque pour les autres origines.
 */
function requireJson(req, res, next) {
  const hasBody = ['POST', 'PUT', 'PATCH'].includes(req.method);
  if (hasBody && !req.is('application/json')) {
    return res.status(415).json({
      success: false,
      message: 'Le corps de la requête doit être au format JSON.'
    });
  }
  return next();
}

module.exports = {
  requireJson
};
