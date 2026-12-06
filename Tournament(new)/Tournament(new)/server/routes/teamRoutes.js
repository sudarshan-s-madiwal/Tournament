// src/routes/TeamRoutes.js
import express from 'express';
import {
    registerTeamForTournament, // For Colleges
    findAllTeams, // For Admin
    findTeamsByTournament, // For Admin
    findTeamsByCollege,   // --- IMPORT THE NEW CONTROLLER ---
    updatePlayerStatus
} from '../controllers/teamController.js';
// import { verifyAdmin, verifyCollege } from '../middleware/auth.js'; // Import auth middleware if implemented

const teamRouter = express.Router();

// --- College Team Routes ---
// (These should be protected by College authentication middleware)
// Example: router.post('/', verifyCollege, registerTeamForTournament);
teamRouter.post('/', registerTeamForTournament); // Register a team for a tournament

// --- New route for College to view their teams ---
// Colleges should only see their own registered teams.
// In a real app, this route should be protected by College auth middleware (e.g., verifyCollege),
// and the collegeId would be obtained from req.college.id instead of params for security.
// Example: router.get('/college/:collegeId', verifyCollege, findTeamsByCollege);
teamRouter.get('/college/:collegeId', findTeamsByCollege); // Get teams for a specific college by ID (DEMO ONLY - INSECURE without auth)
// ---------------------------------------------------


// NOTE: Colleges cannot update or delete teams as per requirement, so no PUT/DELETE routes for colleges here.

// --- Admin Team Routes ---
// (These should be protected by Admin authentication middleware)
// Example: router.get('/', verifyAdmin, findAllTeams);
teamRouter.get('/', findAllTeams); // Get all teams across all tournaments
teamRouter.get('/tournament/:tournamentId', findTeamsByTournament); // Get teams for a specific tournament

// Admin endpoint to approve/reject player
teamRouter.put('/:teamId/players/:playerId/status', updatePlayerStatus);


// NOTE: If Admin needs to delete individual teams, add a DELETE route like:
// router.delete('/:teamId', verifyAdmin, deleteTeam); // You'd need a deleteTeam controller

export default teamRouter;