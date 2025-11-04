const express = require("express");
const router = express.Router();
const {
  getAllInternships,
  createInternship,
  updateInternship,
  deleteInternship,
} = require("../controllers/internshipController");
const { protect, authorize } = require("../middleware/authMiddleware");

// Public route: anyone can view internships
router.get("/", getAllInternships);

// Admin-only routes
router.post("/", protect, authorize("admin"), createInternship);
router.put("/:id", protect, authorize("admin"), updateInternship);
router.delete("/:id", protect, authorize("admin"), deleteInternship);

module.exports = router;
