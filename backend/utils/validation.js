/**
 * Convertit une valeur en entier strictement positif, ou renvoie null si elle n'en est pas un.
 * Accepte un nombre ou une chaîne de chiffres (corps JSON, paramètre d'URL, valeur de formulaire).
 */
function parsePositiveInt(value) {
  if (typeof value === 'number') {
    return Number.isInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    const parsed = Number(value.trim());
    return parsed > 0 ? parsed : null;
  }
  return null;
}

module.exports = {
  parsePositiveInt
};
