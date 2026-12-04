const jwt = require("jsonwebtoken");
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Access denied. No token provided!",
    });
  }
  const token = authHeader.split(" ")[1];
  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      message: "Server configuration error.",
    });
  }
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token!",
    });
  }
  req.user = decoded;
  next();
};

module.exports = protect;
