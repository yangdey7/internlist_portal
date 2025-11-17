const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");

const {
  createApplication,
  getAllApplications,
  getMyApplications,
  getApplicationsByInternship,
  updateStatus,
  deleteApplication,
} = require("../controllers/applicationController");

const { protect, authorize } = require("../middleware/authMiddleware");

// ------------------------
// MULTER SETUP FOR DISK STORAGE
// ------------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/resumes"); // Folder where PDF will be stored
  },
  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Only PDF files are allowed"), false);
    }
    cb(null, true);
  },
});

// ------------------------
// STUDENT ROUTES
// ------------------------
router.post(
  "/",
  protect,
  authorize("student"),
  upload.single("resume"),      // Now handling disk upload
  createApplication
);

router.get("/me", protect, authorize("student"), getMyApplications);

// ------------------------
// ADMIN ROUTES
// ------------------------
router.get("/", protect, authorize("admin"), getAllApplications);

router.get(
  "/internship/:internshipId",
  protect,
  authorize("admin"),
  getApplicationsByInternship
);

router.put("/:id", protect, authorize("admin"), updateStatus);
router.delete("/:id", protect, authorize("admin"), deleteApplication);

module.exports = router;
