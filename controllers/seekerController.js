const Seeker = require("../models/Seeker");

// Get all seekers
const getAllSeekers = async (req, res) => {
  try {
    const seekers = await Seeker.find().select("-password");

    res.status(200).json({
      success: true,
      count: seekers.length,
      data: seekers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch seekers",
      error: error.message,
    });
  }
};

// Get seeker by ID
const getSeekerById = async (req, res) => {
  try {
    const seeker = await Seeker.findById(req.params.id).select("-password");

    if (!seeker) {
      return res.status(404).json({
        success: false,
        message: "Seeker not found",
      });
    }

    res.status(200).json({
      success: true,
      data: seeker,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch seeker",
      error: error.message,
    });
  }
};

// Update seeker profile
const updateSeeker = async (req, res) => {
  try {
    const seeker = await Seeker.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!seeker) {
      return res.status(404).json({
        success: false,
        message: "Seeker not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Seeker profile updated successfully",
      data: seeker,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update seeker",
      error: error.message,
    });
  }
};

// Delete seeker
const deleteSeeker = async (req, res) => {
  try {
    const seeker = await Seeker.findByIdAndDelete(req.params.id);

    if (!seeker) {
      return res.status(404).json({
        success: false,
        message: "Seeker not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Seeker deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete seeker",
      error: error.message,
    });
  }
};

module.exports = {
  getAllSeekers,
  getSeekerById,
  updateSeeker,
  deleteSeeker,
};
