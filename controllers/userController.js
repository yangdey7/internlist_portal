// controllers/userController.js
const User = require("../models/user");
const bcrypt = require("bcryptjs");
const logger = require("../logger");

// READ all users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password"); // exclude password
    res.status(200).json(users);
    logger.info(`Fetched ${users.length} users successfully`);
  } catch (error) {
    logger.error(`Error fetching users: ${error.message}`);
    res.status(500).json({ message: "Error fetching users" });
  }
};

// READ a single user by ID
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      logger.warn(`User not found with ID: ${req.params.id}`);
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user);
    logger.info(`Fetched user ${user._id}`);
  } catch (error) {
    logger.error(`Error fetching user by ID: ${error.message}`);
    res.status(500).json({ message: "Error fetching user" });
  }
};

// UPDATE a user by ID
exports.updateUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Simple validation
    if (!name && !email && !password && !role) {
      logger.warn(`No update fields provided for user ID: ${req.params.id}`);
      return res.status(400).json({ message: "No fields provided to update" });
    }

    let user = await User.findById(req.params.id);
    if (!user) {
      logger.warn(`User not found with ID: ${req.params.id}`);
      return res.status(404).json({ message: "User not found" });
    }

    // If password is being updated, hash it
    if (password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
      logger.info(`Password updated for user ${user._id}`);
    }

    // Update other fields
    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;

    const updatedUser = await user.save();
    res.status(200).json({
      message: "User updated successfully",
      updatedUser,
    });

    logger.info(`User ${user._id} updated successfully`);
  } catch (error) {
    logger.error(`Error updating user: ${error.message}`);
    res.status(500).json({ message: "Error updating user" });
  }
};

// DELETE a user by ID
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      logger.warn(`Attempted to delete non-existent user: ${req.params.id}`);
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "User deleted successfully" });
    logger.info(`User ${user._id} deleted successfully`);
  } catch (error) {
    logger.error(`Error deleting user: ${error.message}`);
    res.status(500).json({ message: "Error deleting user" });
  }
};

// Simple profile route (for testing)
exports.getUserProfile = (req, res) => {
  logger.info(`Profile route hit by user: ${req.user?._id || "anonymous"}`);
  res.json({ message: "User profile route working!" });
};
