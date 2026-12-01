const bcrypt = require('bcryptjs');
const db = require('../config/db');

/**
 * Connexion (Équivalent du traitement POST dans login.php)
 */
async function login(req, res) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez remplir tous les champs.'
      });
    }

    // Recherche de l'utilisateur par nom d'utilisateur
    const [rows] = await db.query(
      'SELECT id, username, password, email, is_active FROM users WHERE username = ?',
      [username.trim()]
    );

    const user = rows[0];

    // Vérification de l'utilisateur et du mot de passe haché (bcrypt)
    // bcryptjs est compatible avec les hashs PHP bcrypt ($2y$, $2a$, $2b$)
    let isPasswordValid = false;
    if (user) {
      // Normalisation éventuelle du préfixe si nécessaire ($2y$ vers $2a$/$2b$ ou natif)
      const formattedHash = user.password.replace(/^\$2y\$/, '$2a$');
      isPasswordValid = await bcrypt.compare(password, formattedHash);
    }

    if (!user || !isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Identifiants invalides, veuillez réessayer.'
      });
    }

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'Votre compte est inactif.'
      });
    }

    // Authentification réussie : stockage dans la session (équivalent $_SESSION en PHP)
    const sessionUserData = {
      id: user.id,
      username: user.username,
      email: user.email
    };

    req.session.user = sessionUserData;

    return res.status(200).json({
      success: true,
      message: 'Connexion réussie',
      user: sessionUserData
    });
  } catch (error) {
    console.error('[AuthController.login] Erreur :', error);
    return res.status(500).json({
      success: false,
      message: 'Une erreur interne est survenue.'
    });
  }
}

/**
 * Déconnexion (Équivalent de logout.php)
 */
function logout(req, res) {
  if (req.session) {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: 'Erreur lors de la déconnexion.'
        });
      }
      res.clearCookie('connect.sid');
      return res.status(200).json({
        success: true,
        message: 'Déconnexion réussie.'
      });
    });
  } else {
    return res.status(200).json({
      success: true,
      message: 'Déjà déconnecté.'
    });
  }
}

/**
 * État de l'authentification (Vérification de la session active)
 */
function me(req, res) {
  if (req.session && req.session.user) {
    return res.status(200).json({
      authenticated: true,
      user: req.session.user
    });
  }
  return res.status(200).json({
    authenticated: false,
    user: null
  });
}

module.exports = {
  login,
  logout,
  me
};
