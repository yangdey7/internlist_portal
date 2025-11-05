const mongoose = require("mongoose");

const internshipSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please enter internship title"],
    },
    company: {
      type: String,
      required: [true, "Please enter company name"],
    },
    description: {
      type: String,
      required: [true, "Please enter internship description"],
    },
    location: {
      type: String,
      default: "Remote",
    },
    duration: {
      type: String,
      required: [true, "Please specify duration"],
    },
    stipend: {
      type: String,
      default: "Unpaid",
    },
    qualification: {
      type: String,
      required: [true, "Please specify required qualification"],
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Internship", internshipSchema);
