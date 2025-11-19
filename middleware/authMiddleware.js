// middlewares/authMiddleware.js

const jwt = require("jsonwebtoken");
const User = require("../models/user");

// -------------------------------------------------------------
// AUTH PROTECTION (Checks JWT in HttpOnly Cookies)
// -------------------------------------------------------------
exports.protect = async (req, res, next) => {
  try {
    const token = req.cookies?.accessToken;

    if (!token) {
      return res.status(401).json({ message: "Not authorized. Token missing." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("name email role _id");

    if (!user) {
      return res.status(401).json({ message: "User no longer exists." });
    }

    req.user = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (err) {
    console.error("Auth Middleware Error:", err.message);

    return res.status(401).json({
      message:
        err.name === "TokenExpiredError"
          ? "Token expired. Please login again."
          : "Not authorized. Invalid token.",
    });
  }
};

// -------------------------------------------------------------
// ROLE-BASED ACCESS CONTROL
// -------------------------------------------------------------
exports.authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated." });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Forbidden: You do not have permission.",
      });
    }
    
    next();
  };
};
