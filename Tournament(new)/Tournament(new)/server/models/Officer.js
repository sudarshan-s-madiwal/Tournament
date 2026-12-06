import mongoose from "mongoose";

const agricultureOfficerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    designation: {
      type: String,
      required: [true, "Designation is required"],
      trim: true,
      maxlength: [100, "Designation cannot exceed 100 characters"],
    },
    department: {
      type: String,
      trim: true,
      maxlength: [100, "Department cannot exceed 100 characters"],
    },
    contactNumber: {
      type: String,
      trim: true,
      maxlength: [20, "Contact number cannot exceed 20 characters"],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/.+\@.+\..+/, "Please fill a valid email address"],
    },
    image: {
      url: { type: String, required: true },
      caption: { type: String, trim: true },
    },
  },
  {
    timestamps: true,
  }
);

const AgricultureOfficer = mongoose.model(
  "AgricultureOfficer",
  agricultureOfficerSchema
);

export default AgricultureOfficer;