const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { requireAuth } = require('../middleware/authMiddleware');

// Routes d'authentification publiques
router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.get('/me', authController.me);

// Exemple de route protégée (démontre le middleware requireAuth)
router.get('/protected-data', requireAuth, (req, res) => {
  res.json({
    message: 'Données sécurisées accessibles uniquement aux utilisateurs connectés',
    user: req.session.user
  });
});

module.exports = router;
