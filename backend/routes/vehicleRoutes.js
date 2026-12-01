const express = require('express');
const router = express.Router();
const vehicleController = require('../controllers/vehicleController');
const { requireAuth } = require('../middleware/authMiddleware');
const { requireJson } = require('../middleware/requireJson');
const { validateVehicle } = require('../middleware/validateVehicle');

// Toutes les routes véhicules sont réservées aux utilisateurs connectés
router.use(requireAuth);
router.use(requireJson);

router.get('/', vehicleController.listVehicles);
router.post('/', validateVehicle, vehicleController.createVehicle);
router.put('/:id', validateVehicle, vehicleController.updateVehicle);
router.delete('/:id', vehicleController.deleteVehicle);

module.exports = router;
