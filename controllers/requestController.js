const BloodRequest = require("../models/BloodRequest");
const Seeker = require("../models/Seeker");
const Donor = require("../models/Donor");
const Hospital = require("../models/Hospital");
const {
  notifyDonors,
  notifyHospitals,
  notifySeeker,
} = require("../utils/notificationHelper");

// Create blood request
const createRequest = async (req, res) => {
  try {
    const seekerId = req.user.id;

    // Get seeker details
    const seeker = await Seeker.findById(seekerId);

    if (!seeker) {
      return res.status(404).json({
        success: false,
        message: "Seeker not found",
      });
    }

    const requestData = {
      ...req.body,
      seekerId: seekerId,
      seekerName: seeker.name,
      contactNumber: req.body.contactNumber || seeker.phone,
      location: req.body.location || seeker.location,
    };

    const bloodRequest = await BloodRequest.create(requestData);

    // Notify matching donors and hospitals
    await notifyDonors(bloodRequest.bloodGroup, bloodRequest.location);
    await notifyHospitals(bloodRequest.bloodGroup, bloodRequest.location);

    res.status(201).json({
      success: true,
      message: "Blood request created successfully",
      data: bloodRequest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create blood request",
      error: error.message,
    });
  }
};

// Get all blood requests
const getAllRequests = async (req, res) => {
  try {
    const { bloodGroup, city, status, urgency } = req.query;

    let query = {};

    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (city) query["location.city"] = new RegExp(city, "i");
    if (status) query.status = status;
    if (urgency) query.urgency = urgency;

    const requests = await BloodRequest.find(query)
      .populate("seekerId", "name phone email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch requests",
      error: error.message,
    });
  }
};

// Get request by ID
const getRequestById = async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.id).populate(
      "seekerId",
      "name phone email"
    );

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch request",
      error: error.message,
    });
  }
};

// Get requests by seeker
const getRequestsBySeeker = async (req, res) => {
  try {
    const seekerId = req.user.id;

    const requests = await BloodRequest.find({ seekerId }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch requests",
      error: error.message,
    });
  }
};

// Update request status
const updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["pending", "fulfilled", "cancelled"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    const request = await BloodRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    // Notify seeker
    await notifySeeker(
      request.seekerId,
      `Your request status has been updated to ${status}`
    );

    res.status(200).json({
      success: true,
      message: "Request status updated successfully",
      data: request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update request status",
      error: error.message,
    });
  }
};

// Respond to request (Donor or Hospital)
const respondToRequest = async (req, res) => {
  try {
    const requestId = req.params.id;
    const responderId = req.user.id;
    const responderType = req.user.userType;

    const request = await BloodRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    if (request.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This request is no longer active",
      });
    }

    let responder;
    let responderName;
    let contactNumber;

    if (responderType === "donor") {
      responder = await Donor.findById(responderId);
      if (!responder || !responder.isAvailable) {
        return res.status(400).json({
          success: false,
          message: "Donor not available",
        });
      }
      responderName = responder.name;
      contactNumber = responder.phone;
    } else if (responderType === "hospital") {
      responder = await Hospital.findById(responderId);
      if (!responder) {
        return res.status(404).json({
          success: false,
          message: "Hospital not found",
        });
      }
      // Check if hospital has the required blood group in inventory
      const inventory = responder.inventory.find(
        (inv) =>
          inv.bloodGroup === request.bloodGroup &&
          inv.unitsAvailable >= request.unitsNeeded
      );
      if (!inventory) {
        return res.status(400).json({
          success: false,
          message: "Insufficient blood units available",
        });
      }
      responderName = responder.name;
      contactNumber = responder.phone;
    } else {
      return res.status(403).json({
        success: false,
        message: "Only donors and hospitals can respond to requests",
      });
    }

    // Check if already responded
    const alreadyResponded = request.responses.some(
      (response) => response.responderId.toString() === responderId
    );

    if (alreadyResponded) {
      return res.status(400).json({
        success: false,
        message: "You have already responded to this request",
      });
    }

    // Add response
    request.responses.push({
      responderId,
      responderType: responderType === "donor" ? "Donor" : "Hospital",
      responderName,
      contactNumber,
    });

    await request.save();

    // Notify seeker
    await notifySeeker(
      request.seekerId,
      `${responderName} has responded to your blood request`
    );

    res.status(200).json({
      success: true,
      message: "Response submitted successfully",
      data: request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to respond to request",
      error: error.message,
    });
  }
};

// Delete request
const deleteRequest = async (req, res) => {
  try {
    const request = await BloodRequest.findByIdAndDelete(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Request deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete request",
      error: error.message,
    });
  }
};

module.exports = {
  createRequest,
  getAllRequests,
  getRequestById,
  getRequestsBySeeker,
  updateRequestStatus,
  respondToRequest,
  deleteRequest,
};
