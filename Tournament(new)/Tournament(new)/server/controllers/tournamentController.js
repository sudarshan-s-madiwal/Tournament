// src/controllers/TournamentController.js
import Tournament from "../models/Tournament.js";
import Team from "../models/Team.js";
import Umpire from "../models/Umpire.js"; // <<< Import Umpire model

// Need mongoose for ObjectId validation in find/update/delete
import mongoose from "mongoose";

// ... (existing imports)

// NOTE: Admin actions on tournaments SHOULD be protected by Admin authentication/authorization middleware.

// --- Admin Actions (Tournament CRUD) ---

/** CREATE TOURNAMENT (Admin Only - requires auth middleware) */
export const createTournament = async (req, res) => {
  try {
    // Include 'umpires', 'teamSize', 'ageLimit', 'weightLimit' in the destructuring
    const { tournamentName, date, location, description, umpires, teamSize, ageLimit, weightLimit } = req.body; // <<< Include new fields

    // Basic validation (add check for umpires format if needed, but Mongoose schema helps)
    if (!tournamentName || !date || !location || !teamSize || !ageLimit || !weightLimit) {
        return res.status(400).json({ message: "Missing required fields: tournamentName, date, location, teamSize, ageLimit, and weightLimit are needed." });
    }

    // Check if a tournament with the same name already exists (case-insensitive)
     if (await Tournament.findOne({ tournamentName: tournamentName.toLowerCase() })) {
        return res.status(400).json({ message: "Tournament with this name already exists" });
     }

    let parsedUmpires = [];
    if (umpires) {
        if (typeof umpires === 'string') {
            try { parsedUmpires = JSON.parse(umpires); } catch (e) { parsedUmpires = []; }
        } else if (Array.isArray(umpires)) {
            parsedUmpires = umpires;
        }
    }

    const newTournament = new Tournament({
      tournamentName: tournamentName.toLowerCase(), // Store name in lowercase
      date,
      location,
      description,
      umpires: parsedUmpires, // <<< Assign umpires array (default to empty if not provided)
      teamSize: Number(teamSize),
      ageLimit: Number(ageLimit),
      weightLimit: Number(weightLimit),
      logo: req.file ? `/uploads/${req.file.filename}` : undefined,
    });

    await newTournament.save();

    // Optionally populate umpires in the response if needed immediately after creation
    // const createdTournament = await Tournament.findById(newTournament._id).populate('umpires', 'umpireName');

    res.status(201).json({ message: "Tournament created successfully", tournament: newTournament }); // Or createdTournament if populating

  } catch (error) {
    console.error("Tournament creation error:", error);
     if (error.code === 11000) { // Mongoose duplicate key error (for unique name)
        return res.status(400).json({ message: "Tournament with this name already exists" });
     }
     // Handle Mongoose validation errors (e.g., if umpires array contains invalid IDs)
     if (error.name === 'ValidationError') {
        // Check specifically if the validation error is related to umpires array
        if (error.errors && error.errors.umpires) {
             // The error message might already be helpful, e.g., "Cast to ObjectId failed..."
             return res.status(400).json({ message: "Invalid Umpire ID format provided in umpires list." });
        }
        // Generic validation error message
        return res.status(400).json({ message: error.message });
     }
    res.status(500).json({ message: error.message || "Server error during tournament creation" });
  }
};

/** GET ALL TOURNAMENTS (Admin Only - requires auth middleware) */
export const findAllTournaments = async (req, res) => {
  try {
    // Find all tournaments, populate umpires to include their details in the list view
    const tournaments = await Tournament.find().populate('umpires', 'umpireName'); // <<< Populate umpires

    // Use Promise.all to efficiently get team count for each tournament
    const tournamentsWithDetails = await Promise.all(tournaments.map(async (t) => {
        const teamCount = await Team.countDocuments({ tournament: t._id });
        // Return a plain object including umpires array and teamCount
        return {
            ...t.toObject(), // Convert Mongoose document to plain JS object
            umpires: t.umpires ? t.umpires.map(u => u.toObject()) : [], // Ensure umpires are plain objects too
            teamCount
        };
    }));

    res.status(200).json(tournamentsWithDetails);
  } catch (error) {
    console.error("Error finding all tournaments:", error);
    res.status(500).json({ message: "Server error while fetching all tournaments" });
  }
};

