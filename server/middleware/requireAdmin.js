const sessionStore = require("../utils/sessionStore");

function getBearerToken(req) {
  const header = req.headers.authorization || "";
  const parts = header.split(" ");
  if (parts.length === 2 && /^bearer$/i.test(parts[0])) {
    return parts[1].trim();
  }
  return null;
}

function requireAdmin(req, res, next) {
  const token = getBearerToken(req);
  if (!sessionStore.isValidSession(token)) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized. Please log in again.",
    });
  }
  req.adminToken = token;
  next();
}

module.exports = { requireAdmin, getBearerToken };