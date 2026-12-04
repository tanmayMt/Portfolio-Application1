const nodemailer = require("nodemailer");

function getEmailConfig() {
  const emailUser = String(process.env.EMAIL_USER || "").trim();
  // Google App Passwords are often pasted with spaces; strip them.
  const emailPass = String(process.env.EMAIL_PASS || "").replace(/\s+/g, "");
  return { emailUser, emailPass };
}

function createTransporter() {
  const { emailUser, emailPass } = getEmailConfig();
  if (!emailUser || !emailPass) {
    const err = new Error("EMAIL_NOT_CONFIGURED");
    err.code = "EMAIL_NOT_CONFIGURED";
    throw err;
  }

  // Prefer 587/STARTTLS on hosts that struggle with SMTPS 465 (e.g. some PaaS).
  const use465 = String(process.env.EMAIL_SMTP_PORT || "").trim() === "465";

  return nodemailer.createTransport(
    use465
      ? {
          host: "smtp.gmail.com",
          port: 465,
          secure: true,
          auth: { user: emailUser, pass: emailPass },
          connectionTimeout: 20000,
          greetingTimeout: 20000,
          socketTimeout: 30000,
        }
      : {
          host: "smtp.gmail.com",
          port: 587,
          secure: false,
          requireTLS: true,
          auth: { user: emailUser, pass: emailPass },
          connectionTimeout: 20000,
          greetingTimeout: 20000,
          socketTimeout: 30000,
        }
  );
}

function getAdminOtpEmail() {
  return (
    process.env.ADMIN_OTP_EMAIL ||
    process.env.EMAIL_TO ||
    "tanmoy587d@gmail.com"
  ).trim();
}

module.exports = {
  getEmailConfig,
  createTransporter,
  getAdminOtpEmail,
};
