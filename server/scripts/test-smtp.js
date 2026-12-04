/* Quick SMTP check: node scripts/test-smtp.js */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { createTransporter, getEmailConfig, getAdminOtpEmail } = require("../utils/mailer");

(async () => {
  const { emailUser, emailPass } = getEmailConfig();
  console.log("EMAIL_USER:", emailUser || "(missing)");
  console.log("EMAIL_PASS length:", emailPass.length);
  console.log("ADMIN_OTP_EMAIL:", getAdminOtpEmail());
  try {
    const transporter = createTransporter();
    await transporter.verify();
    console.log("SMTP_OK");
    const info = await transporter.sendMail({
      from: `"Portfolio Admin" <${emailUser}>`,
      to: getAdminOtpEmail(),
      subject: "Portfolio SMTP test",
      text: "SMTP test succeeded.",
    });
    console.log("SEND_OK", info.messageId);
  } catch (e) {
    console.log("SMTP_FAIL", e.code || "", e.responseCode || "", e.message);
    process.exitCode = 1;
  }
})();
