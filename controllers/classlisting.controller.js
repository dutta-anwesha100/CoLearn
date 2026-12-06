const EducatorProfile = require("../models/educatorProfile.model");
const ClassListing = require("../models/classlisting.model");

const createClassListing = async (req, res) => {
  try {
    const userId = req.user.userId;
    const educatorProfile = await EducatorProfile.findOne({
      user: userId,
    });
    if (!educatorProfile) {
      return res.status(404).json({
        message: "Educator profile not found.",
      });
    }
    const { title, description, subject, academicLevel, batches } = req.body;
    const newClassListing = new ClassListing({
      educator: educatorProfile._id,
      title,
      description,
      subject,
      academicLevel,
      batches,
    });
    const savedClassListing = await newClassListing.save();
    return res.status(201).json({
      message: "Class listing created successfully.",
      classListing: savedClassListing,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to create class listing.",
      error: error.message,
    });
  }
};

const getMyClassListings = async (req, res) => {
  try {
    const userId = req.user.userId;

    const educatorProfile = await EducatorProfile.findOne({
      user: userId,
    });
    if (!educatorProfile) {
      return res.status(404).json({
        message: "Educator profile not found.",
      });
    }
    const classListings = await ClassListing.find({
      educator: educatorProfile._id,
    });
    return res.status(200).json({
      message: "Class listings retrieved successfully.",
      count: classListings.length,
      classListings,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to retrieve class listings.",
      error: error.message,
    });
  }
};

const getClassListingById = async (req, res) => {
  try {
    const classListingId = req.params.id;
    const classListing = await ClassListing.findById(classListingId);
    if (!classListing) {
      return res.status(404).json({
        message: "Class listing not found.",
      });
    }
    return res.status(200).json({
      message: "Class listing retrieved successfully.",
      classListing,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid class listing ID.",
      });
    }

    return res.status(500).json({
      message: "Failed to retrieve class listing.",
      error: error.message,
    });
  }
};

module.exports = {
  createClassListing,
  getMyClassListings,
  getClassListingById,
};
