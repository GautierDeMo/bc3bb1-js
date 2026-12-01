const express = require('express');
const router = express.Router();
const clientController = require('../controllers/clientController');
const { requireAuth } = require('../middleware/authMiddleware');

// Lecture seule, réservée aux utilisateurs connectés
router.use(requireAuth);

router.get('/', clientController.listClients);

module.exports = router;
