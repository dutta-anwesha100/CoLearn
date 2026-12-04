const User = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;
    if (typeof name !== "string") {
      return res.status(400).json({
        message: "Name must be a string!",
      });
    }
    const normalizedName = name.trim();
    if (!normalizedName || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required!",
      });
    }
    if (typeof password !== "string" || password.trim().length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters long!",
      });
    }
    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "Please provide a valid email address!",
      });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const trimmedEmail = email.trim();
    if (!emailRegex.test(trimmedEmail)) {
      return res.status(400).json({
        message: "Please provide a valid email address!",
      });
    }
    if (role && !["educator", "student"].includes(role)) {
      return res.status(400).json({
        message: "Role must be either educator or student!",
      });
    }
    const normalizedEmail = trimmedEmail.trim().toLowerCase();
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });
    if (existingUser) {
      return res.status(409).json({
        message: "Account already exists",
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
      role,
      phone,
    });
    await newUser.save();
    return res.status(201).json({
      message: "User registered successfully!",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        phone: newUser.phone,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required!",
      });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({
      email: normalizedEmail,
    }).select("+password");
    if (!existingUser) {
      return res.status(401).json({
        message: "Invalid email or password!",
      });
    }
    const isMatch = await bcrypt.compare(password, existingUser.password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password!",
      });
    }
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "Server configuration error.",
      });
    }
    const token = jwt.sign(
      {
        userId: existingUser._id,
        role: existingUser.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      },
    );
    return res.status(200).json({
      message: "Login successful!",
      token: token,
      user: {
        id: existingUser._id,
        name: existingUser.name,
        email: existingUser.email,
        role: existingUser.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Internal server error.",
    });
  }
};
module.exports = { registerUser, loginUser };
