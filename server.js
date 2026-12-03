
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const shipmentController = require('./controllers/shipmentController');

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration
const allowedOrigins = [
    'http://localhost:5500',
    'http://127.0.0.1:5500',
    'https://fast-track-frontend-nine.vercel.app'
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error('Not allowed by CORS'));
    }
}));

app.use(express.json());

// Health Check
app.get('/', (req, res) => {
    res.json({
        status: 'success',
        message: 'Fast Track Express API is running live 🚀'
    });
});

// API Routes
app.get('/api/shipments/all', shipmentController.getAllShipments);
app.get('/api/shipments/track/:code', shipmentController.getShipmentByCode);
app.post('/api/shipments/create', shipmentController.createShipment);
app.patch('/api/shipments/status', shipmentController.updateShipmentStatus);
app.get('/api/receipts/download/:code', shipmentController.downloadReceipt);

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        error: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

// Error Handler
app.use((err, req, res, next) => {
    console.error('Server error:', err.message);

    res.status(500).json({
        error: 'Internal server error'
    });
});

// Start Server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fast Track Express Backend running on port ${PORT}`);
});

// Resend Verification
const resendApiKey = process.env.RESEND_API_KEY;

if (!resendApiKey || resendApiKey.includes('your_')) {
    console.log('⚠️ Resend API key missing or invalid');
} else {
    console.log('✅ Resend API key detected');
}