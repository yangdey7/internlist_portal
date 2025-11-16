const Internship = require("../models/internship");
const logger = require("../logger");

// Create internship (admin only)
exports.createInternship = async (req, res) => {
  try {
    const { title, category, description, location, duration, stipend, qualification } = req.body;
    console.log(res.body);
    

    const internship = await Internship.create({
      title,
      category,
      description,
      location,
      duration,
      stipend,
      qualification,
      postedBy: req.user?._id || null,
    });
    console.log(internship);
    

    // logger.info(`Internship created: ${internship.title} at ${internship.company}`);
    res.status(201).json(internship);
  } catch (err) {
    logger.error(`Error creating internship: ${err.message}`);
    res.status(500).json({ message: "Error creating internship", error: err.message });
  }
};

// Get all internships (public)
exports.getAllInternships = async (req, res) => {
  try {
    const internships = await Internship.find().populate("postedBy", "name email");
    logger.info(`Fetched ${internships.length} internships`);
    res.json(internships);
  } catch (err) {
    logger.error(`Error fetching internships: ${err.message}`);
    res.status(500).json({ message: "Error fetching internships", error: err.message });
  }
};

// Get single internship by ID
exports.getInternshipById = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id).populate("postedBy", "name email");
    if (!internship) {
      logger.warn(`Internship not found: ID ${req.params.id}`);
      return res.status(404).json({ message: "Internship not found" });
    }

    logger.info(`Fetched internship: ${internship.title} (${internship._id})`);
    res.json(internship);
  } catch (err) {
    logger.error(`Error fetching internship ${req.params.id}: ${err.message}`);
    res.status(500).json({ message: "Error fetching internship", error: err.message });
  }
};

// Update internship (admin only)
exports.updateInternship = async (req, res) => {
  try {
    const internship = await Internship.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!internship) {
      logger.warn(`Update failed: internship not found (ID ${req.params.id})`);
      return res.status(404).json({ message: "Internship not found" });
    }

    logger.info(`Internship updated: ${internship.title} (${internship._id})`);
    res.status(200).json({
      message: "Internship updated successfully",
      updatedInternship: internship,
    });
  } catch (err) {
    logger.error(`Error updating internship ${req.params.id}: ${err.message}`);
    res.status(500).json({ message: "Error updating internship", error: err.message });
  }
};

// Delete internship (admin only)
exports.deleteInternship = async (req, res) => {
  try {
    const internship = await Internship.findByIdAndDelete(req.params.id);
    if (!internship) {
      logger.warn(`Delete failed: internship not found (ID ${req.params.id})`);
      return res.status(404).json({ message: "Internship not found" });
    }

    logger.info(`Internship deleted: ${internship.title} (${internship._id})`);
    res.json({ message: "Internship deleted successfully" });
  } catch (err) {
    logger.error(`Error deleting internship ${req.params.id}: ${err.message}`);
    res.status(500).json({ message: "Error deleting internship", error: err.message });
  }
};
