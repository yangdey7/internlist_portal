// controllers/otpController.js
const crypto = require("crypto");
const User = require("../models/user");
const sendEmail = require("../utils/sendEmail");

exports.generateOTP = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: "Email is required" });

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(404).json({ message: "User not found" });

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Hash OTP for storage
    const hashedOTP = crypto.createHash("sha256").update(otp).digest("hex");

    user.otp = hashedOTP;
    user.otpExpires = Date.now() + 5 * 60 * 1000; // 5 mins
    await user.save({ validateBeforeSave: false });

    // Send OTP via email
    const message = `Your One-Time Password (OTP) is: ${otp}. It expires in 5 minutes.`;
    await sendEmail(user.email, "Your OTP for Login", message);

    res.json({ message: "OTP sent to your email." });
  } catch (err) {
    console.error("Generate OTP Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.verifyOTP = async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).json({ message: "Email and OTP required" });

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(404).json({ message: "User not found" });

    const hashedOTP = crypto.createHash("sha256").update(otp).digest("hex");
    // console.log("User OTP in DB:", user.otp);
    // console.log("OTP sent from client:", otp);
    // console.log("Hashed OTP client:", hashedOTP);
    // console.log("Current time:", Date.now(), "Expires at:", user.otpExpires);

    if (!user.otp || user.otpExpires < Date.now() || user.otp !== hashedOTP) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }


    // Clear OTP fields
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save({ validateBeforeSave: false });

    // Generate JWT after OTP verification
    const { accessToken, refreshToken } = require("../utils/generateToken")(user);

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      message: "OTP verified. Login successful.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Verify OTP Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
