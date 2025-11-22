// Import dependencies
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");
const xss = require("xss-clean");
const mongoSanitize = require("express-mongo-sanitize");
const morgan = require("morgan");
const enforce = require("express-sslify");
const winston = require("winston");
const logger = require("./logger")

const cookieParser = require("cookie-parser");

// Load environment variables
dotenv.config();

// DB connection
const connectDB = require("./config/db");
connectDB()
  .then(() => logger.info("✅ Connected to MongoDB"))
  .catch((err) => logger.error(`MongoDB connection failed: ${err.message}`));


// Initialize express app
const app = express();
app.use(express.static('public'));


app.use("/uploads", express.static("uploads"));

// Security and Middleware

// Parses JSON request body
app.use(express.json());

// Allows cross-origin requests (frontend can talk to backend)
// app.use(cors());
app.use(
  cors({
    origin: "http://localhost:3000", 
    credentials: true
  })
);

// Adds secure HTTP headers (prevents clickjacking, XSS, MIME sniffing)
app.use(helmet());

// Sanitizes user input from malicious HTML/JS (XSS prevention)
app.use(xss());

// Prevent MongoDB operator injection (like $gt, $ne in query)
app.use(mongoSanitize());

app.use(cookieParser());

// Logs HTTP requests (GET, POST, etc.) — for debugging
app.use(morgan("dev"));

// ✅ Morgan integrated with Winston
app.use(
  morgan(":method :url :status :res[content-length] - :response-time ms", {
    stream: { write: (msg) => logger.info(msg.trim()) },
  })
);

// Enforces HTTPS only in production (prevents insecure HTTP traffic)
if (process.env.NODE_ENV === "production") {
  app.use(enforce.HTTPS({ trustProtoHeader: true }));
}

// Routes
const authRoutes = require("./routes/authRoutes");
const passwordRoutes = require("./routes/passwordRoutes");
const internshipRoutes = require("./routes/internshipRoutes");
const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const otpRoutes = require("./routes/otpRoutes");

app.use("/api/applications", applicationRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/internships", internshipRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/password", passwordRoutes);
app.use("/api/otp", otpRoutes);

app.get("/dashboard", (req, res) => {
  res.sendFile(__dirname + "/public/dashboard.html");
});

// Global Error Handling
app.use((err, req, res, next) => {
  logger.error(`Unhandled Error: ${err.message}`);
  res.status(500).json({ message: "Internal Server Error" });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  logger.info(`Server running on http://localhost:${PORT}`);
});

