// import Team from "../models/Team.js";
// import College from "../models/College.js";
// import Tournament from "../models/Tournament.js";
// import fs from 'fs';
// import path from 'path';

// export const registerTeamForTournament = async (req, res) => {
//     const { teamName, players, collegeId, tournamentId, sport, coachName, contactEmail } = req.body;
//     const teamImageFile = req.file;

//     try {
//         if (!teamName || !players || !Array.isArray(players) || players.length === 0 || !collegeId || !tournamentId) {
//             if (teamImageFile) {
//                 fs.unlink(teamImageFile.path, (err) => {
//                     if (err) console.error("Error cleaning up uploaded file after missing fields error:", err);
//                 });
//             }
//             return res.status(400).json({ message: "Missing required fields: teamName, players (array), collegeId, and tournamentId are needed." });
//         }

//         const college = await College.findById(collegeId);
//         if (!college) {
//              if (teamImageFile) { fs.unlink(teamImageFile.path, (err) => { if (err) console.error("Error cleaning up uploaded file:", err); }); }
//              console.warn(`Attempted team registration with non-existent college ID: ${collegeId}`);
//             return res.status(404).json({ message: "College not found." });
//         }
//         if (!college.isApproved) {
//              if (teamImageFile) { fs.unlink(teamImageFile.path, (err) => { if (err) console.error("Error cleaning up uploaded file:", err); }); }
//              console.warn(`Attempted team registration by unapproved college: ${collegeId}`);
//             return res.status(403).json({ message: "Your college account is not yet approved." });
//         }

//         const tournament = await Tournament.findById(tournamentId);
//         if (!tournament) {
//              if (teamImageFile) { fs.unlink(teamImageFile.path, (err) => { if (err) console.error("Error cleaning up uploaded file:", err); }); }
//              console.warn(`Attempted team registration for non-existent tournament ID: ${tournamentId}`);
//             return res.status(404).json({ message: "Tournament not found." });
//         }
//         const now = new Date();
//         if (tournament.registrationEndDate && new Date(tournament.registrationEndDate) < now) {
//              if (teamImageFile) { fs.unlink(teamImageFile.path, (err) => { if (err) console.error("Error cleaning up uploaded file:", err); }); }
//              console.warn(`Attempted team registration after deadline for tournament: ${tournamentId}`);
//             return res.status(400).json({ message: "Registration deadline has passed for this tournament." });
//         }

//         const existingTeam = await Team.findOne({ college: collegeId, tournament: tournamentId, teamName: { $regex: new RegExp(`^${teamName.trim()}$`, 'i') } });
//         if (existingTeam) {
//              if (teamImageFile) { fs.unlink(teamImageFile.path, (err) => { if (err) console.error("Error cleaning up uploaded file:", err); }); }
//              console.warn(`Attempted duplicate team registration: College ${collegeId}, Tournament ${tournamentId}, Team ${teamName}`);
//             return res.status(400).json({ message: `Your college has already registered a team with the name "${teamName}" for this tournament.` });
//         }

//         let imageUrl = '';
//         if (teamImageFile) {
//             imageUrl = `/uploads/${teamImageFile.filename}`;
//         }

//         const newTeam = new Team({
//             teamName: teamName.trim(),
//             college: collegeId,
//             tournament: tournamentId,
//             players: players.filter(p => typeof p === 'string' && p.trim() !== '').map(p => p.trim()),
//             sport: sport ? sport.trim() : '',
//             coachName: coachName ? coachName.trim() : '',
//             contactEmail: contactEmail ? contactEmail.trim() : '',
//             imageUrl: imageUrl
//         });

//         if (newTeam.players.length === 0) {
//              if (teamImageFile) { fs.unlink(teamImageFile.path, (err) => { if (err) console.error("Error cleaning up uploaded file:", err); }); }
//             return res.status(400).json({ message: "Players list cannot be empty or contain only empty strings after trimming." });
//         }

//         await newTeam.save();

//         const savedTeam = await Team.findById(newTeam._id)
//                                     .populate('college', 'collegeName')
//                                     .populate('tournament', 'tournamentName');

//         res.status(201).json({
//             message: "Team registered successfully for the tournament.",
//             team: savedTeam
//         });

//     } catch (error) {
//         console.error("Team registration error:", error);
//         if (teamImageFile) {
//             fs.unlink(teamImageFile.path, (err) => {
//                 if (err) console.error("Error cleaning up uploaded file after DB save error:", err);
//             });
//         }

