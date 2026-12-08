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

const getActiveClassListings = async (req, res) => {
  try {
    const filters = {
      status: "active",
    };
    if (req.query.subject) {
      filters.subject = req.query.subject;
    }
    if (req.query.academicLevel) {
      filters.academicLevel = req.query.academicLevel;
    }
    const minFee = req.query.minFee;
    const maxFee = req.query.maxFee;

    // Validate fee values
    if (
      (minFee !== undefined &&
        (!Number.isFinite(Number(minFee)) || Number(minFee) <= 0)) ||
      (maxFee !== undefined &&
        (!Number.isFinite(Number(maxFee)) || Number(maxFee) <= 0))
    ) {
      return res.status(400).json({
        message: "Fee values must be valid positive numbers.",
      });
    }

    // Validate fee range
    if (
      minFee !== undefined &&
      maxFee !== undefined &&
      Number(minFee) > Number(maxFee)
    ) {
      return res.status(400).json({
        message: "Minimum fee cannot be greater than maximum fee.",
      });
    }

    // Build fee filter
    const feeFilter = {};

    if (minFee !== undefined) {
      feeFilter.$gte = Number(minFee);
    }

    if (maxFee !== undefined) {
      feeFilter.$lte = Number(maxFee);
    }
    const teachingMode = req.query.teachingMode;
    if (teachingMode && !["online", "offline", "both"].includes(teachingMode)) {
      return res.status(400).json({
        message:
          "Invalid teaching mode. Allowed values are online, offline, and both.",
      });
    }
    if (Object.keys(feeFilter).length > 0) {
      filters.batches = {
        $elemMatch: {
          "fee.amount": feeFilter,
        },
      };
    }
    if (teachingMode) {
      const educatorProfiles = await EducatorProfile.find({
        teachingMode: {
          $in: [teachingMode, "both"],
        },
      });
      const educatorIds = educatorProfiles.map((profile) => profile._id);
      filters.educator = {
        $in: educatorIds,
      };
    }
    const classListings = await ClassListing.find(filters);
    return res.status(200).json({
      count: classListings.length,
      classListings,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to retrieve active class listings.",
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

const updateClassListing = async (req, res) => {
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
    const classListing = await ClassListing.findOne({
      _id: req.params.id,
      educator: educatorProfile._id,
    });

    if (!classListing) {
      return res.status(404).json({
        message: "Class listing not found.",
      });
    }
    const allowedFields = [
      "title",
      "description",
      "subject",
      "academicLevel",
      "batches",
      "status",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update.",
      });
    }
    const updatedClassListing = await ClassListing.findByIdAndUpdate(
      classListing._id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      },
    );
    return res.status(200).json({
      message: "Class listing updated successfully.",
      classListing: updatedClassListing,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid class listing ID.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Invalid class listing data.",
        error: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to update class listing.",
      error: error.message,
    });
  }
};

const deleteClassListing = async (req, res) => {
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
    const classListing = await ClassListing.findOne({
      _id: req.params.id,
      educator: educatorProfile._id,
    });

    if (!classListing) {
      return res.status(404).json({
        message: "Class listing not found.",
      });
    }
    await ClassListing.findByIdAndDelete(classListing._id);

    return res.status(200).json({
      message: "Class listing deleted successfully.",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid class listing ID.",
      });
    }

    return res.status(500).json({
      message: "Failed to delete class listing.",
      error: error.message,
    });
  }
};

module.exports = {
  createClassListing,
  getMyClassListings,
  getClassListingById,
  updateClassListing,
  deleteClassListing,
  getActiveClassListings,
};
