const express = require('express');
const router = express.Router();
const shipmentController = require('../controllers/shipmentController');

router.get('/track/:code', shipmentController.getShipmentByCode);
router.get('/all', shipmentController.getAllShipments);
router.post('/create', shipmentController.createShipment);
router.patch('/status', shipmentController.updateShipmentStatus);
router.get('/receipts/download/:code', shipmentController.downloadReceipt);

module.exports = router;