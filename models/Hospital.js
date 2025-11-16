const mongoose = require("mongoose");
const { BLOOD_GROUPS } = require("../constants/bloodGroups");

const inventorySchema = new mongoose.Schema({
  bloodGroup: {
    type: String,
    enum: BLOOD_GROUPS,
    required: true,
  },
  unitsAvailable: {
    type: Number,
    default: 0,
    min: 0,
  },
});

const hospitalSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Hospital name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter a valid email",
      ],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
      select: false,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      match: [/^[0-9]{10}$/, "Please enter a valid 10-digit phone number"],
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
      address: {
        type: String,
        required: true,
      },
    },
    inventory: [inventorySchema],
    registrationNumber: {
      type: String,
      required: true,
      unique: true,
    },
    operatingHours: {
      type: String,
      default: "24/7",
    },
    userType: {
      type: String,
      default: "hospital",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Hospital", hospitalSchema);
