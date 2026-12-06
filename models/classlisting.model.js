const mongoose = require("mongoose");
const batchSchema = new mongoose.Schema({
  location: {
    type: String,
    required: true,
    trim: true,
  },
  days: {
    type: [String],
    required: true,
    validate: {
      validator: function (days) {
        return days.length > 0;
      },
      message: "At least one day must be selected",
    },
  },
  startTime: {
    type: String,
    required: true,
  },

  endTime: {
    type: String,
    required: true,
  },
  fee: {
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    type: {
      type: String,
      enum: ["monthly", "per-class", "course"],
      required: true,
    },
  },
  capacity: {
    type: Number,
    required: true,
    min: 1,
  },
});

const classListingSchema = new mongoose.Schema(
  {
    educator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EducatorProfile",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },

    academicLevel: {
      type: String,
      required: true,
      trim: true,
    },
    batches: {
      type: [batchSchema],
      required: true,
      validate: {
        validator: function (batches) {
          return batches.length > 0;
        },
        message: "At least one batch must be created",
      },
    },
    status: {
      type: String,
      enum: ["active", "inactive", "completed"],
      default: "active",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("ClassListing", classListingSchema);
