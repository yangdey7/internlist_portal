const Application = require("../models/application");
const Internship = require("../models/internship");
const User = require("../models/user");

// ---------------------------------------------------
// CREATE APPLICATION (Student Only)
// ---------------------------------------------------
exports.createApplication = async (req, res) => {
  try {
    const { internship } = req.body;
    const applicant = req.user.id;

    // Check internship exists
    const internshipExists = await Internship.findById(internship);
    if (!internshipExists) {
      return res.status(404).json({ message: "Internship not found" });
    }

    // Prevent duplicate applications
    const alreadyApplied = await Application.findOne({ internship, applicant });
    if (alreadyApplied) {
      return res.status(400).json({ message: "You already applied for this internship" });
    }

    // Check file
    if (!req.file) {
      return res.status(400).json({ message: "Resume PDF is required" });
    }

    // Generate accessible URL
    const resumeUrl = `/uploads/resumes/${req.file.filename}`;

    // Create application
    const application = await Application.create({
      internship,
      applicant,
      resumeUrl,
    });

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// ---------------------------------------------------
// GET ALL APPLICATIONS (Admin Only)
// ---------------------------------------------------
exports.getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find()
      .populate("internship", "title company")
      .populate("applicant", "name email");

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ---------------------------------------------------
// GET APPLICATIONS OF LOGGED-IN USER
// ---------------------------------------------------
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.user.id })
      .populate("internship", "title company")
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ---------------------------------------------------
// GET APPLICATIONS FOR ONE INTERNSHIP (Admin)
// ---------------------------------------------------
exports.getApplicationsByInternship = async (req, res) => {
  try {
    const internshipId = req.params.internshipId;

    const applications = await Application.find({ internship: internshipId })
      .populate("applicant", "name email")
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ---------------------------------------------------
// UPDATE STATUS (Admin) -> approve / reject
// ---------------------------------------------------
exports.updateStatus = async (req, res) => {
  try {
    let { status } = req.body;
    status = status.toLowerCase(); // convert to lowercase

    if (!["pending", "accepted", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const updated = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Application not found" });
    }

    res.json({
      message: "Status updated successfully",
      application: updated,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// ---------------------------------------------------
// DELETE APPLICATION (Admin Only)
// ---------------------------------------------------
exports.deleteApplication = async (req, res) => {
  try {
    const deleted = await Application.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Application not found" });
    }

    res.json({ message: "Application deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
