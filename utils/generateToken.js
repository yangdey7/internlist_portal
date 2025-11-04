const jwt = require("jsonwebtoken");

const generateToken = (user) => {
  // user can be object with id and role
  return jwt.sign(
    { id: user._id || user.id, role: user.role || user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || "7d" }
  );
};

module.exports = generateToken;
