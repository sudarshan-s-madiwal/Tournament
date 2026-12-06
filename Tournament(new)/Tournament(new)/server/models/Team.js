// // src/models/Team.js
// import mongoose from "mongoose";

// const TeamSchema = new mongoose.Schema(
//   {
//     teamName: {
//       type: String,
//       required: true,
//       trim: true, // Added trim
//       minlength: [2, 'Team name must be at least 2 characters long'], // Added validation message
//     },
//     college: {
//       // Reference to the College model
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "College", // Assumes your College model is named 'College'
//       required: true,
//     },
//     tournament: {
//       // Reference to the Tournament model
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Tournament", // Assumes your Tournament model is named 'Tournament'
//       required: true,
//     },
//     players: {
//       // Array of player names or objects
//       type: [String], // Storing as array of strings for simplicity
//       required: true,
//       validate: {
//         validator: function(v) {
//           // Basic validation: ensure at least one non-empty player name after trimming
//           return v && v.filter(p => p && p.trim() !== '').length > 0;
//         },
//         message: 'A team must have at least one player name.', // Improved validation message
//       },
//     },
//     // --- ADDED FIELD: Team Image URL ---
//     imageUrl: {
//         type: String,
//         required: false, // Image is optional
//         trim: true, // Trim whitespace
//     },
//     // ---------------------------------
//     // Removed extra fields like sport, coachName, contactEmail as per your request
//   },
//   { timestamps: true } // Adds createdAt and updatedAt timestamps
// );

// // Add a compound unique index to prevent a college from registering
// // the *same team name* for the *same tournament* multiple times.
// TeamSchema.index({ college: 1, tournament: 1, teamName: 1 }, { unique: true });


// const Team = mongoose.model("Team", TeamSchema);
// export default Team;


// src/models/Team.js
import mongoose from "mongoose";

const PlayerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Player name is required'],
    trim: true,
  },
  age: {
    type: Number,
    required: [true, 'Age is required'],
    min: [5, 'Age must be at least 5'],
    max: [100, 'Age must be realistic'],
  },
  aadharNumber: {
    type: String,
    required: [true, 'Aadhaar number is required'],
    trim: true,
    match: [/^\d{12}$/, 'Please provide a valid 12-digit Aadhaar number'],
    // Note: Use unique: true here ONLY if you want to prevent a player 
    // from appearing in any team twice across the entire DB.
  },
  weight: {
    type: Number,
    required: [true, 'Weight is required'],
  },
  height: {
    type: Number,
    required: [true, 'Height is required (e.g. in cm)'],
  },
  aadharFront: {
    type: String,
    required: [true, 'Aadhaar front image is required'],
  },
  aadharBack: {
    type: String,
    required: [true, 'Aadhaar back image is required'],
  },
  approvalStatus: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending',
  }
});

const TeamSchema = new mongoose.Schema(
  {
    teamName: {
      type: String,
      required: true,
      trim: true,
      minlength: [2, 'Team name must be at least 2 characters long'],
    },
    college: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
      required: true,
    },
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tournament",
      required: true,
    },
    players: {
      // Changed from [String] to [PlayerSchema]
      type: [PlayerSchema],
      validate: {
        validator: function(v) {
          return v && v.length > 0;
        },
        message: 'A team must have at least one player.',
      },
    },
    imageUrl: {
        type: String,
        required: false,
        trim: true,
    },
  },
  { timestamps: true }
);

// Prevents a college from registering the same team name for the same tournament
TeamSchema.index({ college: 1, tournament: 1, teamName: 1 }, { unique: true });

const Team = mongoose.model("Team", TeamSchema);
export default Team;