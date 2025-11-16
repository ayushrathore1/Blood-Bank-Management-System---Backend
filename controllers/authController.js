const Donor = require("../models/Donor");
const Hospital = require("../models/Hospital");
const Seeker = require("../models/Seeker");
const { hashPassword, comparePassword } = require("../utils/hashPassword");
const { generateToken } = require("../utils/generateToken");

// Register user based on type
const register = async (req, res) => {
  try {
    const { userType, email, password } = req.body;

    // Hash password
    const hashedPassword = await hashPassword(password);

    let user;
    let Model;

    // Select model based on user type
    switch (userType) {
      case "donor":
        Model = Donor;
        break;
      case "hospital":
        Model = Hospital;
        break;
      case "seeker":
        Model = Seeker;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: "Invalid user type",
        });
    }

    // Check if user already exists
    const existingUser = await Model.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists with this email",
      });
    }

    // Create new user
    user = await Model.create({
      ...req.body,
      password: hashedPassword,
    });

    // Generate token
    const token = generateToken(user._id, userType);

    res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        userType: userType,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Registration failed",
      error: error.message,
    });
  }
};

// Login user
const login = async (req, res) => {
  try {
    const { email, password, userType } = req.body;

    if (!email || !password || !userType) {
      return res.status(400).json({
        success: false,
        message: "Please provide email, password, and user type",
      });
    }

    let Model;

    // Select model based on user type
    switch (userType) {
      case "donor":
        Model = Donor;
        break;
      case "hospital":
        Model = Hospital;
        break;
      case "seeker":
        Model = Seeker;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: "Invalid user type",
        });
    }

    // Find user and include password
    const user = await Model.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Check password
    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Generate token
    const token = generateToken(user._id, userType);

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        userType: userType,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Login failed",
      error: error.message,
    });
  }
};

module.exports = {
  register,
  login,
};
