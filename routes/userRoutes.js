// routes/userRoutes.js
const express = require("express");
const router = express.Router();
const {
//   createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserProfile,
} = require("../controllers/userController");

// CREATE user
// router.post("/", createUser);

// READ all users
router.get("/", getAllUsers);

// READ single user
router.get("/:id", getUserById);

// UPDATE user
router.put("/:id", updateUser);

// DELETE user
router.delete("/:id", deleteUser);

// Simple profile test route
router.get("/profile/test", getUserProfile);

module.exports = router;
