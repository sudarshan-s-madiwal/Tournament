// src/controllers/matchController.js
import Match from '../models/Match.js';
import Tournament from '../models/Tournament.js'; // Needed for validation/checks
import Team from '../models/Team.js'; // Needed for validation/checks
import College from '../models/College.js'; // Needed for getMatchesByCollege to find teams


// --- Admin Actions (Match Management) ---
// These routes SHOULD be protected by Admin authentication/authorization middleware

/** CREATE A NEW MATCH (Admin Only) */
export const createMatch = async (req, res) => {
    // Admin auth middleware should protect this route and verify the admin user
    const { tournamentId, round, team1Id, team2Id, matchDateTime, location } = req.body;

    try {
        // Basic validation
        if (!tournamentId || !round || !team1Id || !team2Id) {
            return res.status(400).json({ message: "Missing required fields: tournamentId, round, team1Id, team2Id." });
        }

        // Optional: Verify tournament exists and is suitable for scheduling
        const tournament = await Tournament.findById(tournamentId);
        if (!tournament) {
            return res.status(404).json({ message: "Tournament not found." });
        }

        // Optional: Verify teams exist and are registered for THIS tournament
        const team1 = await Team.findOne({ _id: team1Id, tournament: tournamentId });
        const team2 = await Team.findOne({ _id: team2Id, tournament: tournamentId });
        if (!team1 || !team2) {
             // More specific error if only one is missing could be added
             return res.status(404).json({ message: "One or both teams not found or not registered for this tournament." });
        }
        if (team1Id === team2Id) {
             return res.status(400).json({ message: "Teams in a match must be different." });
        }

        // Verify that all players in both teams are approved
        const team1Unapproved = team1.players.some(p => p.approvalStatus !== 'Approved');
        const team2Unapproved = team2.players.some(p => p.approvalStatus !== 'Approved');
        
        if (team1Unapproved || team2Unapproved) {
            return res.status(400).json({ message: "All players in both teams must be approved by the admin before scheduling a match." });
        }


        const newMatch = new Match({
            tournament: tournamentId,
            round,
            team1: team1Id,
            team2: team2Id,
            matchDateTime: matchDateTime || null, // Optional fields
            location: location || null, // Optional fields
            status: 'Scheduled' // Default status
        });

        await newMatch.save();

        // Populate team names and tournament name for the response
        const savedMatch = await Match.findById(newMatch._id)
                                    .populate('tournament', 'tournamentName')
                                    .populate('team1', 'teamName')
                                    .populate('team2', 'teamName');


        res.status(201).json({
            message: "Match created successfully.",
            match: savedMatch
        });

    } catch (error) {
        console.error("Create match error:", error);
         if (error.name === 'ValidationError') {
             return res.status(400).json({ message: error.message });
         }
        res.status(500).json({ message: error.message || "Server error creating match." });
    }
};

/** UPDATE MATCH RESULT (Admin Only) */
export const updateMatchResult = async (req, res) => {
    // Admin auth middleware should protect this route
    const { matchId } = req.params; // Match ID from URL params
    const { result, winnerId, status = 'Completed' } = req.body; // Result and winner ID from body

    try {
        // Basic validation
        if (!result || !winnerId || !matchId) {
            // status is not required, it defaults to 'Completed'
            return res.status(400).json({ message: "Missing required fields: result, winnerId." });
        }

        // Find the match
        const match = await Match.findById(matchId);
        if (!match) {
            return res.status(404).json({ message: "Match not found." });
        }

        // Optional: Validate winnerId is one of the teams in the match
        if (match.team1.toString() !== winnerId && match.team2.toString() !== winnerId) {
             return res.status(400).json({ message: "Winner must be one of the teams playing in the match." });
        }

        // Update match details
        match.result = result.trim();
        match.winner = winnerId;
        match.status = status; // Allow admin to set status, defaults to Completed

        await match.save();

        // Populate team names and tournament name for the response
        const updatedMatch = await Match.findById(match._id)
                                    .populate('tournament', 'tournamentName')
                                    .populate('team1', 'teamName')
                                    .populate('team2', 'teamName')
                                    .populate('winner', 'teamName');


        res.status(200).json({
            message: "Match result updated successfully.",
            match: updatedMatch
        });

    } catch (error) {
        console.error("Update match result error:", error);
         if (error.kind === 'ObjectId') { // Handle invalid ObjectId format
             return res.status(400).json({ message: "Invalid Match ID format" });
         }
         if (error.name === 'ValidationError') {
             return res.status(400).json({ message: error.message });
         }
        res.status(500).json({ message: error.message || "Server error updating match result." });
    }
};

