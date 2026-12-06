// src/models/Umpire.js
import mongoose from "mongoose";

const UmpireSchema = new mongoose.Schema(
  {
    umpireName: {
      type: String,
      required: true,
      unique: true, // Ensure umpire names are unique
      minlength: 3,
    },
    umpireContact: {
      // Could be email, phone number, or an object with multiple contact methods
      type: String,
      required: false, // Making contact optional for flexibility
    },
    umpireExpertise: {
      // E.g., "Cricket", "Football", "Multi-sport"
      type: String,
      required: false,
    },
    // Add any other relevant fields for an umpire
  },
  { timestamps: true } // Adds createdAt and updatedAt fields
);

const Umpire = mongoose.model("Umpire", UmpireSchema);
export default Umpire;