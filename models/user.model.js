const mongoose = require("mongoose");
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true, //A user cannot be registered without a name.
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["educator", "student"],
      default: "student",
    },
    phone: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

//We don't need to create createdAt and updatedAt manually! Mongoose can generate them automatically
module.exports = mongoose.model("User", userSchema);
