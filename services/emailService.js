const nodemailer = require('nodemailer');

const gmailUser = process.env.GMAIL_USER;
const gmailAppPassword = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');

const transporter = (gmailUser && gmailAppPassword && !gmailUser.includes('your_'))
    ? nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: gmailUser,
            pass: gmailAppPassword
        }
    })
    : null;

// Multi-language dictionary for Dispatch Email Notifications
const emailTranslations = {
    en: {
        badge: "IN TRANSIT",
        heading: "FAST TRACK EXPRESS",
        subheading: "Global Cargo & Freight Logistics",
        greeting: (name) => `Hello ${name},`,
        intro: (sender) => `Your package registered by <strong style="color: #0B192C;">${sender}</strong> has been processed and is now actively moving across our global transit network.`,
        trackingCode: "Tracking Code",
        carrierMode: "Carrier Mode",
        route: "Origin → Destination",
        amountPaid: "Total Freight Paid",
        ctaButton: "Track Live Cargo Map & Movement →",
        fallbackText: "If the button above does not open, copy and paste this direct tracking link into your browser:",
        footerCompany: "Fast Track Express Logistics Ltd.",
        footerNotice: "© 2026 All rights reserved. Automated operational dispatch notice.",
        subject: (code, origin, dest) => `📦 Live Tracking Notice: ${code} (${origin} → ${dest})`
    },
    es: {
        badge: "EN TRÁNSITO",
        heading: "FAST TRACK EXPRESS",
        subheading: "Logística Global de Carga",
        greeting: (name) => `Hola ${name},`,
        intro: (sender) => `Su paquete registrado por <strong style="color: #0B192C;">${sender}</strong> ha sido procesado y se encuentra en tránsito en nuestra red global.`,
        trackingCode: "Código de Rastreo",
        carrierMode: "Modo de Transporte",
        route: "Origen → Destino",
        amountPaid: "Total Pagado",
        ctaButton: "Rastrear Mapa y Movimiento en Vivo →",
        fallbackText: "Si el botón no funciona, copie y pegue este enlace en su navegador:",
        footerCompany: "Fast Track Express Logistics Ltd.",
        footerNotice: "© 2026 Todos los derechos reservados. Aviso de despacho automatizado.",
        subject: (code, origin, dest) => `📦 Aviso de Rastreo: ${code} (${origin} → ${dest})`
    },
    fr: {
        badge: "EN TRANSIT",
        heading: "FAST TRACK EXPRESS",
        subheading: "Logistique de Fret Mondial",
        greeting: (name) => `Bonjour ${name},`,
        intro: (sender) => `Votre colis enregistré par <strong style="color: #0B192C;">${sender}</strong> a été traité et est en cours d'acheminement.`,
        trackingCode: "Code de Suivi",
        carrierMode: "Mode de Transport",
        route: "Origine → Destination",
        amountPaid: "Total Payé",
        ctaButton: "Suivre la Carte en Direct →",
        fallbackText: "Si le bouton ne s'ouvre pas, copiez et collez ce lien dans votre navigateur :",
        footerCompany: "Fast Track Express Logistics Ltd.",
        footerNotice: "© 2026 Tous droits réservés. Avis d'expédition automatisé.",
        subject: (code, origin, dest) => `📦 Suivi en direct : ${code} (${origin} → ${dest})`
    },
    de: {
        badge: "IN TRANSIT",
        heading: "FAST TRACK EXPRESS",
        subheading: "Globale Frachtlogistik",
        greeting: (name) => `Hallo ${name},`,
        intro: (sender) => `Ihr von <strong style="color: #0B192C;">${sender}</strong> registriertes Paket wurde bearbeitet und befindet sich im Transit.`,
        trackingCode: "Sendungsnummer",
        carrierMode: "Transportart",
        route: "Startpunkt → Ziel",
        amountPaid: "Gesamtbetrag",
        ctaButton: "Live-Frachtkarte & Status Verfolgen →",
        fallbackText: "Falls die Schaltfläche nicht funktioniert, kopieren Sie diesen Link in Ihren Browser:",
        footerCompany: "Fast Track Express Logistics Ltd.",
        footerNotice: "© 2026 Alle Rechte vorbehalten. Automatische Versandbenachrichtigung.",
        subject: (code, origin, dest) => `📦 Sendungsverfolgung: ${code} (${origin} → ${dest})`
    }
};

