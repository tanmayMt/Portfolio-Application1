const https = require("https");
const nodemailer = require("nodemailer");

function getEmailConfig() {
  const emailUser = String(process.env.EMAIL_USER || "").trim();
  // Google App Passwords are often pasted with spaces; strip them.
  const emailPass = String(process.env.EMAIL_PASS || "").replace(/\s+/g, "");
  return { emailUser, emailPass };
}

function getAdminOtpEmail() {
  return (
    process.env.ADMIN_OTP_EMAIL ||
    process.env.EMAIL_TO ||
    "tanmoy587d@gmail.com"
  ).trim();
}

function isEmailConfigured() {
  if (String(process.env.RESEND_API_KEY || "").trim()) return true;
  const { emailUser, emailPass } = getEmailConfig();
  return Boolean(emailUser && emailPass);
}

function createTransporter() {
  const { emailUser, emailPass } = getEmailConfig();
  if (!emailUser || !emailPass) {
    const err = new Error("EMAIL_NOT_CONFIGURED");
    err.code = "EMAIL_NOT_CONFIGURED";
    throw err;
  }

  // Prefer 587/STARTTLS; set EMAIL_SMTP_PORT=465 to force SMTPS.
  const use465 = String(process.env.EMAIL_SMTP_PORT || "").trim() === "465";

  return nodemailer.createTransport(
    use465
      ? {
          host: "smtp.gmail.com",
          port: 465,
          secure: true,
          auth: { user: emailUser, pass: emailPass },
          connectionTimeout: 15000,
          greetingTimeout: 15000,
          socketTimeout: 20000,
        }
      : {
          host: "smtp.gmail.com",
          port: 587,
          secure: false,
          requireTLS: true,
          auth: { user: emailUser, pass: emailPass },
          connectionTimeout: 15000,
          greetingTimeout: 15000,
          socketTimeout: 20000,
        }
  );
}

/**
 * Send email via Resend HTTPS API (works on Render; SMTP is often blocked).
 * Docs: https://resend.com/docs/api-reference/emails/send-email
 */
async function sendViaResend({ from, to, subject, text, html, replyTo }) {
  const apiKey = String(process.env.RESEND_API_KEY || "").trim();
  if (!apiKey) {
    const err = new Error("RESEND_NOT_CONFIGURED");
    err.code = "RESEND_NOT_CONFIGURED";
    throw err;
  }

  const defaultFrom =
    process.env.RESEND_FROM ||
    "Portfolio <onboarding@resend.dev>";

  const payload = {
    from: from || defaultFrom,
    to: Array.isArray(to) ? to : [to],
    subject,
    text,
    html,
  };
  if (replyTo) payload.reply_to = replyTo;

  const body = JSON.stringify(payload);

  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: "api.resend.com",
        path: "/emails",
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(body),
        },
        timeout: 25000,
      },
      (res) => {
        let raw = "";
        res.on("data", (chunk) => {
          raw += chunk;
        });
        res.on("end", () => {
          let data = {};
          try {
            data = raw ? JSON.parse(raw) : {};
          } catch {
            data = { message: raw };
          }
          if (res.statusCode < 200 || res.statusCode >= 300) {
            const err = new Error(data.message || `Resend error ${res.statusCode}`);
            err.code = "RESEND_ERROR";
            err.status = res.statusCode;
            reject(err);
            return;
          }
          resolve(data);
        });
      }
    );
    req.on("timeout", () => {
      req.destroy();
      const err = new Error("Resend request timed out");
      err.code = "ETIMEDOUT";
      reject(err);
    });
    req.on("error", (err) => {
      err.code = err.code || "ESOCKET";
      reject(err);
    });
    req.write(body);
    req.end();
  });
}

async function sendViaSmtp({ from, to, subject, text, html, replyTo }) {
  const transporter = createTransporter();
  return transporter.sendMail({
    from,
    to,
    subject,
    text,
    html,
    replyTo,
  });
}

/**
 * Unified send. Prefers Resend (HTTPS) when RESEND_API_KEY is set — required on Render.
 * Falls back to Gmail SMTP for local development.
 */
async function sendMail(options) {
  if (!isEmailConfigured()) {
    const err = new Error("EMAIL_NOT_CONFIGURED");
    err.code = "EMAIL_NOT_CONFIGURED";
    throw err;
  }

  if (String(process.env.RESEND_API_KEY || "").trim()) {
    return sendViaResend(options);
  }

  return sendViaSmtp(options);
}

module.exports = {
  getEmailConfig,
  getAdminOtpEmail,
  isEmailConfigured,
  createTransporter,
  sendMail,
};
