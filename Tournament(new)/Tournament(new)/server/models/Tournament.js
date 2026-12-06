// src/models/Tournament.js
import mongoose from "mongoose";

const TournamentSchema = new mongoose.Schema(
  {
    tournamentName: {
      type: String,
      required: true,
      unique: true,
      minlength: 3,
    },
    date: {
      type: Date,
      required: true,
    },
    location: {
      type: String,
      required: true,
      minlength: 3,
    },
    description: {
      type: String,
      required: false,
      maxlength: 500,
    },
    // --- NEW FIELD: Array of Umpire ObjectIds ---
    umpires: [ // Use an array to store multiple umpire references
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Umpire", // Reference the Umpire model
            // You might make this required: true if a tournament MUST have umpires
        }
    ],
    logo: {
      type: String,
      required: false,
    },
    teamSize: {
      type: Number,
      required: true,
      default: 11
    },
    ageLimit: {
      type: Number,
      required: true,
      default: 25
    },
    weightLimit: {
      type: Number,
      required: true,
      default: 100
    },
    // ... other fields like registrationDeadline etc.
  },
  { timestamps: true }
);

const Tournament = mongoose.model("Tournament", TournamentSchema);
export default Tournament;