//         if (error.code === 11000) {
//             let message = 'Duplicate entry.';
//             if (error.keyPattern && error.keyPattern.teamName && error.keyPattern.tournament && error.keyPattern.college) {
//                  message = `Your college has already registered a team with the name "${teamName}" for this tournament.`;
//             } else if (error.keyPattern && error.keyPattern.college && error.keyPattern.tournament) {
//                  message = `Your college has already registered a team for this tournament.`;
//             } else {
//                  message = `A duplicate entry was detected.`;
//             }
//             return res.status(400).json({ message });
//         }
//         if (error.name === 'ValidationError') {
//             return res.status(400).json({ message: error.message });
//         }
//         if (error.code === 'LIMIT_FILE_SIZE') {
//             return res.status(400).json({ message: 'File size too large.' });
//         }
//         if (error.code === 'LIMIT_UNEXPECTED_FILE') {
//             return res.status(400).json({ message: 'Unexpected file field.' });
//         }

//         res.status(500).json({ message: error.message || "Server error during team registration" });
//     }
// };

// export const findAllTeams = async (req, res) => {
//     try {
//         const teams = await Team.find()
//                                 .populate('college', 'collegeName collegeEmail')
//                                 .populate('tournament', 'tournamentName date');

//         res.status(200).json(teams);
//     } catch (error) {
//         console.error("Error finding all teams:", error);
//         res.status(500).json({ message: "Server error while fetching all teams" });
//     }
// };

// export const findTeamsByTournament = async (req, res) => {
//     try {
//         const { tournamentId } = req.params;

//         const teams = await Team.find({ tournament: tournamentId })
//                                 .populate('college', 'collegeName collegeEmail');

//         res.status(200).json(teams);
//     } catch (error) {
//         console.error("Error finding teams by tournament:", error);
//         if (error.kind === 'ObjectId') {
//             return res.status(400).json({ message: "Invalid Tournament ID format" });
//         }
//         res.status(500).json({ message: "Server error while fetching teams for tournament" });
//     }
// };

// export const findTeamsByCollege = async (req, res) => {
//     const { collegeId } = req.params;

//     try {
//         if (!collegeId) {
//             return res.status(400).json({ message: "College ID is required." });
//         }

//         const teams = await Team.find({ college: collegeId })
//                                 .populate('tournament', 'tournamentName date location');

//         res.status(200).json(teams);
//     } catch (error) {
//         console.error("Error finding teams by college:", error);
//         if (error.kind === 'ObjectId') {
//             return res.status(400).json({ message: "Invalid College ID format" });
//         }
//         res.status(500).json({ message: error.message || "Server error while fetching teams for college" });
//     }
// };

// export const findTeamsByTournamentPublic = async (req, res) => {
//     try {
//         const { tournamentId } = req.params;

//         const teams = await Team.find({ tournament: tournamentId })
//                                 .populate('college', 'collegeName');

//         res.status(200).json(teams);
//     } catch (error) {
//         console.error("Error finding teams by tournament (public):", error);
//         if (error.kind === 'ObjectId') {
//             return res.status(400).json({ message: "Invalid Tournament ID format" });
//         }
//         res.status(500).json({ message: "Server error while fetching teams for tournament" });
//     }
// };

// src/controllers/teamController.js
import Team from "../models/Team.js";
import College from "../models/College.js";
import Tournament from "../models/Tournament.js";
import fs from 'fs';

