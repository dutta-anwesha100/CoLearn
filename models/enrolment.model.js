const mongoose = require("mongoose");

const enrolmentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    educator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EducatorProfile",
      required: true,
    },
    classListing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ClassListing",
      required: true,
    },
    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "cancelled"],
      default: "active",
    },
    enrolledAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

enrolmentSchema.index({ application: 1 }, { unique: true });

module.exports = mongoose.model("Enrolment", enrolmentSchema);
