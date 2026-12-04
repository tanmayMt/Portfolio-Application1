const {
  createTransporter,
  getEmailConfig,
  getAdminOtpEmail,
} = require("../utils/mailer");
const otpStore = require("../utils/otpStore");
const sessionStore = require("../utils/sessionStore");

function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || "admin123";
}

function authErrorMessage(error) {
  const isAuth =
    error && (error.code === "EAUTH" || error.responseCode === 535);
  return isAuth
    ? "Gmail login failed. Use a Google App Password in EMAIL_PASS."
    : "Failed to send OTP email.";
}

/**
 * POST /admin/otp/request
 * Body: { password }
 */
const requestOtp = async (req, res) => {
  const { password } = req.body;

  if (!password || password !== getAdminPassword()) {
    return res.status(401).json({
      success: false,
      message: "Incorrect password.",
    });
  }

  try {
    const { challengeId, otp } = otpStore.createChallenge();
    const transporter = createTransporter();
    const to = getAdminOtpEmail();
    const { emailUser } = getEmailConfig();

    await transporter.sendMail({
      from: `"Portfolio Admin" <${emailUser}>`,
      to,
      subject: "Portfolio Admin Login OTP",
      text: `Your admin login OTP is: ${otp}\n\nThis code expires in 10 minutes.`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2 style="color: #64FFDA;">Portfolio Admin Login</h2>
          <p>Your one-time password (OTP) is:</p>
          <p style="font-size: 28px; font-weight: bold; letter-spacing: 4px;">${otp}</p>
          <p style="color: #666;">Valid for 10 minutes. Do not share this code.</p>
        </div>
      `,
    });

    res.status(200).json({
      success: true,
      message: `OTP sent to ${to}`,
      challengeId,
    });
  } catch (error) {
    console.error("Admin OTP send error:", error && error.code, error && error.message);
    if (error.code === "EMAIL_NOT_CONFIGURED") {
      return res.status(503).json({
        success: false,
        message: "Email service is not configured on the server.",
      });
    }
    const timedOut =
      error.code === "ETIMEDOUT" ||
      error.code === "ESOCKET" ||
      /timeout/i.test(String(error.message || ""));
    res.status(500).json({
      success: false,
      message: timedOut
        ? "Could not reach Gmail SMTP from the server (timeout). Check Render outbound SMTP / EMAIL_PASS App Password."
        : authErrorMessage(error),
    });
  }
};

/**
 * POST /admin/otp/verify
 * Body: { challengeId, otp }
 */
const verifyOtp = async (req, res) => {
  const { challengeId, otp } = req.body;

  if (!challengeId || !otp) {
    return res.status(400).json({
      success: false,
      message: "challengeId and otp are required",
    });
  }

  const result = otpStore.verifyChallenge(challengeId, otp);

  if (!result.ok) {
    const messages = {
      invalid: "Invalid or expired OTP session. Request a new OTP.",
      expired: "OTP expired. Request a new code.",
      too_many: "Too many failed attempts. Request a new OTP.",
      mismatch: "Incorrect OTP. Try again.",
    };
    return res.status(401).json({
      success: false,
      message: messages[result.reason] || "OTP verification failed.",
    });
  }

  const token = sessionStore.createSession();

  res.status(200).json({
    success: true,
    message: "Login successful",
    token,
  });
};

/**
 * POST /admin/logout
 * Authorization: Bearer <token>
 */
const logout = (req, res) => {
  const header = req.headers.authorization || "";
  const parts = header.split(" ");
  if (parts.length === 2 && /^bearer$/i.test(parts[0])) {
    sessionStore.revokeSession(parts[1].trim());
  }
  res.status(200).json({ success: true, message: "Logged out." });
};

module.exports = { requestOtp, verifyOtp, logout };
