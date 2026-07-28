const nodemailer = require("nodemailer");

function getEmailConfig() {
  const emailUser = String(process.env.EMAIL_USER || "").trim();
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
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: emailUser, pass: emailPass },
  });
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
