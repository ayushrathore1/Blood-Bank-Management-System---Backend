const Hospital = require("../models/Hospital");
const { BLOOD_GROUPS } = require("../constants/bloodGroups");

// Get all hospitals
const getAllHospitals = async (req, res) => {
  try {
    const { city, state, bloodGroup } = req.query;

    let query = {};

    if (city) query["location.city"] = new RegExp(city, "i");
    if (state) query["location.state"] = new RegExp(state, "i");

    const hospitals = await Hospital.find(query).select("-password");

    // Filter by blood group availability if specified
    let filteredHospitals = hospitals;
    if (bloodGroup) {
      filteredHospitals = hospitals.filter((hospital) => {
        const inventory = hospital.inventory.find(
          (inv) => inv.bloodGroup === bloodGroup && inv.unitsAvailable > 0
        );
        return inventory !== undefined;
      });
    }

    res.status(200).json({
      success: true,
      count: filteredHospitals.length,
      data: filteredHospitals,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch hospitals",
      error: error.message,
    });
  }
};

// Get hospital by ID
const getHospitalById = async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id).select("-password");

    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: "Hospital not found",
      });
    }

    res.status(200).json({
      success: true,
      data: hospital,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch hospital",
      error: error.message,
    });
  }
};

// Update hospital profile
const updateHospital = async (req, res) => {
  try {
    const hospital = await Hospital.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: "Hospital not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Hospital profile updated successfully",
      data: hospital,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update hospital",
      error: error.message,
    });
  }
};

// Update blood inventory
const updateInventory = async (req, res) => {
  try {
    const { bloodGroup, unitsAvailable } = req.body;

    if (!bloodGroup || unitsAvailable === undefined) {
      return res.status(400).json({
        success: false,
        message: "Blood group and units available are required",
      });
    }

    if (!BLOOD_GROUPS.includes(bloodGroup)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blood group",
      });
    }

    const hospital = await Hospital.findById(req.params.id);

    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: "Hospital not found",
      });
    }

    // Check if blood group exists in inventory
    const inventoryIndex = hospital.inventory.findIndex(
      (inv) => inv.bloodGroup === bloodGroup
    );

    if (inventoryIndex !== -1) {
      // Update existing inventory
      hospital.inventory[inventoryIndex].unitsAvailable = unitsAvailable;
    } else {
      // Add new inventory item
      hospital.inventory.push({ bloodGroup, unitsAvailable });
    }

    await hospital.save();

    res.status(200).json({
      success: true,
      message: "Inventory updated successfully",
      data: hospital.inventory,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update inventory",
      error: error.message,
    });
  }
};

// Initialize inventory with all blood groups
const initializeInventory = async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id);

    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: "Hospital not found",
      });
    }

    // Initialize inventory with all blood groups at 0 units
    hospital.inventory = BLOOD_GROUPS.map((bloodGroup) => ({
      bloodGroup,
      unitsAvailable: 0,
    }));

    await hospital.save();

    res.status(200).json({
      success: true,
      message: "Inventory initialized successfully",
      data: hospital.inventory,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to initialize inventory",
      error: error.message,
    });
  }
};

// Delete hospital
const deleteHospital = async (req, res) => {
  try {
    const hospital = await Hospital.findByIdAndDelete(req.params.id);

    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: "Hospital not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Hospital deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete hospital",
      error: error.message,
    });
  }
};

module.exports = {
  getAllHospitals,
  getHospitalById,
  updateHospital,
  updateInventory,
  initializeInventory,
  deleteHospital,
};
