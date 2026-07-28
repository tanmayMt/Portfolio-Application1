const express = require("express");
const { requestOtp, verifyOtp } = require("../controllers/adminAuthController");

const router = express.Router();

router.post("/otp/request", requestOtp);
router.post("/otp/verify", verifyOtp);

module.exports = router;
