const Application = require("../models/application.model");
const ClassListing = require("../models/classlisting.model");
const EducatorProfile = require("../models/educatorProfile.model");
const mongoose = require("mongoose");
const applyForClass = async (req, res) => {
  try {
    const { classListing, message } = req.body;
    if (!classListing) {
      return res.status(400).json({
        message: "Class listing ID is required.",
      });
    }
    if (!mongoose.Types.ObjectId.isValid(classListing)) {
      return res.status(400).json({
        message: "Invalid class listing ID.",
      });
    }
    const existingClass = await ClassListing.findById(classListing);

    if (!existingClass) {
      return res.status(404).json({
        message: "Class listing not found.",
      });
    }
    if (existingClass.status !== "active") {
      return res.status(400).json({
        message: "This class is not currently accepting applications.",
      });
    }
    const existingApplication = await Application.findOne({
      student: req.user.userId,
      classListing: classListing,
    });

    if (existingApplication) {
      return res.status(409).json({
        message: "You have already applied for this class.",
      });
    }
    const newApplication = await Application.create({
      student: req.user.userId,
      classListing: classListing,
      message: message,
    });
    return res.status(201).json({
      message: "Application submitted successfully.",
      application: newApplication,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already applied for this class.",
      });
    }

    return res.status(500).json({
      message: "Failed to submit application.",
      error: error.message,
    });
  }
};

const getEducatorApplications = async (req, res) => {
  try {
    const educatorProfile = await EducatorProfile.findOne({
      user: req.user.userId,
    });

    if (!educatorProfile) {
      return res.status(404).json({
        message: "Educator profile not found.",
      });
    }
    const classListings = await ClassListing.find({
      educator: educatorProfile._id,
    });

    const classListingIds = classListings.map((listing) => listing._id);
    const applications = await Application.find({
      classListing: {
        $in: classListingIds,
      },
    })
      .populate("student", "name email")
      .populate("classListing", "title subject academicLevel");
    return res.status(200).json({
      count: applications.length,
      applications,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to retrieve applications.",
      error: error.message,
    });
  }
};

module.exports = {
  applyForClass,
  getEducatorApplications,
};