// Multi-language dictionary for Arrival Email Notifications
const arrivalTranslations = {
    en: {
        badge: "ARRIVED IN COUNTRY",
        heading: "FAST TRACK EXPRESS",
        subheading: "Global Cargo & Freight Logistics",
        greeting: (name) => `Hello ${name},`,
        intro: (code) => `We are pleased to inform you that your shipment (<strong style="color: #FF6500;">${code}</strong>) has safely arrived at the destination port / customs hub.`,
        nextStepsTitle: "Next Steps & Action Required",
        nextStepsBody: "Our local customer support team will be contacting you shortly via phone or email to provide instructions regarding customs clearance, local taxes, and final delivery arrangement.",
        trackingCode: "Tracking Code",
        destination: "Destination Hub",
        sender: "Sender Name",
        amountPaid: "Freight Paid",
        ctaButton: "View Live Package Status →",
        fallbackText: "If the button above does not open, copy and paste this direct tracking link into your browser:",
        footerCompany: "Fast Track Express Logistics Ltd.",
        footerNotice: "© 2026 All rights reserved. Automated arrival dispatch notice.",
        subject: (code, dest) => `🛬 Package Arrival Alert: ${code} has arrived in ${dest}`
    },
    es: {
        badge: "LLEGÓ AL PAÍS",
        heading: "FAST TRACK EXPRESS",
        subheading: "Logística Global de Carga",
        greeting: (name) => `Hola ${name},`,
        intro: (code) => `Nos complace informarle que su paquete (<strong style="color: #FF6500;">${code}</strong>) ha llegado con éxito al centro de aduanas / puerto de destino.`,
        nextStepsTitle: "Próximos Pasos e Instrucciones",
        nextStepsBody: "Nuestro equipo de atención al cliente local se pondrá en contacto con usted en breve por teléfono o correo electrónico para coordinar la aduana y la entrega final.",
        trackingCode: "Código de Rastreo",
        destination: "Destino Final",
        sender: "Nombre del Remitente",
        amountPaid: "Flete Pagado",
        ctaButton: "Ver Estado del Envío en Vivo →",
        fallbackText: "Si el botón no abre, copie y pegue este enlace en su navegador:",
        footerCompany: "Fast Track Express Logistics Ltd.",
        footerNotice: "© 2026 Todos los derechos reservados. Aviso automático de llegada.",
        subject: (code, dest) => `🛬 Notificación de Llegada: ${code} ha llegado a ${dest}`
    },
    fr: {
        badge: "ARRIVÉ AU PAYS",
        heading: "FAST TRACK EXPRESS",
        subheading: "Logistique de Fret Mondial",
        greeting: (name) => `Bonjour ${name},`,
        intro: (code) => `Nous avons le plaisir de vous informer que votre colis (<strong style="color: #FF6500;">${code}</strong>) est bien arrivé au port ou centre douanier de destination.`,
        nextStepsTitle: "Prochaines Étapes",
        nextStepsBody: "Notre service client local vous contactera très prochainement par téléphone ou e-mail pour vous guider sur le dédouanement et la livraison finale.",
        trackingCode: "Code de Suivi",
        destination: "Destination",
        sender: "Expéditeur",
        amountPaid: "Fret Payé",
        ctaButton: "Consulter le Statut en Direct →",
        fallbackText: "Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :",
        footerCompany: "Fast Track Express Logistics Ltd.",
        footerNotice: "© 2026 Tous droits réservés. Avis d'arrivée automatisé.",
        subject: (code, dest) => `🛬 Avis d'Arrivée : Le colis ${code} est arrivé à ${dest}`
    },
    de: {
        badge: "IM ZIELLAND ANGEKOMMEN",
        heading: "FAST TRACK EXPRESS",
        subheading: "Globale Frachtlogistik",
        greeting: (name) => `Hallo ${name},`,
        intro: (code) => `Wir freuen uns, Ihnen mitzuteilen, dass Ihre Sendung (<strong style="color: #FF6500;">${code}</strong>) sicher im Zielland / Zollzentrum eingetroffen ist.`,
        nextStepsTitle: "Nächste Schritte",
        nextStepsBody: "Unser lokaler Kundenservice wird Sie in Kürze per Telefon oder E-Mail kontaktieren, um die Zollabwicklung und die finale Zustellung zu besprechen.",
        trackingCode: "Sendungsnummer",
        destination: "Zielort",
        sender: "Absender",
        amountPaid: "Frachtkosten",
        ctaButton: "Live-Status Anzeigen →",
        fallbackText: "Falls die Schaltfläche nicht funktioniert, kopieren Sie diesen Link in Ihren Browser:",
        footerCompany: "Fast Track Express Logistics Ltd.",
        footerNotice: "© 2026 Alle Rechte vorbehalten. Automatische Ankunftsbenachrichtigung.",
        subject: (code, dest) => `🛬 Ankunftsbenachrichtigung: Sendung ${code} ist in ${dest} angekommen`
    }
};

