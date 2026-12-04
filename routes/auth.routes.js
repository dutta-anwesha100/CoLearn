const express = require("express");
const protect = require("../middleware/auth.middleware");
const authorize = require("../middleware/authorize.middleware");
const router = express.Router();
const { registerUser, loginUser } = require("../controllers/auth.controller");
router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/profile", protect, (req, res) => {
  return res.status(200).json({
    message: "Access granted!",
    user: req.user,
  });
});
// router.get("/educator-only", protect, authorize("educator"), (req, res) => {
//   return res.status(200).json({
//     message: "Welcome, Educator! You have permission.",
//   });
// });
// router.get(
//   "/all-users",
//   protect,
//   authorize(["student", "educator"]),
//   (req, res) => {
//     return res.status(200).json({
//       message: "Welcome! You are authorized.",
//       role: req.user.role,
//     });
//   },
// );

module.exports = router;

//401 Unauthorized: The request lacks valid authentication credentials.
//403 Forbidden: The user is authenticated but doesn't have permission.
