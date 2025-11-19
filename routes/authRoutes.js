const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const rateLimit = require("express-rate-limit");

// Controllers
const authController = require("../controllers/authController");

// Middleware
const { protect } = require("../middleware/authMiddleware");

// ----------------------------
// Rate limiter for login
// ----------------------------
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: { message: "Too many login attempts. Please try again later." },
});

// ----------------------------
// Validation rules
// ----------------------------
const registerValidation = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email required"),
  body("password")
    .isStrongPassword({
      minLength: 8,
      minLowercase: 1,
      minUppercase: 1,
      minNumbers: 1,
      minSymbols: 1,
    })
    .withMessage("Password must include upper, lower, number, and symbol"),
  body("role")
    .optional()
    .isIn(["student", "admin"])
    .withMessage("Invalid role"),
];

const loginValidation = [
  body("email").isEmail().withMessage("Valid email required"),
  body("password").exists().withMessage("Password is required"),
];

// ----------------------------
// OTP routes
// ----------------------------
const { generateOTP, verifyOTP } = require("../controllers/otpController");

router.post("/send-otp", generateOTP);
router.post("/verify-otp", verifyOTP);

// ----------------------------
// Auth routes
// ----------------------------
router.post("/register", registerValidation, authController.registerUser);
router.post("/login", loginLimiter, loginValidation, authController.loginUser);
router.post("/logout", authController.logoutUser);

// Get logged-in user info
router.get("/me", protect, (req, res) => {
  res.status(200).json({ success: true, user: req.user });
});

// Simple health check
router.get("/ping", (req, res) => res.json({ ok: true, route: "auth" }));

module.exports = router;
