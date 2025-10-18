const express = require("express");
const router = express.Router();
const { registerUser, loginUser } = require("../controllers/authController");

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

router.get("/login", (req, res) => {
  res.send("Auth login route is reachable!");
});


// // In authRoutes.js (for quick test)
// const User = require("../models/user");
// router.get("/test-db", async (req, res) => {
//   const testUser = await User.create({
//     name: "Test User",
//     email: "test@example.com",
//     password: "123456",
//   });
//   res.json(testUser);
// });


module.exports = router;
