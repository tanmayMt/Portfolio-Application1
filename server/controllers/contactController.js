/**
 * POST /contact
 * Body: { name, email, phone, message }
 */
const {
  sendMail,
  getEmailConfig,
  isEmailConfigured,
} = require("../utils/mailer");

const sendEmail = async (req, res) => {
  const { name, email, phone, message } = req.body;

  if (!name || !email || !phone || !message) {
    return res.status(400).json({
      success: false,
      message: "name, email, phone, and message are required",
    });
  }

  if (!isEmailConfigured()) {
    console.error("Email not configured (RESEND_API_KEY or EMAIL_USER/EMAIL_PASS)");
    return res.status(503).json({
      success: false,
      message: "Email service is not configured on the server.",
    });
  }

  const { emailUser } = getEmailConfig();
  const toAddress = (
    process.env.EMAIL_TO ||
    process.env.EMAIL_USER_MY ||
    emailUser
  ).trim();
  const usingResend = Boolean(String(process.env.RESEND_API_KEY || "").trim());

  try {
    await sendMail({
      from: usingResend ? undefined : `"Portfolio Contact" <${emailUser}>`,
      to: toAddress,
      replyTo: email,
      subject: `New Contact Request from ${name} via Portfolio`,
      text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\n\nMessage:\n${message}`,
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px; border-radius: 10px; border: 1px solid #ddd;">
          <h2 style="color: #4CAF50; text-align: center;">New Contact Submission</h2>
          <div style="background-color: #fff; padding: 15px; border-radius: 8px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
            <p style="font-size: 18px;"><strong>Name:</strong> ${escapeHtml(name)}</p>
            <p style="font-size: 18px;"><strong>Email:</strong> ${escapeHtml(email)}</p>
            <p style="font-size: 18px;"><strong>Phone:</strong> ${escapeHtml(phone)}</p>
            <p style="font-size: 18px;"><strong>Message:</strong> ${escapeHtml(message)}</p>
          </div>
          <footer style="margin-top: 20px; text-align: center; font-size: 14px; color: #888;">
            Submitted via Portfolio Application
          </footer>
        </div>
      `,
    });
    res.status(200).json({ success: true, message: "Message sent successfully!" });
  } catch (error) {
    console.error("Error sending contact email:", error);

    if (error.code === "EMAIL_NOT_CONFIGURED") {
      return res.status(503).json({
        success: false,
        message: "Email service is not configured on the server.",
      });
    }

    const isAuth =
      error && (error.code === "EAUTH" || error.responseCode === 535);
    res.status(500).json({
      success: false,
      message: isAuth
        ? "Gmail login failed. Check EMAIL_USER and EMAIL_PASS (Google App Password, no spaces)."
        : error.code === "RESEND_ERROR"
          ? error.message || "Resend rejected the email."
          : "Error sending message. Please try again later.",
    });
  }
};

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

module.exports = { sendEmail };