export const registerTeamForTournament = async (req, res) => {
    // players is expected to be a JSON string or array of objects: [{name, age, aadharNumber, weight, height}]
    let { teamName, players, collegeId, tournamentId } = req.body;
    
    // Check if players is a string (from FormData)
    if (typeof players === 'string') {
        try { players = JSON.parse(players); } catch(e) { players = []; }
    }
    
    const teamImageFile = req.files && req.files.find(f => f.fieldname === 'teamImage');

    try {
        // 1. Basic Field Validation
        if (!teamName || !players || !Array.isArray(players) || players.length === 0 || !collegeId || !tournamentId) {
            if (teamImageFile) fs.unlinkSync(teamImageFile.path);
            return res.status(400).json({ message: "Missing required fields: teamName, players (array of objects), collegeId, and tournamentId are needed." });
        }

        // 2. Verify College and Approval Status
        const college = await College.findById(collegeId);
        if (!college) {
            if (teamImageFile) fs.unlinkSync(teamImageFile.path);
            return res.status(404).json({ message: "College not found." });
        }
        if (!college.isApproved) {
            if (teamImageFile) fs.unlinkSync(teamImageFile.path);
            return res.status(403).json({ message: "Your college account is not yet approved." });
        }

        // 3. Verify Tournament and Deadline
        const tournament = await Tournament.findById(tournamentId);
        if (!tournament) {
            if (teamImageFile) fs.unlinkSync(teamImageFile.path);
            return res.status(404).json({ message: "Tournament not found." });
        }
        if (tournament.registrationEndDate && new Date(tournament.registrationEndDate) < new Date()) {
            if (teamImageFile) fs.unlinkSync(teamImageFile.path);
            return res.status(400).json({ message: "Registration deadline has passed for this tournament." });
        }

        // 4. Check for Duplicate Team Names (Case Insensitive)
        const existingTeam = await Team.findOne({ 
            college: collegeId, 
            tournament: tournamentId, 
            teamName: { $regex: new RegExp(`^${teamName.trim()}$`, 'i') } 
        });
        if (existingTeam) {
            if (teamImageFile) fs.unlinkSync(teamImageFile.path);
            return res.status(400).json({ message: `Your college has already registered a team with the name "${teamName}" for this tournament.` });
        }

        // --- NEW: Validate Team Constraints ---
        if (players.length !== tournament.teamSize) {
            if (teamImageFile) fs.unlinkSync(teamImageFile.path);
            return res.status(400).json({ message: `A team for this tournament must have exactly ${tournament.teamSize} players.` });
        }

        for (let i = 0; i < players.length; i++) {
            const p = players[i];
            if (Number(p.age) > tournament.ageLimit) {
                if (teamImageFile) fs.unlinkSync(teamImageFile.path);
                return res.status(400).json({ message: `Player ${p.name || i+1} exceeds the tournament's maximum age limit of ${tournament.ageLimit}.` });
            }
            if (Number(p.weight) > tournament.weightLimit) {
                if (teamImageFile) fs.unlinkSync(teamImageFile.path);
                return res.status(400).json({ message: `Player ${p.name || i+1} exceeds the tournament's maximum weight limit of ${tournament.weightLimit} kg.` });
            }
        }
        // ----------------------------------------

        // 5. Format Player Data
        // Mapping ensures only the allowed fields are saved to the DB
        const formattedPlayers = players.map((p, index) => {
            const aadharFrontFile = req.files && req.files.find(f => f.fieldname === `players_${index}_aadharFront`);
            const aadharBackFile = req.files && req.files.find(f => f.fieldname === `players_${index}_aadharBack`);

            return {
                name: p.name?.trim(),
                age: Number(p.age),
                aadharNumber: p.aadharNumber?.trim(),
                weight: Number(p.weight),
                height: Number(p.height),
                aadharFront: aadharFrontFile ? `/uploads/${aadharFrontFile.filename}` : '',
                aadharBack: aadharBackFile ? `/uploads/${aadharBackFile.filename}` : '',
                approvalStatus: 'Pending'
            };
        });

        // 6. Create and Save Team
        const newTeam = new Team({
            teamName: teamName.trim(),
            college: collegeId,
            tournament: tournamentId,
            players: formattedPlayers,
            imageUrl: teamImageFile ? `/uploads/${teamImageFile.filename}` : ''
        });

        await newTeam.save();

        const savedTeam = await Team.findById(newTeam._id)
                                    .populate('college', 'collegeName')
                                    .populate('tournament', 'tournamentName');

        res.status(201).json({
            message: "Team registered successfully.",
            team: savedTeam
        });

    } catch (error) {
        console.error("Team registration error:", error);
        if (teamImageFile) fs.unlinkSync(teamImageFile.path);

        if (error.code === 11000) {
            return res.status(400).json({ message: "Duplicate entry detected for this college/tournament/team combination." });
        }
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: error.message || "Server error during registration" });
    }
};

// --- GET Functions (Simplified and Updated for New Schema) ---

export const findAllTeams = async (req, res) => {
    try {
        const teams = await Team.find()
            .populate('college', 'collegeName collegeEmail')
            .populate('tournament', 'tournamentName date');
        res.status(200).json(teams);
    } catch (error) {
        res.status(500).json({ message: "Error fetching all teams" });
    }
};

export const findTeamsByTournament = async (req, res) => {
    try {
        const { tournamentId } = req.params;
        const teams = await Team.find({ tournament: tournamentId })
            .populate('college', 'collegeName collegeEmail');
        res.status(200).json(teams);
    } catch (error) {
        res.status(500).json({ message: "Error fetching teams for tournament" });
    }
};

export const findTeamsByCollege = async (req, res) => {
    try {
        const { collegeId } = req.params;
        const teams = await Team.find({ college: collegeId })
            .populate('tournament', 'tournamentName date location');
        res.status(200).json(teams);
    } catch (error) {
        res.status(500).json({ message: "Error fetching teams for college" });
    }
};

export const updatePlayerStatus = async (req, res) => {
    const { teamId, playerId } = req.params;
    const { status } = req.body;

    if (!['Pending', 'Approved', 'Rejected'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
    }

    try {
        const team = await Team.findOneAndUpdate(
            { _id: teamId, "players._id": playerId },
            { $set: { "players.$.approvalStatus": status } },
            { new: true }
        ).populate('college', 'collegeName').populate('tournament', 'tournamentName');

        if (!team) {
            return res.status(404).json({ message: "Team or Player not found" });
        }

        res.status(200).json({ message: `Player status updated to ${status}`, team });
    } catch (error) {
        res.status(500).json({ message: "Error updating player status" });
    }
};