/**
 * Send Dispatch Confirmation Email
 */
async function sendEmailAlert(shipment) {
    const email = shipment.customerEmail || shipment.customer_email;
    if (!email) return;

    const langKey = (shipment.language || shipment.customer_language || 'en').toLowerCase();
    const t = emailTranslations[langKey] || emailTranslations['en'];

    const code = shipment.code;
    const origin = shipment.origin;
    const destination = shipment.destination;
    const receiver = shipment.receiverName || shipment.receiver_name || 'Valued Customer';
    const sender = shipment.senderName || shipment.sender_name || 'Sender';
    const amountPaid = parseFloat(shipment.amountPaid || shipment.amount_paid || 0).toFixed(2);
    const transportType = (shipment.transportType || shipment.transport_type || 'plane') === 'ship' ? 'Ocean Freight Vessel' : 'Air Freight Cargo';

    const directTrackingUrl = `https://fasttrackexpress.com/?track=${code}`;

    const htmlContent = `
    <!DOCTYPE html>
    <html lang="${langKey}">
    <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
    <body style="margin: 0; padding: 0; background-color: #F4F6F9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed; background-color: #F4F6F9; padding: 40px 10px;">
            <tr><td align="center">
                <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.05); border: 1px solid #E2E8F0;">
                    <tr>
                        <td style="background-color: #0B192C; padding: 30px 40px; border-bottom: 4px solid #FF6500;">
                            <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                <tr>
                                    <td>
                                        <h1 style="margin: 0; font-size: 22px; font-weight: 800; color: #FFFFFF;">FAST TRACK <span style="color: #FF6500;">EXPRESS</span></h1>
                                        <p style="margin: 4px 0 0 0; font-size: 11px; color: #94A3B8; text-transform: uppercase; font-weight: 600;">${t.subheading}</p>
                                    </td>
                                    <td align="right">
                                        <span style="background-color: rgba(255, 101, 0, 0.15); color: #FF6500; font-size: 11px; font-weight: 700; padding: 6px 14px; border-radius: 20px; border: 1px solid rgba(255, 101, 0, 0.3);">${t.badge}</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 35px 40px; background-color: #ffffff;">
                            <p style="margin: 0 0 16px 0; font-size: 16px; font-weight: 700; color: #1E293B;">${t.greeting(receiver)}</p>
                            <p style="margin: 0 0 28px 0; font-size: 14px; line-height: 1.6; color: #475569;">${t.intro(sender)}</p>
                            <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #F8FAFC; border-radius: 8px; border: 1px solid #E2E8F0; margin-bottom: 30px;">
                                <tr><td style="padding: 20px;">
                                    <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                        <tr>
                                            <td style="padding-bottom: 12px; border-bottom: 1px dashed #E2E8F0;">
                                                <span style="font-size: 11px; text-transform: uppercase; color: #64748B; font-weight: 600; display: block; margin-bottom: 4px;">${t.trackingCode}</span>
                                                <span style="font-family: 'Courier New', monospace; font-size: 20px; font-weight: 800; color: #FF6500;">${code}</span>
                                            </td>
                                            <td align="right" style="padding-bottom: 12px; border-bottom: 1px dashed #E2E8F0;">
                                                <span style="font-size: 11px; text-transform: uppercase; color: #64748B; font-weight: 600; display: block; margin-bottom: 4px;">${t.carrierMode}</span>
                                                <span style="font-size: 13px; font-weight: 600; color: #1E293B;">${transportType}</span>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style="padding-top: 14px;">
                                                <span style="font-size: 11px; text-transform: uppercase; color: #64748B; font-weight: 600; display: block; margin-bottom: 4px;">${t.route}</span>
                                                <span style="font-size: 14px; font-weight: 700; color: #0B192C;">${origin} &rarr; ${destination}</span>
                                            </td>
                                            <td align="right" style="padding-top: 14px;">
                                                <span style="font-size: 11px; text-transform: uppercase; color: #64748B; font-weight: 600; display: block; margin-bottom: 4px;">${t.amountPaid}</span>
                                                <span style="font-size: 14px; font-weight: 700; color: #16A34A;">$${amountPaid} USD</span>
                                            </td>
                                        </tr>
                                    </table>
                                </td></tr>
                            </table>
                            <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom: 30px;">
                                <tr><td align="center">
                                    <a href="${directTrackingUrl}" target="_blank" style="background-color: #FF6500; color: #FFFFFF; font-size: 15px; font-weight: 700; text-decoration: none; padding: 14px 32px; border-radius: 8px; display: inline-block;">${t.ctaButton}</a>
                                </td></tr>
                            </table>
                            <p style="margin: 0; font-size: 12px; color: #94A3B8; text-align: center; line-height: 1.5;">${t.fallbackText}<br><a href="${directTrackingUrl}" style="color: #0B192C;">${directTrackingUrl}</a></p>
                        </td>
                    </tr>
                    <tr>
                        <td style="background-color: #F8FAFC; padding: 24px 40px; text-align: center; border-top: 1px solid #E2E8F0;">
                            <p style="margin: 0 0 6px 0; font-size: 12px; font-weight: 600; color: #64748B;">${t.footerCompany}</p>
                            <p style="margin: 0; font-size: 11px; color: #94A3B8;">${t.footerNotice}</p>
                        </td>
                    </tr>
                </table>
            </td></tr>
        </table>
    </body>
    </html>
    `;

    try {
        if (transporter) {
            await transporter.sendMail({
                from: `"Fast Track Express" <${gmailUser}>`,
                to: email,
                subject: t.subject(code, origin, destination),
                html: htmlContent
            });
            console.log(`[Gmail Dispatch Email] Sent in [${langKey.toUpperCase()}] to ${email}`);
        } else {
            console.log(`[Gmail Mock Dispatch Email - ${langKey.toUpperCase()}] To: ${email}`);
        }
    } catch (error) {
        console.error('[Gmail SMTP Error]', error.message);
    }
}

