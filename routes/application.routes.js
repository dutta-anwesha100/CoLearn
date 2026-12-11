const express = require("express");
const router = express.Router();

const { applyForClass } = require("../controllers/application.controller");

const protect = require("../middleware/auth.middleware");
const authorize = require("../middleware/authorize.middleware");

router.post("/", protect, authorize(["student"]), applyForClass);

module.exports = router;
