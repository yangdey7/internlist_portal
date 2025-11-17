// controllers/userController.js
const User = require("../models/user");
const bcrypt = require("bcryptjs");
const Application = require("../models/application");
const Internship = require("../models/internship"); 

// READ all users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password"); // exclude password
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// READ a single user by ID
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE a user by ID
exports.updateUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    let user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // If password is being updated, hash it
    if (password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }

    // Update other fields
    user.name = name || user.name;
    user.email = email || user.email;
    user.role = role || user.role;

    const updatedUser = await user.save();
    res.status(200).json({ message: "User updated successfully", updatedUser });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE a user by ID
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// // Simple profile route (for testing)
// exports.getUserProfile = (req, res) => {
//   res.json({ message: "User profile route working!" });
// };


// Get User Profile + Applications
exports.getUserProfile = async (req, res) => {
  try {
    // Fetch user info (exclude password)
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Fetch all applications by user
    const applications = await Application.find({ applicant: req.user.id })
      .populate("internship", "title company status")  // show title + company + status
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      user,
      applications,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};