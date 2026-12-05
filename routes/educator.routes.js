const express = require("express");
const router = express.Router();

const protect = require("../middleware/auth.middleware");
const authorize = require("../middleware/authorize.middleware");

const {
  createEducatorProfile,
  getEducatorProfile,
  updateEducatorProfile,
} = require("../controllers/educator.controller");

// Create educator profile
router.post(
  "/profile",
  protect,
  authorize(["educator"]),
  createEducatorProfile,
);

// Get educator profile
router.get("/profile", protect, authorize(["educator"]), getEducatorProfile);

// Update educator profile
router.patch(
  "/profile",
  protect,
  authorize(["educator"]),
  updateEducatorProfile,
);

module.exports = router;
