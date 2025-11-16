const express = require("express");
const router = express.Router();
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
// STUDENT ROUTES
// ------------------------
router.post("/", protect, authorize("student"), createApplication);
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
