// middlewares/authMiddleware.js
const jwt = require("jsonwebtoken");
const User = require("../models/user");

/**
 * Middleware: Protect routes (requires valid JWT)
 * Extracts and verifies token, attaches sanitized user to req.user
 */
exports.protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in Authorization header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }
    
    

    // Optional: Allow token from cookies (for web sessions)
    if (!token && req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return res.status(401).json({ message: "Not authorized, token missing" });
    }
    

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch and sanitize user
    const user = await User.findById(decoded.id).select("name email role _id");
    
    if (!user) {
      return res.status(401).json({ message: "User not found or deleted" });
    }

    // Attach only safe data to request (no password or sensitive info)
    req.user = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (err) {
    console.error("Auth Middleware Error:", err.message);
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expired, please login again" });
    }
    return res.status(401).json({ message: "Not authorized, token invalid" });
  }
};

/**
 * Middleware: Role-based Access Control
 * Restricts access to specific roles
 */
exports.authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      
      return res.status(401).json({ message: "Not authenticated" });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Forbidden: You don't have permission to perform this action",
      });
    }

    next();
  };
};
