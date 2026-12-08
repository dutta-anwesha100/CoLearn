const express = require("express");
const router = express.Router();
const {
  createClassListing,
  getMyClassListings,
  getClassListingById,
  updateClassListing,
  deleteClassListing,
  getActiveClassListings,
} = require("../controllers/classlisting.controller");

const protect = require("../middleware/auth.middleware");
const authorize = require("../middleware/authorize.middleware");

router.post("/", protect, authorize(["educator"]), createClassListing);

router.get("/my", protect, authorize(["educator"]), getMyClassListings);

router.get("/", getActiveClassListings);

router.get("/:id", getClassListingById);

router.patch("/:id", protect, authorize(["educator"]), updateClassListing);

router.delete("/:id", protect, authorize(["educator"]), deleteClassListing);

module.exports = router;
