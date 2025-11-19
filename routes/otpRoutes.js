// routes/otpRoutes.js
const express = require("express");
const router = express.Router();
const { generateOTP, verifyOTP } = require("../controllers/otpController");

// Generate OTP
router.post("/send-otp", generateOTP);

// Verify OTP
router.post("/verify-otp", verifyOTP);

module.exports = router;
