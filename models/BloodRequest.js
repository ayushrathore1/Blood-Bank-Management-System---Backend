const mongoose = require("mongoose");
const {
  BLOOD_GROUPS,
  URGENCY_LEVELS,
  REQUEST_STATUS,
} = require("../constants/bloodGroups");

const bloodRequestSchema = new mongoose.Schema(
  {
    seekerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Seeker",
      required: true,
    },
    seekerName: {
      type: String,
      required: true,
    },
    bloodGroup: {
      type: String,
      required: [true, "Blood group is required"],
      enum: BLOOD_GROUPS,
    },
    unitsNeeded: {
      type: Number,
      required: [true, "Units needed is required"],
      min: 1,
    },
    urgency: {
      type: String,
      enum: URGENCY_LEVELS,
      default: "routine",
    },
    location: {
      city: {
        type: String,
        required: true,
      },
      state: {
        type: String,
        required: true,
      },
      pincode: {
        type: String,
        required: true,
      },
    },
    status: {
      type: String,
      enum: REQUEST_STATUS,
      default: "pending",
    },
    contactNumber: {
      type: String,
      required: true,
    },
    hospitalName: {
      type: String,
      required: true,
    },
    patientName: {
      type: String,
      required: true,
    },
    additionalInfo: {
      type: String,
      maxlength: 500,
    },
    responses: [
      {
        responderId: {
          type: mongoose.Schema.Types.ObjectId,
          refPath: "responses.responderType",
        },
        responderType: {
          type: String,
          enum: ["Donor", "Hospital"],
        },
        responderName: String,
        contactNumber: String,
        respondedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("BloodRequest", bloodRequestSchema);
