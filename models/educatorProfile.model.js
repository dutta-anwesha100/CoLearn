const mongoose = require("mongoose");

const educatorProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    qualifications: {
      type: [String],
      default: [],
    },
    subjects: {
      type: [String],
      default: [],
    },
    experience: {
      type: Number,
      min: 0,
      default: 0,
    },
    teachingMode: {
      type: String,
      enum: ["online", "offline", "both"],
      default: "both",
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("EducatorProfile", educatorProfileSchema);
