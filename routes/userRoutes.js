// routes/userRoutes.js
const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserProfile,
} = require("../controllers/userController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Simple profile test route for logged-in users
router.get("/profile/test", protect, getUserProfile);

// router.post("/logout", authController.logoutUser);

// Only admins can see all users
router.get("/", protect, authorize("admin"), getAllUsers);

// Only admin or the same logged-in user can view a profile
router.get("/:id", protect, getUserById);

// Allow users to update their own info or admins to update anyone
router.put("/:id", protect, updateUser);

// Only admin can delete users
router.delete("/:id", protect, authorize("admin"), deleteUser);

module.exports = router;