/** GET TOURNAMENT BY ID (Admin Only - requires auth middleware) */
export const findTournamentById = async (req, res) => {
    try {
        const { tournamentId } = req.params;

        // Basic validation for ObjectId format
         if (!mongoose.Types.ObjectId.isValid(tournamentId)) {
            return res.status(400).json({ message: "Invalid Tournament ID format" });
         }


        // Find the tournament by ID and populate umpires AND teams registered for it
        const tournament = await Tournament.findById(tournamentId)
                                        .populate('umpires', 'umpireName umpireContact umpireExpertise'); // <<< Populate umpires with details

        if (!tournament) {
            return res.status(404).json({ message: "Tournament not found" });
        }

        // Fetch teams registered for this specific tournament (assuming teams are NOT a ref in Tournament model)
        const teams = await Team.find({ tournament: tournament._id }).populate('college', 'collegeName collegeEmail');


        // Combine tournament details with populated umpires and fetched teams
        const tournamentDetails = {
             ...tournament.toObject(),
             umpires: tournament.umpires ? tournament.umpires.map(u => u.toObject()) : [], // Ensure umpires are plain objects
             teams: teams.map(team => ({ // Map team objects to plain objects and include college details
                 ...team.toObject(),
                 college: team.college ? { // Ensure college exists
                    _id: team.college._id,
                    collegeName: team.college.collegeName,
                    collegeEmail: team.college.collegeEmail
                 } : null
             }))
        };


        res.status(200).json(tournamentDetails);

    } catch (error) {
        console.error("Error finding tournament by ID:", error);
         // Catch CastError specifically for ObjectId casting
         if (error.name === 'CastError' && error.kind === 'ObjectId') {
             return res.status(400).json({ message: "Invalid Tournament ID format" });
         }
        res.status(500).json({ message: "Server error while fetching tournament" });
    }
};


/** UPDATE TOURNAMENT (Admin Only - requires auth middleware) */
export const updateTournament = async (req, res) => {
  try {
    const { tournamentId } = req.params;
    // Destructure updateData to include umpires
    // Only include fields that are allowed to be updated
    const { tournamentName, date, location, description, umpires, teamSize, ageLimit, weightLimit } = req.body;

    let parsedUmpires = undefined;
    if (umpires !== undefined) {
        if (typeof umpires === 'string') {
            try { parsedUmpires = JSON.parse(umpires); } catch (e) { parsedUmpires = []; }
        } else if (Array.isArray(umpires)) {
            parsedUmpires = umpires;
        } else {
            parsedUmpires = [];
        }
    }

    const updateData = { tournamentName, date, location, description };
    if (teamSize !== undefined) updateData.teamSize = Number(teamSize);
    if (ageLimit !== undefined) updateData.ageLimit = Number(ageLimit);
    if (weightLimit !== undefined) updateData.weightLimit = Number(weightLimit);

    if (parsedUmpires !== undefined) {
        updateData.umpires = parsedUmpires;
    }
    
    if (req.file) {
        updateData.logo = `/uploads/${req.file.filename}`;
    }

     // Basic validation for ObjectId format
     if (!mongoose.Types.ObjectId.isValid(tournamentId)) {
        return res.status(400).json({ message: "Invalid Tournament ID format" });
     }


    // Basic validation for name update (only if name is being updated)
    if (updateData.tournamentName) {
         // If updating name, check for duplicates excluding the current tournament
         const existingTournament = await Tournament.findOne({ tournamentName: updateData.tournamentName.toLowerCase(), _id: { $ne: tournamentId } });
         if (existingTournament) {
             return res.status(400).json({ message: "Tournament with this name already exists" });
         }
         updateData.tournamentName = updateData.tournamentName.toLowerCase(); // Store updated name in lowercase
    }

     // Basic validation for umpires array format if provided
     if (updateData.umpires !== undefined && !Array.isArray(updateData.umpires)) {
         return res.status(400).json({ message: "Umpires data must be an array of IDs." });
     }
     // Mongoose schema validation will check if IDs *within* the array are valid ObjectIds


    // Find the tournament by ID and update it
    const updatedTournament = await Tournament.findByIdAndUpdate(
      tournamentId,
      { $set: updateData }, // Use $set to update only provided fields
      { new: true, runValidators: true } // Return the updated document and run schema validators
    );

    if (!updatedTournament) {
      return res.status(404).json({ message: "Tournament not found" });
    }

    // Optionally populate umpires in the response if needed immediately after update
    // const updatedTournamentWithUmpires = await Tournament.findById(updatedTournament._id).populate('umpires', 'umpireName');


    res.status(200).json({ message: "Tournament updated successfully", tournament: updatedTournament }); // Or updatedTournamentWithUmpires

  } catch (error) {
    console.error("Error updating tournament:", error);
      // Catch CastError specifically for ObjectId casting (for tournamentId or IDs in umpires array)
     if (error.name === 'CastError' && error.kind === 'ObjectId') {
         return res.status(400).json({ message: "Invalid ID format provided (Tournament ID or Umpire ID)." });
     }
     // Handle Mongoose validation errors (e.g., umpire IDs in array are invalid)
     if (error.name === 'ValidationError') {
        // Check specifically if the validation error is related to umpires array
        if (error.errors && error.errors.umpires) {
              // Mongoose validation error on umpires array means an invalid ObjectId was provided within the array
             return res.status(400).json({ message: "One or more provided Umpire IDs are invalid." });
        }
        // Generic validation error message
        return res.status(400).json({ message: error.message });
     }
    res.status(500).json({ message: error.message || "Server error during tournament update" });
  }
};

