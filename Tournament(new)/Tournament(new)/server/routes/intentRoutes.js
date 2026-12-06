import express from "express";
import {
  getAllIntents,
  createIntent,
  getIntentById,
  updateIntent,
  deleteIntent,
  translateResponse,
  testIntentMatching
} from "../controllers/intentController.js"; // Assuming your controller is in this path

const intentRouter = express.Router();

// Intent management routes
intentRouter.get("/intents", getAllIntents);       // Get all intents
intentRouter.post("/intents", createIntent);     // Create a new intent
intentRouter.get("/intents/:id", getIntentById);   // Get a single intent by ID
intentRouter.put("/intents/:id", updateIntent);   // Update an intent by ID
intentRouter.delete("/intents/:id", deleteIntent); // Delete an intent by ID
intentRouter.post('/translate', translateResponse); // New route for translation
intentRouter.post('/intents/test', testIntentMatching); // Add the new test route


export default intentRouter;

