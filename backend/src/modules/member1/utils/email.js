// Email sending for Member 1 (currently: password-reset links).
//
// Works with any SMTP provider. Set these in backend/.env:
//   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM
//
// Gmail example (needs 2-Step Verification + an App Password):
//   SMTP_HOST=smtp.gmail.com
//   SMTP_PORT=587
//   SMTP_USER=youraddress@gmail.com
//   SMTP_PASS=your-16-char-app-password
//   EMAIL_FROM="BrandIt <youraddress@gmail.com>"
//
// If SMTP isn't configured, isEmailConfigured() is false and the caller
// falls back to logging the reset link (dev convenience). Nothing breaks.

const nodemailer = require("nodemailer");

let transporter = null;

const isEmailConfigured = () =>
    Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const getTransporter = () => {
    if (transporter || !isEmailConfigured()) return transporter;

    const port = Number(process.env.SMTP_PORT) || 587;
    transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465, // 465 = implicit TLS; 587 = STARTTLS
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });
    return transporter;
};

// Returns { sent: true } or { sent: false, reason }. Never throws, so a
// mail failure can't break the request or reveal whether an email exists.
const sendPasswordResetEmail = async ({ to, name, resetUrl, ttlMinutes }) => {
    const tx = getTransporter();
    if (!tx) return { sent: false, reason: "not_configured" };

    const from = process.env.EMAIL_FROM || `BrandIt <${process.env.SMTP_USER}>`;
    const safeName = name || "there";

    try {
        await tx.sendMail({
            from,
            to,
            subject: "Reset your BrandIt password",
            text:
                `Hi ${safeName},\n\n` +
                `We received a request to reset your BrandIt password. ` +
                `Open the link below to choose a new one. It expires in ${ttlMinutes} minutes.\n\n` +
                `${resetUrl}\n\n` +
                `If you didn't request this, you can safely ignore this email — ` +
                `your password won't change.\n\n— BrandIt`,
            html:
                `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#1a1a1a">` +
                `<h2 style="color:#7c3aed">BrandIt</h2>` +
                `<p>Hi ${safeName},</p>` +
                `<p>We received a request to reset your BrandIt password. ` +
                `Click the button below to choose a new one. This link expires in ${ttlMinutes} minutes.</p>` +
                `<p style="margin:24px 0"><a href="${resetUrl}" ` +
                `style="background:#7c3aed;color:#fff;padding:11px 20px;border-radius:8px;` +
                `text-decoration:none;display:inline-block">Reset password</a></p>` +
                `<p style="font-size:13px;color:#555">Or paste this link into your browser:<br>` +
                `<a href="${resetUrl}">${resetUrl}</a></p>` +
                `<p style="font-size:13px;color:#555">If you didn't request this, you can safely ` +
                `ignore this email — your password won't change.</p>` +
                `</div>`
        });
        return { sent: true };
    } catch (error) {
        console.error("[member1] Failed to send password reset email:", error.message);
        return { sent: false, reason: "send_failed" };
    }
};

module.exports = { isEmailConfigured, sendPasswordResetEmail };
