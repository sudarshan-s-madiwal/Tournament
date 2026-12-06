// src/models/Admin.js
import mongoose from "mongoose";

const adminSchema = new mongoose.Schema(
  {
    adminName: {
      type: String,
      required: true,
    },
    adminEmail: {
      type: String,
      required: true,
      unique: true,
    },
    adminPassword: {
      type: String,
      required: true,
    },
    adminRole: {
      type: String,
      enum: ["ADMIN", "USER"], // Note: Original code has USER, but Admin controller only creates ADMIN. Consider if USER role is needed.
      default: "ADMIN",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Admin", adminSchema);