/**
 * Send Automated Package Arrival Email Alert
 */
async function sendArrivalEmailAlert(shipment) {
    const email = shipment.customerEmail || shipment.customer_email;
    if (!email) return;

    const langKey = (shipment.language || shipment.customer_language || 'en').toLowerCase();
    const t = arrivalTranslations[langKey] || arrivalTranslations['en'];

    const code = shipment.code;
    const destination = shipment.destination;
    const receiver = shipment.receiverName || shipment.receiver_name || 'Valued Customer';
    const sender = shipment.senderName || shipment.sender_name || 'Sender';
    const amountPaid = parseFloat(shipment.amountPaid || shipment.amount_paid || 0).toFixed(2);

    const directTrackingUrl = `https://fast-track-frontend-nine.vercel.app//?track=${code}`;

    const htmlContent = `
    <!DOCTYPE html>
    <html lang="${langKey}">
    <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
    <body style="margin: 0; padding: 0; background-color: #F4F6F9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed; background-color: #F4F6F9; padding: 40px 10px;">
            <tr><td align="center">
                <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.05); border: 1px solid #E2E8F0;">
                    <tr>
                        <td style="background-color: #0B192C; padding: 30px 40px; border-bottom: 4px solid #16A34A;">
                            <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                <tr>
                                    <td>
                                        <h1 style="margin: 0; font-size: 22px; font-weight: 800; color: #FFFFFF;">FAST TRACK <span style="color: #FF6500;">EXPRESS</span></h1>
                                        <p style="margin: 4px 0 0 0; font-size: 11px; color: #94A3B8; text-transform: uppercase; font-weight: 600;">${t.subheading}</p>
                                    </td>
                                    <td align="right">
                                        <span style="background-color: rgba(22, 163, 74, 0.15); color: #16A34A; font-size: 11px; font-weight: 700; padding: 6px 14px; border-radius: 20px; border: 1px solid rgba(22, 163, 74, 0.3);">${t.badge}</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 35px 40px; background-color: #ffffff;">
                            <p style="margin: 0 0 16px 0; font-size: 16px; font-weight: 700; color: #1E293B;">${t.greeting(receiver)}</p>
                            <p style="margin: 0 0 24px 0; font-size: 14px; line-height: 1.6; color: #475569;">${t.intro(code)}</p>
                            <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #EFF6FF; border-radius: 8px; border-left: 4px solid #2563EB; margin-bottom: 25px;">
                                <tr><td style="padding: 18px 20px;">
                                    <h4 style="margin: 0 0 6px 0; font-size: 14px; font-weight: 700; color: #1E40AF;">📞 ${t.nextStepsTitle}</h4>
                                    <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #1E3A8A;">${t.nextStepsBody}</p>
                                </td></tr>
                            </table>
                            <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #F8FAFC; border-radius: 8px; border: 1px solid #E2E8F0; margin-bottom: 30px;">
                                <tr><td style="padding: 20px;">
                                    <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                        <tr>
                                            <td style="padding-bottom: 12px; border-bottom: 1px dashed #E2E8F0;">
                                                <span style="font-size: 11px; text-transform: uppercase; color: #64748B; font-weight: 600; display: block; margin-bottom: 4px;">${t.trackingCode}</span>
                                                <span style="font-family: 'Courier New', monospace; font-size: 18px; font-weight: 800; color: #FF6500;">${code}</span>
                                            </td>
                                            <td align="right" style="padding-bottom: 12px; border-bottom: 1px dashed #E2E8F0;">
                                                <span style="font-size: 11px; text-transform: uppercase; color: #64748B; font-weight: 600; display: block; margin-bottom: 4px;">${t.destination}</span>
                                                <span style="font-size: 14px; font-weight: 700; color: #0B192C;">${destination}</span>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style="padding-top: 14px;">
                                                <span style="font-size: 11px; text-transform: uppercase; color: #64748B; font-weight: 600; display: block; margin-bottom: 4px;">${t.sender}</span>
                                                <span style="font-size: 13px; font-weight: 600; color: #1E293B;">${sender}</span>
                                            </td>
                                            <td align="right" style="padding-top: 14px;">
                                                <span style="font-size: 11px; text-transform: uppercase; color: #64748B; font-weight: 600; display: block; margin-bottom: 4px;">${t.amountPaid}</span>
                                                <span style="font-size: 14px; font-weight: 700; color: #16A34A;">$${amountPaid} USD</span>
                                            </td>
                                        </tr>
                                    </table>
                                </td></tr>
                            </table>
                            <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom: 30px;">
                                <tr><td align="center">
                                    <a href="${directTrackingUrl}" target="_blank" style="background-color: #16A34A; color: #FFFFFF; font-size: 15px; font-weight: 700; text-decoration: none; padding: 14px 32px; border-radius: 8px; display: inline-block;">${t.ctaButton}</a>
                                </td></tr>
                            </table>
                            <p style="margin: 0; font-size: 12px; color: #94A3B8; text-align: center; line-height: 1.5;">${t.fallbackText}<br><a href="${directTrackingUrl}" style="color: #0B192C;">${directTrackingUrl}</a></p>
                        </td>
                    </tr>
                    <tr>
                        <td style="background-color: #F8FAFC; padding: 24px 40px; text-align: center; border-top: 1px solid #E2E8F0;">
                            <p style="margin: 0 0 6px 0; font-size: 12px; font-weight: 600; color: #64748B;">${t.footerCompany}</p>
                            <p style="margin: 0; font-size: 11px; color: #94A3B8;">${t.footerNotice}</p>
                        </td>
                    </tr>
                </table>
            </td></tr>
        </table>
    </body>
    </html>
    `;

    try {
        if (transporter) {
            await transporter.sendMail({
                from: `"Fast Track Express" <${gmailUser}>`,
                to: email,
                subject: t.subject(code, destination),
                html: htmlContent
            });
            console.log(`[Gmail Arrival Email] Sent in [${langKey.toUpperCase()}] to ${email}`);
        } else {
            console.log(`[Gmail Mock Arrival Email - ${langKey.toUpperCase()}] To: ${email}`);
        }
    } catch (error) {
        console.error('[Gmail SMTP Error]', error.message);
    }
}

module.exports = { 
    sendEmailAlert, 
    sendArrivalEmailAlert 
};