const express = require("express");
const router = express.Router();
const {
  getAllUsers,
} = require("../controllers/userController");

const { protect, authorize } = require("../middleware/authMiddleware");

// ------------------------
// STUDENT PROFILE
// ------------------------
// Logged-in user profile with applications
router.get("/getAllUser", getAllUsers);


module.exports = router;
