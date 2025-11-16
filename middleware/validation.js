const { BLOOD_GROUPS } = require("../constants/bloodGroups");

const validateRegistration = (req, res, next) => {
  const { name, email, password, phone } = req.body;

  if (!name || !email || !password || !phone) {
    return res.status(400).json({
      success: false,
      message: "Please provide all required fields",
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 6 characters",
    });
  }

  next();
};

const validateBloodRequest = (req, res, next) => {
  const { bloodGroup, unitsNeeded, hospitalName, patientName } = req.body;

  if (!bloodGroup || !unitsNeeded || !hospitalName || !patientName) {
    return res.status(400).json({
      success: false,
      message: "Please provide all required fields",
    });
  }

  if (!BLOOD_GROUPS.includes(bloodGroup)) {
    return res.status(400).json({
      success: false,
      message: "Invalid blood group",
    });
  }

  if (unitsNeeded < 1) {
    return res.status(400).json({
      success: false,
      message: "Units needed must be at least 1",
    });
  }

  next();
};

module.exports = {
  validateRegistration,
  validateBloodRequest,
};
