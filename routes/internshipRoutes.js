const express = require("express");
const router = express.Router();
const { getAllInternships, createInternship } = require("../controllers/internshipController");

// Internship routes
router.get("/", getAllInternships);
router.post("/", createInternship);

module.exports = router;
