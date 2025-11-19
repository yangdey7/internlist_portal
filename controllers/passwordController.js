// controllers/passwordController.js

const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const User = require("../models/user");
const sendEmail = require("../utils/sendEmail"); 

// ---------------------------------------------------------
// 1. FORGOT PASSWORD (Generate Token + Send Email)
// ---------------------------------------------------------
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required." });
    }

    const user = await User.findOne({ email });

    // Do not reveal whether user exists (security best practice)
    if (!user) {
      return res.json({
        message:
          "Password reset instructions have been sent to the provided email.",
      });
    }

    // Create secure token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash token for DB storage
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Save hashed token + expiry (5 mins)
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 5 * 60 * 1000;

    await user.save({ validateBeforeSave: false });

    // Reset URL (frontend page)
    const resetURL = `${process.env.FRONTEND_URL}/reset-password.html?token=${resetToken}`;

    const message = `
You requested a password reset.

Click the link below to reset your password:
${resetURL}

This link is valid for 5 minutes.

If you did NOT request this, please ignore this email.
    `;

    // Send email
    await sendEmail(user.email, "Password Reset Instructions", message);

    res.json({
      message:
        "Password reset instructions have been sent to the provided email.",
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);
    res.status(500).json({ message: "Server error while sending reset email." });
  }
};

// controllers/passwordController.js

// exports.forgotPassword = async (req, res) => {
//   try {
//     const user = await User.findOne({ email: req.body.email });

//     if (!user) {
//       return res.json({
//         message: "If an account with this email exists, reset instructions have been sent."
//       });
//     }

//     // Generate secure token
//     const resetToken = crypto.randomBytes(32).toString("hex");

//     // Log it for Postman testing
//     console.log("Password reset token (use in Postman):", resetToken);

//     const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");

//     user.resetPasswordToken = hashedToken;
//     user.resetPasswordExpires = Date.now() + 10 * 60 * 1000;

//     await user.save({ validateBeforeSave: false });

//     // Skip sending email during Postman testing
//     // const resetURL = `${process.env.FRONTEND_URL}/reset-password.html?token=${resetToken}`;
//     // await sendEmail(user.email, "Password Reset Instructions", `Reset link: ${resetURL}`);

//     res.json({ message: "Reset token generated. Check server console for token." });

//   } catch (err) {
//     console.error("Forgot Password Error:", err);
//     res.status(500).json({ message: "Server error while sending reset email." });
//   }
// };


// ---------------------------------------------------------
// 2. RESET PASSWORD (Validate Token + Change Password)
// ---------------------------------------------------------
// controllers/passwordController.js
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired token." });
    }

    // Assign new password (pre-save hook will hash it)
    user.password = req.body.password;

    // Clear reset fields
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.json({ message: "Password reset successful. You can now log in." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
