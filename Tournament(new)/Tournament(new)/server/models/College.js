// src/models/College.js
import mongoose from "mongoose";

const collegeSchema = new mongoose.Schema(
  {
    collegeName: {
      type: String,
      required: true,
    },
    collegeEmail: {
      type: String,
      required: true,
      unique: true, // Ensure email is unique
    },
    collegePassword: {
      type: String,
      required: true,
    },
    isApproved: { // New field to track admin approval status
      type: Boolean,
      default: false, // Colleges are not approved by default
    },
    // Add other relevant college details here if needed
    // address: { type: String },
    // city: { type: String },
    // state: { type: String },
    // phone: { type: String },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt timestamps
  }
);

export default mongoose.model("College", collegeSchema);