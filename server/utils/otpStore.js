const crypto = require("crypto");

const challenges = new Map();
const OTP_TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;

function createChallenge() {
  const challengeId = crypto.randomBytes(16).toString("hex");
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  challenges.set(challengeId, {
    otp,
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0,
  });
  return { challengeId, otp };
}

function verifyChallenge(challengeId, otp) {
  const entry = challenges.get(challengeId);
  if (!entry) {
    return { ok: false, reason: "invalid" };
  }
  if (Date.now() > entry.expiresAt) {
    challenges.delete(challengeId);
    return { ok: false, reason: "expired" };
  }

  entry.attempts += 1;
  if (entry.attempts > MAX_ATTEMPTS) {
    challenges.delete(challengeId);
    return { ok: false, reason: "too_many" };
  }

  if (entry.otp !== String(otp).trim()) {
    return { ok: false, reason: "mismatch" };
  }

  challenges.delete(challengeId);
  return { ok: true };
}

module.exports = {
  createChallenge,
  verifyChallenge,
};
