const Internship = require("../models/internship");

// Create internship (admin only)
exports.createInternship = async (req, res) => {
  try {
    const { title, company, description, location, duration, stipend } = req.body;

    const internship = await Internship.create({
      title,
      company,
      description,
      location,
      duration,
      stipend,
      postedBy: req.user._id, // taken from authMiddleware
    });

    res.status(201).json(internship);
  } catch (err) {
    res.status(500).json({ message: "Error creating internship", error: err.message });
  }
};

// Get all internships (public)
exports.getAllInternships = async (req, res) => {
  try {
    const internships = await Internship.find().populate("postedBy", "name email");
    res.json(internships);
  } catch (err) {
    res.status(500).json({ message: "Error fetching internships", error: err.message });
  }
};


// Get single internship by ID
exports.getInternshipById = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id).populate("postedBy", "name email");
    if (!internship) {
      return res.status(404).json({ message: "Internship not found" });
    }
    res.json(internship);
  } catch (err) {
    res.status(500).json({ message: "Error fetching internship", error: err.message });
  }
};

// Update internship (admin only)
exports.updateInternship = async (req, res) => {
  try {
    const internship = await Internship.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true } // new:true returns updated doc, runValidators checks schema
    );

    if (!internship) {
      return res.status(404).json({ message: "Internship not found" });
    }

    res.status(200).json({
      message: "Internship updated successfully",
      updatedInternship: internship,
    });
  } catch (err) {
    res.status(500).json({
      message: "Error updating internship",
      error: err.message,
    });
  }
};


// Delete internship (admin only)
exports.deleteInternship = async (req, res) => {
  try {
    const internship = await Internship.findByIdAndDelete(req.params.id);
    if (!internship) return res.status(404).json({ message: "Internship not found" });
    res.json({ message: "Internship deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting internship", error: err.message });
  }
};
