/**
 * DocGuard AI — Email Service
 *
 * Sends transactional emails (password recovery) via SMTP using nodemailer.
 * Raw tokens and reset URLs are NEVER logged. SMTP credentials are loaded
 * exclusively from environment variables.
 */

const nodemailer = require("nodemailer");

/**
 * Build a reusable transporter from SMTP environment variables.
 * Returns null when SMTP is not configured so callers can handle
 * the missing-configuration case explicitly.
 */
const createTransporter = () => {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port: parseInt(process.env.SMTP_PORT || "587", 10),
    secure: process.env.SMTP_SECURE === "true", // true = port 465 TLS
    auth: { user, pass },
    tls: { rejectUnauthorized: process.env.NODE_ENV === "production" }
  });
};

/**
 * Generate the branded HTML email body for a password reset request.
 * @param {string} username  - Recipient's display name
 * @param {string} resetUrl  - Full reset URL containing the raw token (never logged)
 * @param {number} expiresMinutes - Token validity window in minutes
 */
const buildPasswordResetEmail = (username, resetUrl, expiresMinutes = 20) => {
  const safeUsername = String(username).replace(/[<>&"]/g, (c) =>
    ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c])
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>DocGuard AI — Password Reset</title>
  <style>
    body { margin:0; padding:0; background:#0F172A; font-family:'Segoe UI',Arial,sans-serif; }
    .wrapper { max-width:560px; margin:40px auto; }
    .card { background:#1E293B; border-radius:16px; overflow:hidden; border:1px solid #334155; }
    .header { background:linear-gradient(135deg,#172554 0%,#1e3a8a 100%); padding:36px 40px; text-align:center; }
    .logo-icon { width:52px; height:52px; background:#3B82F6; border-radius:14px; display:inline-flex; align-items:center; justify-content:center; margin-bottom:16px; }
    .brand { color:#ffffff; font-size:22px; font-weight:800; letter-spacing:-0.5px; margin:0; }
    .brand-sub { color:#93C5FD; font-size:11px; letter-spacing:3px; text-transform:uppercase; margin:4px 0 0; font-weight:600; }
    .body { padding:36px 40px; }
    .greeting { color:#E2E8F0; font-size:16px; font-weight:600; margin:0 0 12px; }
    .text { color:#94A3B8; font-size:14px; line-height:1.7; margin:0 0 24px; }
    .btn-wrap { text-align:center; margin:28px 0; }
    .btn { display:inline-block; padding:14px 36px; background:#4F46E5; color:#ffffff; font-size:15px; font-weight:700; text-decoration:none; border-radius:10px; letter-spacing:0.2px; }
    .btn:hover { background:#4338CA; }
    .expiry-box { background:#0F172A; border:1px solid #334155; border-radius:10px; padding:14px 18px; margin:20px 0; }
    .expiry-text { color:#64748B; font-size:12px; margin:0; }
    .expiry-time { color:#F59E0B; font-weight:700; }
    .ignore { color:#64748B; font-size:12px; line-height:1.6; margin:20px 0 0; }
    .footer { background:#0F172A; padding:20px 40px; border-top:1px solid #1E293B; text-align:center; }
    .footer-text { color:#475569; font-size:11px; margin:0; }
    .security-badge { display:inline-flex; align-items:center; gap:6px; background:#172554; border:1px solid #1E3A8A; border-radius:20px; padding:4px 12px; margin-top:8px; }
    .security-dot { width:7px; height:7px; background:#22C55E; border-radius:50%; display:inline-block; }
    .security-label { color:#93C5FD; font-size:10px; font-weight:600; letter-spacing:1px; text-transform:uppercase; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="card">
      <div class="header">
        <div class="logo-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            <polyline points="9 12 11 14 15 10"/>
          </svg>
        </div>
        <p class="brand">DocGuard <span style="color:#93C5FD">AI</span></p>
        <p class="brand-sub">Forensic Document Authentication</p>
      </div>

      <div class="body">
        <p class="greeting">Hello, ${safeUsername}</p>
        <p class="text">
          We received a password reset request for your DocGuard AI researcher account associated with this email address.
          Click the button below to set a new password for your account.
        </p>

        <div class="btn-wrap">
          <a href="${resetUrl}" class="btn">Reset My Password</a>
        </div>

        <div class="expiry-box">
          <p class="expiry-text">
            ⏱ This link expires in <span class="expiry-time">${expiresMinutes} minutes</span>.
            After expiry, you will need to submit a new reset request.
          </p>
        </div>

        <p class="ignore">
          If you did not request a password reset, you can safely ignore this email.
          Your account password will not be changed unless you use the link above.
          For security, do not share this link with anyone.
        </p>
      </div>

      <div class="footer">
        <p class="footer-text">
          DocGuard AI &mdash; AI-Powered Document Tampering Detection System<br/>
          This is an automated security email. Please do not reply.
        </p>
        <div>
          <span class="security-badge">
            <span class="security-dot"></span>
            <span class="security-label">Secured &middot; TLS Encrypted</span>
          </span>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
};

/**
 * Send a password reset email.
 *
 * @param {object} opts
 * @param {string} opts.toEmail     - Recipient email
 * @param {string} opts.username    - Recipient display name
 * @param {string} opts.resetUrl    - Full reset URL (never logged by this function)
 * @param {number} opts.expiresMinutes - Token validity in minutes (default 20)
 * @returns {{ sent: boolean, error?: string }}
 */
const sendPasswordResetEmail = async ({ toEmail, username, resetUrl, expiresMinutes = 20 }) => {
  const transporter = createTransporter();

  if (!transporter) {
    console.error(
      "[EmailService] SMTP not configured. Set SMTP_HOST, SMTP_USER, SMTP_PASS in .env to enable email delivery."
    );
    return { sent: false, error: "SMTP_NOT_CONFIGURED" };
  }

  const fromAddress = process.env.EMAIL_FROM || `"DocGuard AI" <noreply@docguard.ai>`;
  const html = buildPasswordResetEmail(username, resetUrl, expiresMinutes);

  try {
    await transporter.sendMail({
      from: fromAddress,
      to: toEmail,
      subject: "DocGuard AI — Reset Your Password",
      html,
      text: `Hello ${username},\n\nYou requested a password reset for your DocGuard AI account.\n\nUse the following link to reset your password (expires in ${expiresMinutes} minutes):\n${resetUrl}\n\nIf you did not request this, ignore this email safely.\n\n— DocGuard AI Security Team`
    });

    // Log delivery success without exposing the URL or token
    console.log(`[EmailService] Password reset email sent to: ${toEmail}`);
    return { sent: true };
  } catch (err) {
    // Log the error type/code but NOT the resetUrl or token
    console.error(`[EmailService] Failed to send email to ${toEmail}. Error code: ${err.code || err.message}`);
    return { sent: false, error: err.code || "SEND_FAILED" };
  }
};

module.exports = { sendPasswordResetEmail };