/** GET ALL MATCHES FOR A SPECIFIC TOURNAMENT (Admin Only) */
export const getMatchesByTournament = async (req, res) => {
    // Admin auth middleware should protect this route
    const { tournamentId } = req.params; // Tournament ID from URL params

    try {
        // Basic validation
        if (!tournamentId) {
            return res.status(400).json({ message: "Tournament ID is required." });
        }

        // Find all matches for the given tournament and populate team names
        const matches = await Match.find({ tournament: tournamentId })
                                    .populate('team1', 'teamName')
                                    .populate('team2', 'teamName')
                                    .populate('winner', 'teamName') // Populate winner's name too
                                    .sort('matchDateTime'); // Optional: sort by date/time

        // Optional: Check if the tournament exists, though finding matches for it is usually sufficient
        // const tournamentExists = await Tournament.exists({ _id: tournamentId });
        // if (!tournamentExists) {
        //     return res.status(404).json({ message: "Tournament not found" });
        // }

        res.status(200).json(matches);

    } catch (error) {
        console.error("Error getting matches by tournament:", error);
        if (error.kind === 'ObjectId') { // Handle invalid ObjectId format
            return res.status(400).json({ message: "Invalid Tournament ID format" });
        }
        res.status(500).json({ message: error.message || "Server error fetching matches for tournament." });
    }
};


// --- College Actions (Viewing Team's Matches) ---
// This route SHOULD be protected by College authentication/authorization middleware

/** GET MATCHES FOR A SPECIFIC COLLEGE'S TEAMS (College Only) */
export const getMatchesByCollege = async (req, res) => {
    // College auth middleware should protect this route and verify the college user
    // For demonstration PURPOSES ONLY, we'll get collegeId from params.
    // In a production app, this route should be protected by College auth middleware,
    // and you'd get collegeId from req.college.id directly for security.
    const { collegeId } = req.params; // College ID from URL params (INSECURE without auth)

    try {
        // Basic validation
         if (!collegeId) {
            return res.status(400).json({ message: "College ID is required." });
        }

        // Find all teams belonging to this college
        const collegeTeams = await Team.find({ college: collegeId }).select('_id'); // Select only IDs for efficiency
        const collegeTeamIds = collegeTeams.map(team => team._id);

        // Find all matches where either team1 or team2 is one of the college's teams
        // Populate team names and tournament name
        const matches = await Match.find({
            $or: [
                { team1: { $in: collegeTeamIds } },
                { team2: { $in: collegeTeamIds } }
            ]
        })
        .populate('tournament', 'tournamentName date location') // Populate tournament details
        .populate('team1', 'teamName') // Populate playing team names
        .populate('team2', 'teamName')
        .populate('winner', 'teamName') // Populate winner's name
        .sort('matchDateTime'); // Optional: sort by date/time


        res.status(200).json(matches);

    } catch (error) {
        console.error("Error getting matches by college:", error);
         if (error.kind === 'ObjectId') { // Handle invalid ObjectId format
             // Could be collegeId or team/tournament IDs during population
             return res.status(400).json({ message: "Invalid ID format encountered." });
         }
        res.status(500).json({ message: error.message || "Server error fetching college matches." });
    }
};

// No delete match controller needed based on requirements so far.
// If Admin needs to delete matches, add a deleteMatch controller.