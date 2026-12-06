// src/routes/TournamentRoutes.js
import express from 'express';
import multer from 'multer';
import path from 'path';
import {
    createTournament,
    findAllTournaments,
    findTournamentById,
    updateTournament,
    deleteTournament,
    findAvailableTournaments
} from '../controllers/tournamentController.js';

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        const baseName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_.-]/g, '_');
        cb(null, `${baseName}-${uniqueSuffix}${ext}`);
    },
});
const upload = multer({ storage });

const tournamentRouter = express.Router();

tournamentRouter.post('/', upload.single('logo'), createTournament);
tournamentRouter.get('/', findAllTournaments);
tournamentRouter.get('/available', findAvailableTournaments);
tournamentRouter.get('/:tournamentId', findTournamentById);
tournamentRouter.put('/:tournamentId', upload.single('logo'), updateTournament);
tournamentRouter.delete('/:tournamentId', deleteTournament);

export default tournamentRouter;