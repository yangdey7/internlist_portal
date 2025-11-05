// Import dependencies
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");
const xss = require("xss-clean");
const morgan = require("morgan");
const enforce = require("express-sslify");
const winston = require("winston");

// Load environment variables
dotenv.config();

// DB connection
const connectDB = require("./config/db");
connectDB(); // Connect to MongoDB

// Initialize express app
const app = express();

// Security and Middleware

// Parses JSON request body
app.use(express.json());

// Allows cross-origin requests (frontend can talk to backend)
app.use(cors());

// Adds secure HTTP headers (prevents clickjacking, XSS, MIME sniffing)
app.use(helmet());

// Sanitizes user input from malicious HTML/JS (XSS prevention)
app.use(xss());

// Logs HTTP requests (GET, POST, etc.) — for debugging
app.use(morgan("dev"));

// Enforces HTTPS only in production (prevents insecure HTTP traffic)
if (process.env.NODE_ENV === "production") {
  app.use(enforce.HTTPS({ trustProtoHeader: true }));
}


// 🔹 6. Logger Setup (Winston)
// =============================
const { createLogger, format, transports } = winston;
const logger = createLogger({
  level: "info",
  format: format.combine(
    format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    format.printf(({ timestamp, level, message }) => `${timestamp} [${level.toUpperCase()}]: ${message}`)
  ),
  transports: [
    new transports.File({ filename: "logs/error.log", level: "error" }),
    new transports.File({ filename: "logs/combined.log" }),
  ],
});
if (process.env.NODE_ENV !== "production") {
  logger.add(new transports.Console({ format: format.simple() }));
}


// Routes
const authRoutes = require("./routes/authRoutes");
const internshipRoutes = require("./routes/internshipRoutes");
const userRoutes = require("./routes/userRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/internships", internshipRoutes);
app.use("/api/users", userRoutes);

app.get("/", (req, res) => {
  res.send("Welcome to InternListPortal API");
});

// Global Error Handling
app.use((err, req, res, next) => {
  logger.error(err.message); // Log all server errors
  res.status(500).json({ message: "Internal Server Error" });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
