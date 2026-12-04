const crypto = require("crypto");

const sessions = new Map();
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

function createSession() {
  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token, { createdAt: Date.now(), expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

function isValidSession(token) {
  if (!token) return false;
  const entry = sessions.get(token);
  if (!entry) return false;
  if (Date.now() > entry.expiresAt) {
    sessions.delete(token);
    return false;
  }
  return true;
}

function revokeSession(token) {
  if (token) sessions.delete(token);
}

module.exports = {
  createSession,
  isValidSession,
  revokeSession,
};