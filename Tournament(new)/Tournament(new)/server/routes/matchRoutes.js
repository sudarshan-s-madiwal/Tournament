// src/routes/matchRoutes.js
import express from 'express';
import {
    createMatch,
    updateMatchResult,
    getMatchesByTournament,
    getMatchesByCollege
} from '../controllers/matchController.js';
// import { verifyAdmin, verifyCollege } from '../middleware/auth.js'; // Import auth middleware if implemented

const matchRouter = express.Router();

// --- Admin Match Management Routes ---
// These routes SHOULD be protected by Admin authentication middleware (e.g., verifyAdmin)

// POST /api/matches - Create a new match
// Example with auth: matchRouter.post('/', verifyAdmin, createMatch);
matchRouter.post('/', createMatch);

// PUT /api/matches/:matchId - Update a match result (e.g., declare winner, status)
// Example with auth: matchRouter.put('/:matchId', verifyAdmin, updateMatchResult);
matchRouter.put('/:matchId', updateMatchResult);

// GET /api/matches/tournament/:tournamentId - Get all matches for a specific tournament
// Example with auth: matchRouter.get('/tournament/:tournamentId', verifyAdmin, getMatchesByTournament);
matchRouter.get('/tournament/:tournamentId', getMatchesByTournament);


// --- College Match Viewing Routes ---
// This route SHOULD be protected by College authentication middleware (e.g., verifyCollege)
// In a real app, you'd get collegeId from req.college.id for security, ignoring the param.
// GET /api/matches/college/:collegeId - Get matches involving a specific college's teams
// Example with auth: matchRouter.get('/college/:collegeId', verifyCollege, getMatchesByCollege);
matchRouter.get('/college/:collegeId', getMatchesByCollege); // DEMO ONLY - INSECURE without auth


// No specific DELETE /api/matches/:matchId route needed based on requirements so far.
// If Admin needs to delete matches, add a DELETE route here, protected by Admin auth.


export default matchRouter;