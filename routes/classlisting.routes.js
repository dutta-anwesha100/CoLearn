const express = require("express");
const router = express.Router();
const {
  createClassListing,
  getMyClassListings,
  getClassListingById,
} = require("../controllers/classlisting.controller");

const protect = require("../middleware/auth.middleware");
const authorize = require("../middleware/authorize.middleware");

router.post("/", protect, authorize(["educator"]), createClassListing);

router.get("/my", protect, authorize(["educator"]), getMyClassListings);

router.get("/:id", getClassListingById);

module.exports = router;
