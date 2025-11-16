const Donor = require("../models/Donor");

// Get all donors
const getAllDonors = async (req, res) => {
  try {
    const { bloodGroup, city, state, isAvailable } = req.query;

    let query = {};

    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (city) query["location.city"] = new RegExp(city, "i");
    if (state) query["location.state"] = new RegExp(state, "i");
    if (isAvailable !== undefined) query.isAvailable = isAvailable === "true";

    const donors = await Donor.find(query).select("-password");

    res.status(200).json({
      success: true,
      count: donors.length,
      data: donors,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch donors",
      error: error.message,
    });
  }
};

// Get donor by ID
const getDonorById = async (req, res) => {
  try {
    const donor = await Donor.findById(req.params.id).select("-password");

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: "Donor not found",
      });
    }

    res.status(200).json({
      success: true,
      data: donor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch donor",
      error: error.message,
    });
  }
};

// Update donor profile
const updateDonor = async (req, res) => {
  try {
    const donor = await Donor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: "Donor not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Donor profile updated successfully",
      data: donor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update donor",
      error: error.message,
    });
  }
};

// Delete donor
const deleteDonor = async (req, res) => {
  try {
    const donor = await Donor.findByIdAndDelete(req.params.id);

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: "Donor not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Donor deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete donor",
      error: error.message,
    });
  }
};

// Search donors by blood group and location
const searchDonors = async (req, res) => {
  try {
    const { bloodGroup, city, state, pincode } = req.query;

    if (!bloodGroup) {
      return res.status(400).json({
        success: false,
        message: "Blood group is required",
      });
    }

    let query = {
      bloodGroup: bloodGroup,
      isAvailable: true,
    };

    if (city) query["location.city"] = new RegExp(city, "i");
    if (state) query["location.state"] = new RegExp(state, "i");
    if (pincode) query["location.pincode"] = pincode;

    const donors = await Donor.find(query).select(
      "name phone bloodGroup location"
    );

    res.status(200).json({
      success: true,
      count: donors.length,
      data: donors,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to search donors",
      error: error.message,
    });
  }
};

module.exports = {
  getAllDonors,
  getDonorById,
  updateDonor,
  deleteDonor,
  searchDonors,
};
