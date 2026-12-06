// src/models/Match.js
import mongoose from 'mongoose';

const MatchSchema = new mongoose.Schema({
    tournament: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tournament', // Link to the Tournament model
        required: true,
    },
    round: {
        type: String,
        required: true,
        trim: true,
        // You could add an enum here if rounds are predefined (e.g., ['Quarter-final', 'Semi-final', 'Final'])
    },
    team1: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team', // Link to the Team model
        required: true,
    },
    team2: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team', // Link to the Team model
        required: true,
    },
    result: {
        type: String,
        trim: true,
        default: null, // Store the result details (e.g., "Team A won 2-1", "Walkover")
    },
    winner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team', // Link to the winning Team (optional, set after result)
        default: null,
    },
    status: {
        type: String,
        enum: ['Scheduled', 'Completed', 'Cancelled', 'Postponed'], // Define possible statuses
        default: 'Scheduled',
        required: true,
    },
    matchDateTime: {
        type: Date,
        default: null, // Optional: Schedule date and time for the match
    },
    location: {
        type: String,
        trim: true,
        default: null, // Optional: Specific location for the match
    },
}, {
    // --- CORRECTED: timestamps option is here, as the second argument ---
    timestamps: true,
});

const Match = mongoose.model('Match', MatchSchema);

export default Match;