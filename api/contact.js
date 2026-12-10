import nodemailer from 'nodemailer';
import { escapeHtml, sanitizeHeaderValue } from '../server.js';

const GMAIL_USER = process.env.GMAIL_USER || 'elhadjibarry2001@gmail.com';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json(
      { error: 'Requête JSON invalide.' },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const { nom, name, email, subject, intent, message } = payload || {};
  const senderName = String(nom ?? name ?? '').trim();
  const senderEmail = String(email ?? '').trim();
  const senderIntent = String(subject ?? intent ?? '').trim();
  const senderMessage = String(message ?? '').trim();

  if (!senderName || !senderEmail || !senderMessage) {
    return Response.json(
      { error: 'Veuillez renseigner tous les champs obligatoires (nom, email, message).' },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(senderEmail)) {
    return Response.json(
      { error: 'Veuillez renseigner une adresse email valide.' },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;
  if (!gmailAppPassword) {
    console.error('[Contact API] GMAIL_APP_PASSWORD is not configured on Vercel.');
    return Response.json(
      { error: 'Configuration email non initialisée sur le serveur.' },
      { status: 500, headers: CORS_HEADERS }
    );
  }

  const safeName = escapeHtml(senderName);
  const safeEmail = escapeHtml(senderEmail);
  const safeIntent = escapeHtml(senderIntent);
  const safeMessage = escapeHtml(senderMessage);
  const headerName = sanitizeHeaderValue(senderName);
  const headerIntent = sanitizeHeaderValue(senderIntent);
  const emailSubject = headerIntent
    ? `[Portfolio Contact · ${headerIntent}] Nouveau message de ${headerName}`
    : `[Portfolio Contact] Nouveau message de ${headerName}`;

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: GMAIL_USER,
        pass: gmailAppPassword,
      },
    });

    await transporter.sendMail({
      from: `"Portfolio - Contact" <${GMAIL_USER}>`,
      to: GMAIL_USER,
      replyTo: sanitizeHeaderValue(senderEmail),
      subject: emailSubject,
      text: `Nouveau message reçu depuis le formulaire de contact du Portfolio :\n\nNom: ${senderName}\nEmail: ${senderEmail}${senderIntent ? `\nSujet / Intention: ${senderIntent}` : ''}\n\nMessage:\n${senderMessage}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8"></head>
        <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background:#f1f5f9; margin:0; padding:24px; color:#1e293b;">
          <div style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:12px; overflow:hidden; border:1px solid #e2e8f0;">
            <div style="background:#080E1B; padding:20px 24px; border-bottom:2px solid #00F5D4;">
              <h2 style="margin:0; color:#00F5D4; font-size:1.25rem;">Nouveau message de contact</h2>
              <p style="margin:4px 0 0; color:#94a3b8; font-size:0.85rem;">Envoyé depuis mbarry.is-a.dev (Vercel)</p>
            </div>
            <div style="padding:24px;">
              <p><strong>Expéditeur :</strong> ${safeName}</p>
              <p><strong>Email :</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
              ${safeIntent ? `<p><strong>Objet :</strong> ${safeIntent}</p>` : ''}
              <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:16px; white-space:pre-wrap; margin-top:12px;">${safeMessage}</div>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    return Response.json(
      { success: true, message: 'Votre message a été envoyé avec succès !' },
      { status: 200, headers: CORS_HEADERS }
    );
  } catch (err) {
    console.error('[Contact API] Failed to send email:', err);
    return Response.json(
      { error: "Erreur lors de l'envoi de l'email. Veuillez réessayer plus tard." },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
