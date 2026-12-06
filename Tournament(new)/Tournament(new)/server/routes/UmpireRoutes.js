// src/routes/UmpireRoutes.js
import express from 'express';
import {
    createUmpire,
    findAllUmpires,
    findUmpireById,
    updateUmpire,
    deleteUmpire
} from '../controllers/UmpireController.js';
// import { verifyAdmin } from '../middleware/auth.js'; // Import Admin auth middleware if implemented

const umpireRouter = express.Router(); // Router for umpire routes

// NOTE: These routes SHOULD be protected by Admin authentication/authorization middleware in a real app.
// Example: umpireRouter.post('/', verifyAdmin, createUmpire);

// --- Admin Umpire Routes ---
umpireRouter.post('/', createUmpire); // Create new umpire
umpireRouter.get('/', findAllUmpires); // Get all umpires
umpireRouter.get('/:umpireId', findUmpireById); // Get specific umpire details
umpireRouter.put('/:umpireId', updateUmpire); // Update umpire
umpireRouter.delete('/:umpireId', deleteUmpire); // Delete umpire


export default umpireRouter;