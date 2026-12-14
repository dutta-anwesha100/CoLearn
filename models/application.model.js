const mongoose = require("mongoose");
const applicationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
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
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "withdrawn"],
      default: "pending",
    },
    message: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  },
);

applicationSchema.index(
  { student: 1, classListing: 1, batchId: 1 },
  { unique: true },
);

module.exports = mongoose.model("Application", applicationSchema);
