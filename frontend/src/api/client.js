// URL de base de l'API : vide en local (proxy Vite ou nginx), à définir au déploiement
// si l'API est hébergée sur un autre domaine que le front
const API_BASE_URL = import.meta.env.VITE_API_URL || '';

/**
 * Appel JSON à l'API, avec le cookie de session.
 * Renvoie { ok, status, data } ; lève une erreur seulement si le serveur est injoignable.
 */
export async function apiRequest(path, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    credentials: 'include', // Envoi automatique du cookie de session
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // Une réponse sans corps JSON (erreur de proxy, par exemple) ne doit pas faire planter l'appelant
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
}
