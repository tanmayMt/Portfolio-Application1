const express = require("express");
const { requestOtp, verifyOtp, logout } = require("../controllers/adminAuthController");
const { requireAdmin } = require("../middleware/requireAdmin");

const router = express.Router();

router.post("/otp/request", requestOtp);
router.post("/otp/verify", verifyOtp);
router.post("/logout", requireAdmin, logout);

module.exports = router;
