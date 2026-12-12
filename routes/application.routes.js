const express = require("express");
const router = express.Router();

const {
  applyForClass,
  getEducatorApplications,
} = require("../controllers/application.controller");

const protect = require("../middleware/auth.middleware");
const authorize = require("../middleware/authorize.middleware");

router.post("/", protect, authorize(["student"]), applyForClass);
router.get(
  "/educator",
  protect,
  authorize(["educator"]),
  getEducatorApplications,
);

module.exports = router;
