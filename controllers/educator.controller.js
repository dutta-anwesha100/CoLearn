const EducatorProfile = require("../models/educatorProfile.model");
const createEducatorProfile = async (req, res) => {
  try {
    const userId = req.user.userId;

    const existingProfile = await EducatorProfile.findOne({
      user: userId,
    });

    if (existingProfile) {
      return res.status(409).json({
        success: false,
        message: "Educator profile already exists",
      });
    }

    const { qualifications, subjects, experience, teachingMode, bio } =
      req.body;

    const profile = await EducatorProfile.create({
      user: userId,
      qualifications,
      subjects,
      experience,
      teachingMode,
      bio,
    });

    res.status(201).json({
      success: true,
      message: "Educator profile created successfully",
      profile,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const getEducatorProfile = async (req, res) => {
  try {
    const userId = req.user.userId;

    const profile = await EducatorProfile.findOne({
      user: userId,
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Educator profile not found",
      });
    }

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateEducatorProfile = async (req, res) => {
  try {
    const userId = req.user.userId;

    const { qualifications, subjects, experience, teachingMode, bio } =
      req.body;

    const updates = {};

    if (qualifications !== undefined) {
      updates.qualifications = qualifications;
    }

    if (subjects !== undefined) {
      updates.subjects = subjects;
    }

    if (experience !== undefined) {
      updates.experience = experience;
    }

    if (teachingMode !== undefined) {
      updates.teachingMode = teachingMode;
    }

    if (bio !== undefined) {
      updates.bio = bio;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields provided for update",
      });
    }

    const profile = await EducatorProfile.findOneAndUpdate(
      { user: userId },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Educator profile not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Educator profile updated successfully",
      profile,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createEducatorProfile,
  getEducatorProfile,
  updateEducatorProfile,
};
