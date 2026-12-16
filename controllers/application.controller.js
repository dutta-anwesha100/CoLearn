const Application = require("../models/application.model");
const ClassListing = require("../models/classlisting.model");
const EducatorProfile = require("../models/educatorProfile.model");
const Enrolment = require("../models/enrolment.model");
const mongoose = require("mongoose");
const applyForClass = async (req, res) => {
  try {
    const { classListing, batchId, message } = req.body;
    if (!classListing || !batchId) {
      return res.status(400).json({
        message: "Class listing ID and batch ID are required.",
      });
    }
    if (
      !mongoose.Types.ObjectId.isValid(classListing) ||
      !mongoose.Types.ObjectId.isValid(batchId)
    ) {
      return res.status(400).json({
        message: "Invalid class listing ID or batch ID.",
      });
    }
    const existingClass = await ClassListing.findById(classListing);

    if (!existingClass) {
      return res.status(404).json({
        message: "Class listing not found.",
      });
    }

    const selectedBatch = existingClass.batches.id(batchId);

    if (!selectedBatch) {
      return res.status(404).json({
        message: "Selected batch not found in this class.",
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
      batchId: batchId,
    });

    if (existingApplication) {
      return res.status(409).json({
        message: "You have already applied for this class.",
      });
    }
    const newApplication = await Application.create({
      student: req.user.userId,
      classListing: classListing,
      batchId: batchId,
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
      classListing: { $in: classListingIds },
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

const updateApplicationStatus = async (req, res) => {
  try {
    const { id, action } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid application ID.",
      });
    }

    let newStatus;

    if (action === "accept") {
      newStatus = "accepted";
    } else if (action === "reject") {
      newStatus = "rejected";
    } else {
      return res.status(400).json({
        message: "Invalid action. Use accept or reject.",
      });
    }
    const application = await Application.findById(id);

    if (!application) {
      return res.status(404).json({
        message: "Application not found.",
      });
    }
    const educatorProfile = await EducatorProfile.findOne({
      user: req.user.userId,
    });

    if (!educatorProfile) {
      return res.status(404).json({
        message: "Educator profile not found.",
      });
    }

    const classListing = await ClassListing.findOne({
      _id: application.classListing,
      educator: educatorProfile._id,
    });

    if (!classListing) {
      return res.status(404).json({
        message: "You are not authorized to manage this application.",
      });
    }
    if (application.status !== "pending") {
      return res.status(409).json({
        message: `This application has already been ${application.status}.`,
      });
    }
    let updatedApplication;

    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        updatedApplication = await Application.findOneAndUpdate(
          {
            _id: id,
            status: "pending",
          },
          {
            $set: { status: newStatus },
          },
          {
            new: true,
            session,
            runValidators: true,
          },
        );

        if (!updatedApplication) {
          return;
        }

        if (newStatus === "accepted") {
          const selectedBatch = classListing.batches.id(
            updatedApplication.batchId,
          );

          if (!selectedBatch) {
            throw new Error("Selected batch not found.");
          }

          const currentEnrolments = await Enrolment.countDocuments({
            classListing: updatedApplication.classListing,
            batchId: updatedApplication.batchId,
            status: "active",
          }).session(session);

          if (currentEnrolments >= selectedBatch.capacity) {
            throw new Error("This batch is already full.");
          }

          await Enrolment.create(
            [
              {
                student: updatedApplication.student,
                educator: educatorProfile._id,
                classListing: updatedApplication.classListing,
                batchId: updatedApplication.batchId,
                application: updatedApplication._id,
              },
            ],
            { session },
          );
        }
      });
    } finally {
      await session.endSession();
    }

    if (!updatedApplication) {
      return res.status(409).json({
        message: "This application has already been processed.",
      });
    }

    return res.status(200).json({
      message: `Application ${newStatus} successfully.`,
      application: updatedApplication,
    });
  } catch (error) {
    if (
      error.message === "This batch is already full." ||
      error.message === "Selected batch not found."
    ) {
      return res.status(409).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to update application status.",
      error: error.message,
    });
  }
};

module.exports = {
  applyForClass,
  getEducatorApplications,
  updateApplicationStatus,
};
