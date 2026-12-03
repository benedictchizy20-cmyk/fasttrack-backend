const twilio = require('twilio');

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';

const client = (accountSid && authToken && !accountSid.includes('your_')) 
    ? twilio(accountSid, authToken) 
    : null;

async function sendWhatsAppAlert(shipment) {
    if (!shipment.customerPhone && !shipment.customer_phone) return;

    const phone = shipment.customerPhone || shipment.customer_phone;
    const code = shipment.code;
    const origin = shipment.origin;
    const destination = shipment.destination;
    const receiver = shipment.receiverName || shipment.receiver_name || 'Valued Customer';

    // Direct one-click tracking URL
    const directTrackingUrl = `https://fasttrackexpress.com/?track=${code}`;

    const messageBody = 
`📦 *FAST TRACK EXPRESS* - Shipment Dispatched!

Hello *${receiver}*, your package has been registered on our global tracking network.

📋 *Tracking Code:* \`${code}\`
📍 *Route:* ${origin} ➔ ${destination}

👉 *Click here to track live movement instantly:*
${directTrackingUrl}

Thank you for shipping with Fast Track Express!`;

    try {
        if (client) {
            let targetPhone = phone.trim();
            if (!targetPhone.startsWith('+')) targetPhone = '+' + targetPhone;

            await client.messages.create({
                from: twilioNumber,
                to: `whatsapp:${targetPhone}`,
                body: messageBody
            });
            console.log(`[Twilio WhatsApp] One-click tracking message sent to ${targetPhone}`);
        } else {
            console.log(`[Twilio Mock Dispatch] To: ${targetPhone} | Message Body:\n${messageBody}`);
        }
    } catch (error) {
        console.error('[Twilio WhatsApp Error]', error.message);
    }
}

module.exports = { sendWhatsAppAlert };