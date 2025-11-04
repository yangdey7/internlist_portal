const express = require("express");
const router = express.Router();
const {
  getAllInternships,
  getInternshipById,
  createInternship,
  updateInternship,
  deleteInternship,
} = require("../controllers/internshipController");
const { protect, authorize } = require("../middleware/authMiddleware");

// 🔹 Public routes — accessible to everyone
router.get("/", getAllInternships);
router.get("/:id", getInternshipById);

// 🔒 Admin-only routes — require authentication and admin role
router.post("/", protect, authorize("admin"), createInternship);
router.put("/:id", protect, authorize("admin"), updateInternship);
router.delete("/:id", protect, authorize("admin"), deleteInternship);

module.exports = router;
