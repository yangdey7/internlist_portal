const express = require("express");
const router = express.Router();
const { getUserProfile } = require("../controllers/userController");

// Protected route (later with auth middleware)
router.get("/profile", getUserProfile);

module.exports = router;
