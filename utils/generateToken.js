// utils/generateToken.js
const jwt = require("jsonwebtoken");

/**
 * Generate short-lived access token (default: 1 hour)
 * and optionally a refresh token (default: 7 days)
 */
const generateToken = (user) => {
  const payload = {
    id: user._id || user.id,
    role: user.role,
  };

  // Access token (short life: 1 hour)
  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES || "1h",
  });

  // Optional: refresh token (longer life: 7 days)
  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES || "7d",
  });

  return { accessToken, refreshToken };
};

module.exports = generateToken;
