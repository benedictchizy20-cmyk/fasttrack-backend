require('dotenv').config();
const express = require('express');
const cors = require('cors');

const shipmentController = require('./controllers/shipmentController');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.get('/api/shipments/all', shipmentController.getAllShipments);
app.get('/api/shipments/track/:code', shipmentController.getShipmentByCode);
app.post('/api/shipments/create', shipmentController.createShipment);
app.patch('/api/shipments/status', shipmentController.updateShipmentStatus);
app.get('/api/receipts/download/:code', shipmentController.downloadReceipt);

// Health Check Route
app.get('/', (req, res) => {
    res.json({ status: "Fast Track Express API is running live 🚀" });
});

// Clean JSON 404 Handler for Unmatched Routes
app.use((req, res) => {
    console.warn(`[404 Unmatched] ${req.method} ${req.originalUrl}`);
    res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Fast Track Express Backend running on port ${PORT}`);
});

// Verification block inside server.js
const resendApiKey = process.env.RESEND_API_KEY;

if (!resendApiKey || resendApiKey.includes('your_')) {
    console.log('\x1b[33m%s\x1b[0m', '⚠️  [Resend Status] RESEND_API_KEY is missing or invalid in .env file (Running in MOCK mode)');
} else {
    console.log('\x1b[32m%s\x1b[0m', `✅ [Resend Status] Connected! Key detected: ${resendApiKey.substring(0, 7)}...`);
}