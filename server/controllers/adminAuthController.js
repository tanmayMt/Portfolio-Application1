const {
  sendMail,
  getEmailConfig,
  getAdminOtpEmail,
} = require("../utils/mailer");
const otpStore = require("../utils/otpStore");
const sessionStore = require("../utils/sessionStore");

function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || "admin123";
}

function authErrorMessage(error) {
  if (error && (error.code === "EAUTH" || error.responseCode === 535)) {
    return "Gmail login failed. Use a Google App Password in EMAIL_PASS.";
  }
  if (error && error.code === "RESEND_ERROR") {
    return error.message || "Resend rejected the email. Check RESEND_API_KEY / RESEND_FROM.";
  }
  const timedOut =
    error &&
    (error.code === "ETIMEDOUT" ||
      error.code === "ESOCKET" ||
      error.name === "AbortError" ||
      /timeout|aborted/i.test(String(error.message || "")));
  if (timedOut) {
    return "Email send timed out. On Render, set RESEND_API_KEY (HTTPS) — Gmail SMTP is often blocked.";
  }
  return "Failed to send OTP email.";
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
    const to = getAdminOtpEmail();
    const { emailUser } = getEmailConfig();
    const usingResend = Boolean(String(process.env.RESEND_API_KEY || "").trim());

    await sendMail({
      from: usingResend
        ? undefined
        : `"Portfolio Admin" <${emailUser}>`,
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
        message:
          "Email is not configured. On Render add RESEND_API_KEY (recommended). Locally you can use EMAIL_USER + EMAIL_PASS.",
      });
    }
    res.status(500).json({
      success: false,
      message: authErrorMessage(error),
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
