const supabase = require('../config/supabase');
const PDFDocument = require('pdfkit');
const { sendWhatsAppAlert } = require('../services/whatsappService');
const { sendEmailAlert, sendArrivalEmailAlert } = require('../services/emailService');

const ARRIVED_STATUS = 'Arrived - Waiting to be Cleared';
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function hasReachedTwoDays(createdAt) {
    if (!createdAt) return false;
    const createdDate = new Date(createdAt);
    const now = new Date();

    const startOfCreatedDay = Date.UTC(createdDate.getUTCFullYear(), createdDate.getUTCMonth(), createdDate.getUTCDate());
    const startOfToday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

    return Math.floor((startOfToday - startOfCreatedDay) / MS_PER_DAY) >= 2;
}

/**
 * GET /api/shipments/track/:code
 * Fetch tracking details by code and auto-transition to arrived after 2 calendar days
 */
async function getShipmentByCode(req, res) {
    try {
        const trackingCode = req.params.code.trim().toUpperCase();

        const { data, error } = await supabase
            .from('shipments')
            .select('*')
            .eq('code', trackingCode)
            .single();

        if (error || !data) {
            return res.status(404).json({ error: `Shipment with code ${trackingCode} was not found.` });
        }

        let currentStatus = data.status;
        let currentEta = data.eta || "2 Business Days";
        let currentSpeed = data.speed || "520 knots";
        let timeline = Array.isArray(data.timeline) ? [...data.timeline] : [
            { title: "In Transit", desc: "Package moving on global carrier route", time: "Live", completed: false, active: true },
            { title: "Processed at Hub", desc: "Origin Facility Clearance", time: "1 hour ago", completed: true, active: false }
        ];

        const createdAt = data.created_at;
        const isOlderThanTwoDays = hasReachedTwoDays(createdAt);

        if (isOlderThanTwoDays && currentStatus !== ARRIVED_STATUS && currentStatus !== 'Delivered') {
            currentStatus = ARRIVED_STATUS;
            currentEta = "Arrived at Destination Hub";
            currentSpeed = "0 knots (Stationary)";

            const arrivedAtTime = new Date(new Date(createdAt).getTime() + (2 * MS_PER_DAY)).toLocaleString();
            timeline = timeline.map(step => ({
                ...step,
                completed: true,
                active: false
            }));
            timeline.unshift({
                title: ARRIVED_STATUS,
                desc: `Package arrived at ${data.destination} hub and is waiting to be cleared.`,
                time: arrivedAtTime,
                completed: true,
                active: true
            });

            await supabase
                .from('shipments')
                .update({
                    status: ARRIVED_STATUS,
                    eta: currentEta,
                    speed: currentSpeed,
                    timeline
                })
                .eq('code', data.code);

            sendArrivalEmailAlert({
                code: data.code,
                destination: data.destination,
                receiverName: data.receiver_name,
                senderName: data.sender_name,
                amountPaid: data.amount_paid,
                customerEmail: data.customer_email,
                language: data.language || 'en'
            }).catch(err => console.warn('[Warning] Auto arrival email failed:', err.message));
        } else if (currentStatus === ARRIVED_STATUS) {
            currentEta = "Arrived at Destination Hub";
            currentSpeed = "0 knots (Stationary)";
        }

        const formattedShipment = {
            id: data.id,
            code: data.code,
            status: currentStatus,
            createdAt: data.created_at,
            senderName: data.sender_name,
            receiverName: data.receiver_name,
            receiverAddress: data.receiver_address,
            receiverPostalCode: data.receiver_postal_code,
            amountPaid: data.amount_paid,
            origin: data.origin,
            destination: data.destination,
            transportType: data.transport_type,
            transportDetails: data.transport_details || `${data.transport_type === 'ship' ? 'Ocean Cargo Vessel' : 'Boeing 777 Freight'} - Live Telemetry`,
            eta: currentEta,
            speed: currentSpeed,
            customerPhone: data.customer_phone,
            customerEmail: data.customer_email,
            language: data.language || 'en',
            route: data.route || [
                [40.4168, -3.7038],
                [32.6500, -16.9080],
                [25.7617, -80.1918]
            ],
            timeline
        };

        res.json(formattedShipment);
    } catch (err) {
        console.error('[Controller Error - getShipmentByCode]', err.message);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}

/**
 * GET /api/shipments/all
 * Fetch all database records for Operator Portal table
 */
async function getAllShipments(req, res) {
    try {
        const { data, error } = await supabase
            .from('shipments')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        const formattedList = data.map(item => {
            const isOlderThanTwoDays = hasReachedTwoDays(item.created_at);
            const displayStatus = (isOlderThanTwoDays && item.status !== 'Delivered')
                ? ARRIVED_STATUS
                : item.status;

            return {
                id: item.id,
                code: item.code,
                status: displayStatus,
                senderName: item.sender_name,
                receiverName: item.receiver_name,
                amountPaid: item.amount_paid,
                origin: item.origin,
                destination: item.destination,
                createdAt: item.created_at
            };
        });

        res.json(formattedList);
    } catch (err) {
        console.error('[Controller Error - getAllShipments]', err.message);
        res.status(500).json({ error: 'Failed to fetch database records.' });
    }
}

/**
 * POST /api/shipments/create
 * Register new shipment in Supabase & trigger multi-language webhooks
 */
async function createShipment(req, res) {
    try {
        const payload = req.body;

        if (!payload.code || !payload.origin || !payload.destination) {
            return res.status(400).json({ error: "Missing required fields: code, origin, and destination are mandatory." });
        }

        const dbRecord = {
            code: payload.code.trim().toUpperCase(),
            status: payload.status || 'In Transit',
            sender_name: payload.senderName || '',
            receiver_name: payload.receiverName || '',
            receiver_address: payload.receiverAddress || '',
            receiver_postal_code: payload.receiverPostalCode || '',
            amount_paid: parseFloat(payload.amountPaid || 0),
            origin: payload.origin,
            destination: payload.destination,
            transport_type: payload.transportType || 'plane',
            transport_details: payload.transportType === 'ship' ? 'Ocean Cargo Vessel' : 'Air Freight Flight',
            eta: payload.eta || '2 Business Days',
            speed: payload.speed || '520 knots',
            customer_phone: payload.customerPhone || '',
            customer_email: payload.customerEmail || '',
            language: payload.language || 'en',
            route: payload.route || [
                [40.4168, -3.7038],
                [32.6500, -16.9080],
                [25.7617, -80.1918]
            ],
            timeline: payload.timeline || [
                { title: "In Transit", desc: "Carrier en route to destination", time: "Just Now", completed: false, active: true },
                { title: "Package Received & Processed", desc: "Dispatch Hub", time: "1 hour ago", completed: true, active: false }
            ]
        };

        const { data, error } = await supabase
            .from('shipments')
            .insert([dbRecord])
            .select()
            .single();

        if (error) {
            if (error.code === '23505') {
                return res.status(400).json({ error: `Tracking code ${payload.code} already exists in database.` });
            }
            throw error;
        }

        try {
            await sendWhatsAppAlert(payload);
        } catch (waErr) {
            console.warn('[Warning] WhatsApp alert skipped/failed:', waErr.message);
        }

        try {
            await sendEmailAlert(payload);
        } catch (emailErr) {
            console.warn('[Warning] Email alert skipped/failed:', emailErr.message);
        }

        res.status(201).json({
            message: "Shipment registered successfully in Supabase and notifications dispatched.",
            shipment: data
        });

    } catch (err) {
        console.error('[Controller Error - createShipment]', err.message);
        console.error('[Error Cause]', err.cause || 'No cause attached');
        res.status(500).json({ error: err.message || 'Failed to create shipment.' });
    }
}

/**
 * PATCH /api/shipments/status
 * Update status (e.g. to 'Arrived - Waiting to be Cleared') & trigger arrival notification
 */
async function updateShipmentStatus(req, res) {
    try {
        const { code, status } = req.body;

        if (!code || !status) {
            return res.status(400).json({ error: "Tracking code and new status are required." });
        }

        const { data, error } = await supabase
            .from('shipments')
            .update({ status: status })
            .eq('code', code.trim().toUpperCase())
            .select()
            .single();

        if (error || !data) {
            return res.status(404).json({ error: `Could not update status for shipment ${code}.` });
        }

        if (status.toLowerCase().includes('arrive') || status.toLowerCase().includes('customs')) {
            sendArrivalEmailAlert({
                code: data.code,
                destination: data.destination,
                receiverName: data.receiver_name,
                senderName: data.sender_name,
                amountPaid: data.amount_paid,
                customerEmail: data.customer_email,
                language: data.language || 'en'
            }).catch(err => console.warn('[Warning] Arrival email failed:', err.message));
        }

        res.json({ message: `Status updated to "${status}"`, shipment: data });
    } catch (err) {
        console.error('[Controller Error - updateShipmentStatus]', err.message);
        res.status(500).json({ error: 'Failed to update shipment status.' });
    }
}

/**
 * GET /api/receipts/download/:code
 * Stream official PDF Receipt built dynamically with PDFKit
 */
async function downloadReceipt(req, res) {
    try {
        const trackingCode = req.params.code.trim().toUpperCase();

        const { data: shipment, error } = await supabase
            .from('shipments')
            .select('*')
            .eq('code', trackingCode)
            .single();

        if (error || !shipment) {
            return res.status(404).send('Receipt not found for this tracking code.');
        }

        const doc = new PDFDocument({ margin: 50 });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename=Receipt_${trackingCode}.pdf`);

        doc.pipe(res);

        // Header Logo / Branding
        doc.fillColor('#0B192C')
           .fontSize(22)
           .font('Helvetica-Bold')
           .text('FAST TRACK EXPRESS', 50, 50);

        doc.fillColor('#FF6500')
           .fontSize(10)
           .font('Helvetica-Bold')
           .text('GLOBAL LOGISTICS & CARGO SERVICES', 50, 75);

        doc.moveTo(50, 95).lineTo(550, 95).strokeColor('#E2E8F0').lineWidth(2).stroke();

        // Invoice/Receipt Metadata
        doc.fillColor('#333333').fontSize(16).font('Helvetica-Bold').text('OFFICIAL FREIGHT RECEIPT', 50, 115);
        doc.fontSize(10).font('Helvetica').text(`Receipt Date: ${new Date().toLocaleDateString()}`, 380, 115, { align: 'right' });
        doc.text(`Tracking Code: ${shipment.code}`, 380, 130, { align: 'right' });

        // Sender & Receiver Box
        doc.rect(50, 155, 500, 100).fillAndStroke('#F8FAFC', '#CBD5E1');

        doc.fillColor('#0B192C').fontSize(11).font('Helvetica-Bold').text('SENDER DETAILS', 65, 170);
        doc.fillColor('#475569').fontSize(10).font('Helvetica').text(`Name: ${shipment.sender_name || 'N/A'}`, 65, 190);
        doc.text(`Origin: ${shipment.origin}`, 65, 205);

        doc.fillColor('#0B192C').fontSize(11).font('Helvetica-Bold').text('RECEIVER DETAILS', 310, 170);
        doc.fillColor('#475569').fontSize(10).font('Helvetica').text(`Name: ${shipment.receiver_name || 'N/A'}`, 310, 190);
        doc.text(`Address: ${shipment.receiver_address || 'N/A'}`, 310, 205);
        doc.text(`Postal Code: ${shipment.receiver_postal_code || 'N/A'}`, 310, 220);

        // Shipment Charges Table
        doc.fillColor('#0B192C').fontSize(12).font('Helvetica-Bold').text('SHIPMENT BREAKDOWN', 50, 280);

        doc.rect(50, 300, 500, 25).fill('#0B192C');
        doc.fillColor('#FFFFFF').fontSize(10).font('Helvetica-Bold')
           .text('Description', 60, 308)
           .text('Transport Mode', 260, 308)
           .text('Amount ($)', 460, 308, { align: 'right' });

        doc.fillColor('#333333').font('Helvetica')
           .text(`Freight Cargo Transport (${shipment.origin} -> ${shipment.destination})`, 60, 340)
           .text(shipment.transport_type === 'ship' ? 'Ocean Freight' : 'Air Express', 260, 340)
           .text(`$${parseFloat(shipment.amount_paid || 0).toFixed(2)}`, 460, 340, { align: 'right' });

        doc.moveTo(50, 370).lineTo(550, 370).strokeColor('#E2E8F0').lineWidth(1).stroke();

        // Total Summary Box
        doc.fillColor('#0B192C').fontSize(12).font('Helvetica-Bold').text('TOTAL PAID:', 350, 390);
        doc.fillColor('#FF6500').fontSize(16).font('Helvetica-Bold').text(`$${parseFloat(shipment.amount_paid || 0).toFixed(2)} USD`, 450, 387, { align: 'right' });

        // Footer & Terms
        doc.fontSize(9).font('Helvetica').fillColor('#94A3B8')
           .text('Thank you for choosing Fast Track Express for your global logistics.', 50, 680, { align: 'center' })
           .text('This document serves as an official proof of payment and tracking registration.', 50, 695, { align: 'center' });

        doc.end();

    } catch (err) {
        console.error('[Controller Error - downloadReceipt]', err.message);
        res.status(500).send('Error generating PDF receipt.');
    }
}

module.exports = {
    getShipmentByCode,
    getAllShipments,
    createShipment,
    updateShipmentStatus,
    downloadReceipt
};