/** DELETE TOURNAMENT (Admin Only - requires auth middleware) */
// ... (deleteTournament remains the same)


// --- College Actions (Fetching Available Tournaments) ---

/** GET AVAILABLE TOURNAMENTS (For Colleges to Register) */
export const findAvailableTournaments = async (req, res) => {
    try {
        const now = new Date();

        // Find available tournaments, populate umpires to include their details, and count teams.
        const availableTournaments = await Tournament.find({
            date: { $gte: now } // Check if the date is today or in the future
            // Add check for registrationDeadline if you implement it:
            // registrationDeadline: { $gte: now }
        }).sort('date').populate('umpires', 'umpireName umpireExpertise'); // <<< Populate umpires


        // Use Promise.all to efficiently get team count for each tournament
        const tournamentsWithDetails = await Promise.all(availableTournaments.map(async (t) => {
            const teamCount = await Team.countDocuments({ tournament: t._id });
             // Return a plain object including umpires array and teamCount
            return {
                ...t.toObject(), // Convert Mongoose document to plain JS object
                 umpires: t.umpires ? t.umpires.map(u => u.toObject()) : [], // Ensure umpires are plain objects too
                teamCount
            };
        }));


        res.status(200).json(tournamentsWithDetails);
    } catch (error) {
        console.error("Error finding available tournaments:", error);
        res.status(500).json({ message: "Server error while fetching available tournaments" });
    }
};

// ... (other exports like registerTeamForTournament, findAllTeams, findTeamsByTournament remain in TeamController)

/** DELETE TOURNAMENT (Admin Only - requires auth middleware) */
export const deleteTournament = async (req, res) => {
    try {
      const { tournamentId } = req.params;
  
       // Basic validation for ObjectId format
       if (!mongoose.Types.ObjectId.isValid(tournamentId)) {
          return res.status(400).json({ message: "Invalid Tournament ID format" });
       }
  
      // Find and delete the tournament by ID
      const deletedTournament = await Tournament.findByIdAndDelete(tournamentId);
  
      if (!deletedTournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
  
      // Optional: Also delete all teams registered for this tournament
      // This ensures data consistency - when a tournament is gone, its teams should also be gone.
      await Team.deleteMany({ tournament: tournamentId });
      console.log(`Deleted all teams for tournament ${tournamentId}`);
  
  
      res.status(200).json({ message: "Tournament deleted successfully", tournament: deletedTournament });
  
    } catch (error) {
      console.error("Error deleting tournament:", error);
       // Catch CastError specifically for ObjectId casting
       if (error.name === 'CastError' && error.kind === 'ObjectId') {
           return res.status(400).json({ message: "Invalid Tournament ID format" });
       }
      res.status(500).json({ message: error.message || "Server error during tournament deletion" });
    }
  };
  