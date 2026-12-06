// import express from "express";
// import cors from "cors";
// import mongoose from "mongoose";
// import bodyParser from "body-parser";
// import dotenv from "dotenv";
// import multer from "multer";
// import path from "path";
// import fs from "fs";
// import axios from "axios";

// import adminRouter from "./routes/AdminRouter.js";
// import galleryRouter from "./routes/GalleryRouter1.js";
// import contactRoutes from "./routes/contactRoutes.js";
// import intentRoutes from "./routes/intentRoutes.js";
// import agricultureOfficerRouter from "./routes/OfficerRouter.js";
// import agricultureMachineryRouter from "./routes/MahaneryRouter.js";
// import collegeRouter from "./routes/CollegeRoutes.js";
// import tournamentRoutes from './routes/tournamentRoutes.js';
// import teamRoutes from './routes/teamRoutes.js';
// import umpireRouter from "./routes/UmpireRoutes.js";
// import matchRoutes from './routes/matchRoutes.js';

// import { getImages, uploadImage } from "./controllers/galleryController1.js";
// import { registerTeamForTournament } from "./controllers/teamController.js";

// import intentModel from "./models/intentModel.js";
// import { findBestIntentMatch } from "./controllers/intentController.js";

// dotenv.config();

// const app = express();
// const PORT = process.env.PORT || 7000;
// const MONGO_URL = process.env.MONGOURL;
// const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// if (!GEMINI_API_KEY) {
//     console.warn("⚠️ GEMINI_API_KEY is missing in .env file. Chat features may not work.");
// } else {
//      console.log("✅ GEMINI_API_KEY loaded.");
// }

// app.use(cors());
// app.use(bodyParser.json());

// mongoose
//     .connect(MONGO_URL)
//     .then(() => {
//         console.log("✅ Database Connected Successfully");
//         app.listen(PORT, "0.0.0.0", () => {
//             console.log(`🚀 Server running at http://localhost:${PORT}`);
//         });
//     })
//     .catch((error) => {
//         console.error("❌ DB Connection Failed:", error);
//         process.exit(1);
//     });

// const uploadDirectory = path.join(path.resolve(), "uploads");
// const profileUploadDirectory = path.join(uploadDirectory, "profiles");

// try {
//     if (!fs.existsSync(uploadDirectory)) {
//         fs.mkdirSync(uploadDirectory, { recursive: true });
//         console.log(`Created upload directory: ${uploadDirectory}`);
//     }
//     if (!fs.existsSync(profileUploadDirectory)) {
//         fs.mkdirSync(profileUploadDirectory, { recursive: true });
//          console.log(`Created profile upload directory: ${profileUploadDirectory}`);
//     }
// } catch (error) {
//     console.error("❌ Failed to create upload directories:", error);
// }

// const storage = multer.diskStorage({
//     destination: (req, file, cb) => {
//         cb(null, uploadDirectory);
//     },
//     filename: (req, file, cb) => {
//         const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
//         const originalExtension = path.extname(file.originalname);
//         const baseName = path.basename(file.originalname, originalExtension);
//         const safeBaseName = baseName.replace(/[^a-zA-Z0-9_.-]/g, '_'); // Added .- to allowed chars for filenames

//         // Corrected line: Use template literal correctly
//         cb(null, `${safeBaseName}-${uniqueSuffix}${originalExtension}`);
//     },
// });

// const fileFilter = (req, file, cb) => {
//     const allowedTypes = /jpeg|jpg|png|gif/;
//     const mimeTypeMatches = allowedTypes.test(file.mimetype);
//     const extensionMatches = allowedTypes.test(path.extname(file.originalname).toLowerCase());

//     if (mimeTypeMatches && extensionMatches) {
//         cb(null, true);
//     } else {
//         // Pass an Error object to cb for proper handling
//         cb(new Error('Invalid file type, only JPEG, JPG, PNG, GIF are allowed!'), false);
//     }
// };

// const upload = multer({
//     storage: storage,
//     fileFilter: fileFilter,
//     limits: {
//         fileSize: 10 * 1024 * 1024 // 10MB file size limit
//     }
// });

// // Serve static files from the uploads directory
// app.use("/uploads", express.static(uploadDirectory));
// app.use("/uploads/profiles", express.static(profileUploadDirectory));

// // Generic file upload route (used for general uploads, maybe like chat images)
// app.post("/upload", upload.single("file"), (req, res) => {
//     if (!req.file) {
//          // Multer's fileFilter error is often available via req.fileFilterError
//          // but catching it in the error middleware is more robust.
//          // If no file is present, it might be due to no file sent or an invalid type.
//         return res.status(400).json({ message: "❌ No file uploaded or file type not allowed." });
//     }
//     res.status(200).json({ message: "✅ File uploaded successfully", filePath: `/uploads/${req.file.filename}` });
// });

// // Generic file download route
// app.get("/download/:filename", (req, res) => {
//     const filePath = path.join(uploadDirectory, req.params.filename);
//     // Check if the file exists before attempting to download
//     if (fs.existsSync(filePath)) {
//         res.download(filePath, (err) => {
//             if (err) {
//                 console.error("❌ Error downloading file:", err);
//                 // Handle potential errors during download like client disconnecting
//                 if (!res.headersSent) {
//                     res.status(500).json({ message: "Error downloading file." });
//                 }
//             }
//         });
//     } else {
//         res.status(404).json({ message: "❌ File not found" });
//     }
// });

// // Mongoose model for unanswered questions (assuming this is not defined elsewhere)
// // Ensure this is only defined once. If you have models directory, define it there.
// // Using mongoose.models check to prevent re-definition if hot-reloading is used.
// const UnansweredQuestionSchema = new mongoose.Schema({
//     question: { type: String, required: true },
//     timestamp: { type: Date, default: Date.now }
// });
// const UnansweredQuestion = mongoose.models.UnansweredQuestion || mongoose.model("UnansweredQuestion", UnansweredQuestionSchema);


// let intentsCache = [];

// async function loadIntents() {
//     try {
//         const Intent = mongoose.models.Intent || intentModel; // Use the model from your models directory
//         intentsCache = await Intent.find();
//         console.log(`✅ ${intentsCache.length} intents loaded into cache`);
//     } catch (error) {
//         console.error("❌ Failed to load intents:", error);
//     }
// }

// // Load intents on server start
// loadIntents();

// // Function to generate response using Gemini API
// async function generateGeminiResponse(message, image) {
//     if (!GEMINI_API_KEY) {
//         console.error("❌ GEMINI_API_KEY is missing for generateGeminiResponse.");
//         return null;
//     }

//     const parts = [];
//     if (message) parts.push({ text: message });

//     if (image) {
//         try {
//             // Ensure the image path exists before reading
//             if (!fs.existsSync(image.path)) {
//                  console.error("❌ Gemini Image Error: Temporary file not found at path:", image.path);
//                  return null;
//             }
//             const base64Image = fs.readFileSync(image.path, { encoding: 'base64' });
//             parts.push({
//                 inlineData: {
//                     mimeType: image.mimetype,
//                     data: base64Image
//                 }
//             });
//         } catch (error) {
//             console.error("❌ Error reading image file for Gemini:", error);
//             return null;
//         }
//     }

//     if (parts.length === 0) {
//         console.log("Gemini call skipped: No message or image provided.");
//         return null;
//     }

//     try {
//         const response = await axios.post(
//             `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
//             {
//                 contents: [{
//                     parts: parts,
//                     role: "user"
//                 }]
//             },
//             {
//                 headers: {
//                     "Content-Type": "application/json",
//                 },
//                 timeout: 20000 // Increased timeout for API call
//             }
//         );

//         // Check if response data structure is as expected
//         if (response.data && response.data.candidates && response.data.candidates[0] &&
//             response.data.candidates[0].content && response.data.candidates[0].content.parts &&
//             response.data.candidates[0].content.parts[0] && response.data.candidates[0].content.parts[0].text) {
//              return response.data.candidates[0].content.parts[0].text;
//          } else {
//              console.warn("Gemini API response structure unexpected:", JSON.stringify(response.data));
//              return null; // Or return a default message
//          }

//     } catch (error) {
//         console.error("❌ Gemini API Error:", error.response?.data?.error?.message || error.message);
//         // Provide a more informative error message from API if available
//         if (error.response?.data?.error?.message) {
//             return `Error from AI: ${error.response.data.error.message}`;
//         }
//         return null; // Indicate failure
//     } finally {
//         // Clean up the temporary file uploaded for Gemini processing
//         if (image && image.path && fs.existsSync(image.path)) {
//             fs.unlink(image.path, (err) => {
//                 if (err) console.error("Error cleaning up temporary Gemini image file:", err);
//             });
//         }
//     }
// }


// // Chat route using Multer for optional file uploads
// app.post("/api/chat", upload.single("file"), async (req, res) => {
//     const { message } = req.body;
//     const image = req.file; // Multer adds the file info here

//     // If fileFilter rejected the file, Multer might pass an error to the error middleware
//     // Or req.file will just be undefined if limits were exceeded etc.
//     // We handle fileFilter errors in the final error middleware now.

//     if (!message && !image) {
//         // Clean up file if one was partially processed before this check
//          if (image && image.path && fs.existsSync(image.path)) {
//              fs.unlink(image.path, (err) => {
//                  if (err) console.error("Error cleaning up unnecessary chat image file:", err);
//              });
//          }
//         return res.status(400).json({
//             response: "Please provide either a message or an image.",
//             source: 'error'
//         });
//     }

//     console.log("💬 Received:", message || "(image only)", "Image:", image?.originalname || "None");

//     let aiResponse = null;
//     let source = 'gemini'; // Default source
//     let confidence = 0;
//     let shouldSaveUnanswered = true;

//     // 1. Try matching intent if a text message is provided
//     if (message && message.trim()) {
//         const match = findBestIntentMatch(message, intentsCache);

//         if (match && match.score >= 0.7) { // Use a confidence threshold
//             aiResponse = match.intent.responses[Math.floor(Math.random() * match.intent.responses.length)];
//             source = 'intent';
//             confidence = match.score;
//             shouldSaveUnanswered = false; // Don't save if intent matched
//             console.log(`🎯 Intent matched (${match.matchType}, confidence: ${match.score.toFixed(2)}) - Pattern: "${match.pattern}" - Intent: "${match.intent.intent}"`);
//         }
//     }

//     // 2. Fallback to Gemini if no intent matched or if an image was provided
//     if (!aiResponse) {
//          console.log("No intent match or image provided. Falling back to Gemini...");
//         aiResponse = await generateGeminiResponse(message, image); // Pass both message and image

//         if (aiResponse) {
//              shouldSaveUnanswered = false; // Don't save if Gemini responded
//              source = confidence === 0 ? 'gemini' : source; // Set source to gemini if not already intent
//              confidence = confidence > 0 ? confidence : 0.6; // Assign a base confidence if it wasn't an intent match
//          } else {
//              console.warn("Gemini response was null.");
//          }
//     }

//     // 3. If still no response and there was a text message, save as unanswered
//     if (shouldSaveUnanswered && message && message.trim()) {
//         console.log("No AI response, saving as unanswered.");
//         try {
//             const newQuestion = new UnansweredQuestion({ question: message });
//             await newQuestion.save();
//             console.log(`💾 Saved unanswered: "${message}"`);
//         } catch (error) {
//             console.error("❌ Failed to save unanswered question:", error);
//         }
//     }

//     // 4. Final fallback if no response was generated
//     if (!aiResponse) {
//         aiResponse = "I'm sorry, I couldn't process that request. Please try again later or contact support.";
//         source = 'fallback';
//         confidence = 0;
//     }

//     // Send the response
//     res.json({
//         response: aiResponse,
//         source,
//         confidence: confidence.toFixed(2),
//         timestamp: new Date().toISOString()
//     });
// });

// // Routes for managing unanswered questions
// app.get("/api/unanswered", async (req, res) => {
//     try {
//         const unanswered = await UnansweredQuestion.find().sort({ timestamp: -1 });
//         res.json(unanswered);
//     } catch (error) {
//         console.error("Error fetching unanswered questions:", error);
//         res.status(500).json({ message: "Failed to fetch unanswered questions", error: error.message });
//     }
// });

// app.delete("/api/unanswered/:id", async (req, res) => {
//     try {
//         const deleted = await UnansweredQuestion.findByIdAndDelete(req.params.id);
//         if (!deleted) {
//             return res.status(404).json({ message: "Question not found" });
//         }
//         res.json({ message: "Question deleted successfully", deletedCount: 1 });
//     } catch (error) {
//         console.error("Error deleting unanswered question:", error);
//         res.status(500).json({ message: "Failed to delete question", error: error.message });
//     }
// });


// // --- Mount Routers ---
// // Make sure these paths match your frontend API calls

// app.use('/api/umpires', umpireRouter);
// app.use('/api/matches', matchRoutes);
// app.use('/api/tournaments', tournamentRoutes);
// // Removed the base /api/teams mount that didn't include multer

// // --- Team Routes (re-configured to apply middleware where needed) ---
// // The base path for team API endpoints will be /api/teams.

// // POST /api/teams: College endpoint to register a team
// // This route NEEDS the multer middleware (upload.single('teamImage')) APPLIED HERE.
// // 'teamImage' should be the name of the file input field on the frontend form.
// // This route also LIKELY NEEDS College authentication middleware (e.g., verifyCollege).
// // Assuming you have verifyCollege middleware imported (replace with your actual middleware path/name)
// // import { verifyCollege } from './middleware/auth.js';
// // Example with authentication:
// // app.post('/api/teams', verifyCollege, upload.single('teamImage'), registerTeamForTournament);
// // Without authentication for now, apply multer directly:
// app.post('/api/teams', upload.single('teamImage'), registerTeamForTournament);


// // Use the teamRouter for the remaining routes (GET, PUT, DELETE etc.)
// // These routes do NOT need multer here.
// // Authentication middleware (verifyCollege, verifyAdmin) should be applied within TeamRoutes.js
// // or to specific routes below if you prefer.
// app.use('/api/teams', teamRoutes);


// app.use("/api/admin", adminRouter);
// app.use("/api/colleges", collegeRouter);


// // Gallery Routes - Apply multer to the POST route
// app.get('/api/gallery', getImages);
// app.post('/api/gallery', /* verifyAdmin, */ upload.single('image'), uploadImage);
// // Use the router for other potential gallery routes (PUT, DELETE etc.)
// app.use('/api/gallery', galleryRouter);


// app.use("/api/contacts", contactRoutes);
// app.use("/api", intentRoutes); // Check if intentRoutes uses /api prefix internally, might need adjustment
// app.use('/api/agriculture-officers', agricultureOfficerRouter);
// app.use("/api/agriculture-machinery", agricultureMachineryRouter);


// // Simple health check route
// app.get("/health", (req, res) => {
//     res.json({
//         status: "healthy",
//         intentsLoaded: intentsCache.length,
//         lastUpdated: new Date().toISOString(),
//     });
// });

// // --- Global Error Handling Middleware ---
// app.use((err, req, res, next) => {
//      // Handle Multer errors specifically
//     if (err instanceof multer.MulterError) {
//         console.error("❌ Multer Error:", err);
//         let message = 'File upload error: ' + err.message;
//         if (err.code === 'LIMIT_FILE_SIZE') {
//             message = 'File is too large. Maximum size is 10MB.';
//         } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
//              message = 'Too many files uploaded or wrong field name.';
//         }
//         return res.status(400).json({ message: message });
//     }
//     // Handle errors passed from fileFilter
//      if (err.message === 'Invalid file type, only JPEG, JPG, PNG, GIF are allowed!') {
//         console.error("❌ File Filter Error:", err.message);
//         return res.status(400).json({ message: err.message });
//     }

//     // Handle other errors
//     console.error("❌ Server Error:", err.stack);
//     res.status(500).json({ message: "Internal Server Error" });
// });


import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import multer from "multer";
import path from "path";
import fs from "fs";

import adminRouter from "./routes/AdminRouter.js";
import galleryRouter from "./routes/GalleryRouter1.js";
import contactRoutes from "./routes/contactRoutes.js";
import intentRoutes from "./routes/intentRoutes.js";
import agricultureOfficerRouter from "./routes/OfficerRouter.js";
import agricultureMachineryRouter from "./routes/MahaneryRouter.js";
import collegeRouter from "./routes/CollegeRoutes.js";
import tournamentRoutes from './routes/tournamentRoutes.js';
import teamRoutes from './routes/teamRoutes.js';
import umpireRouter from "./routes/UmpireRoutes.js";
import matchRoutes from './routes/matchRoutes.js';

import { getImages, uploadImage } from "./controllers/galleryController1.js";
import { registerTeamForTournament } from "./controllers/teamController.js";

import intentModel from "./models/intentModel.js";
import { findBestIntentMatch } from "./controllers/intentController.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 7000;
const MONGO_URL = process.env.MONGOURL;

app.use(cors());
app.use(bodyParser.json());

// --- MongoDB Connection ---
mongoose
    .connect(MONGO_URL)
    .then(() => {
        console.log("✅ Database Connected Successfully");
        app.listen(PORT, "0.0.0.0", () => {
            console.log(`🚀 Server running at http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("❌ DB Connection Failed:", error);
        process.exit(1);
    });

// --- File Upload Setup ---
const uploadDirectory = path.join(path.resolve(), "uploads");
const profileUploadDirectory = path.join(uploadDirectory, "profiles");

try {
    if (!fs.existsSync(uploadDirectory)) fs.mkdirSync(uploadDirectory, { recursive: true });
    if (!fs.existsSync(profileUploadDirectory)) fs.mkdirSync(profileUploadDirectory, { recursive: true });
} catch (error) {
    console.error("❌ Failed to create upload directories:", error);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDirectory),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        const baseName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_.-]/g, '_');
        cb(null, `${baseName}-${uniqueSuffix}${ext}`);
    },
});

const fileFilter = (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif/;
    if (allowed.test(file.mimetype) && allowed.test(path.extname(file.originalname).toLowerCase())) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type, only JPEG, JPG, PNG, GIF are allowed!'), false);
    }
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 10 * 1024 * 1024 } });

app.use("/uploads", express.static(uploadDirectory));
app.use("/uploads/profiles", express.static(profileUploadDirectory));

// --- Upload & Download Routes ---
app.post("/upload", upload.single("file"), (req, res) => {
    if (!req.file) return res.status(400).json({ message: "❌ No file uploaded or invalid file type." });
    res.status(200).json({ message: "✅ File uploaded successfully", filePath: `/uploads/${req.file.filename}` });
});

app.get("/download/:filename", (req, res) => {
    const filePath = path.join(uploadDirectory, req.params.filename);
    if (fs.existsSync(filePath)) {
        res.download(filePath, (err) => {
            if (err && !res.headersSent) res.status(500).json({ message: "Error downloading file." });
        });
    } else {
        res.status(404).json({ message: "❌ File not found" });
    }
});

// --- Unanswered Questions Model ---
const UnansweredQuestionSchema = new mongoose.Schema({
    question: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
});
const UnansweredQuestion = mongoose.models.UnansweredQuestion || mongoose.model("UnansweredQuestion", UnansweredQuestionSchema);

let intentsCache = [];
async function loadIntents() {
    try {
        const Intent = mongoose.models.Intent || intentModel;
        intentsCache = await Intent.find();
        console.log(`✅ ${intentsCache.length} intents loaded into cache`);
    } catch (error) {
        console.error("❌ Failed to load intents:", error);
    }
}
loadIntents();

// --- Chat Route (No Gemini) ---
app.post("/api/chat", upload.single("file"), async (req, res) => {
    const { message } = req.body;

    if (!message || !message.trim()) {
        return res.status(400).json({ response: "Please provide a message.", source: 'error' });
    }

    console.log("💬 Received:", message);

    let aiResponse = null;
    let source = 'intent';
    let confidence = 0;
    let shouldSaveUnanswered = true;

    const match = findBestIntentMatch(message, intentsCache);
    if (match && match.score >= 0.7) {
        aiResponse = match.intent.responses[Math.floor(Math.random() * match.intent.responses.length)];
        confidence = match.score;
        shouldSaveUnanswered = false;
        console.log(`🎯 Intent match (${match.matchType}, ${match.score.toFixed(2)})`);
    }

    if (shouldSaveUnanswered) {
        try {
            await new UnansweredQuestion({ question: message }).save();
            console.log(`💾 Saved unanswered: "${message}"`);
        } catch (err) {
            console.error("❌ Failed to save unanswered question:", err);
        }
    }

    if (!aiResponse) {
        aiResponse = "I'm sorry, I don't have an answer for that. We'll get back to you soon.";
        source = 'fallback';
    }

    res.json({ response: aiResponse, source, confidence: confidence.toFixed(2), timestamp: new Date().toISOString() });
});

// --- Unanswered Question Routes ---
app.get("/api/unanswered", async (req, res) => {
    try {
        const unanswered = await UnansweredQuestion.find().sort({ timestamp: -1 });
        res.json(unanswered);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch unanswered questions", error: error.message });
    }
});

app.delete("/api/unanswered/:id", async (req, res) => {
    try {
        const deleted = await UnansweredQuestion.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: "Question not found" });
        res.json({ message: "Question deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete question", error: error.message });
    }
});

// --- Mount Other Routers ---
app.use('/api/umpires', umpireRouter);
app.use('/api/matches', matchRoutes);
app.use('/api/tournaments', tournamentRoutes);
app.post('/api/teams', upload.any(), registerTeamForTournament);
app.use('/api/teams', teamRoutes);
app.use("/api/admin", adminRouter);
app.use("/api/colleges", collegeRouter);
app.get('/api/gallery', getImages);
app.post('/api/gallery', upload.single('image'), uploadImage);
app.use('/api/gallery', galleryRouter);
app.use("/api/contacts", contactRoutes);
app.use("/api", intentRoutes);
app.use('/api/agriculture-officers', agricultureOfficerRouter);
app.use("/api/agriculture-machinery", agricultureMachineryRouter);

// --- Health Check ---
app.get("/health", (req, res) => {
    res.json({ status: "healthy", intentsLoaded: intentsCache.length, lastUpdated: new Date().toISOString() });
});

// --- Error Handler ---
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        let message = 'File upload error: ' + err.message;
        if (err.code === 'LIMIT_FILE_SIZE') message = 'File is too large. Maximum size is 10MB.';
        return res.status(400).json({ message });
    }
    if (err.message === 'Invalid file type, only JPEG, JPG, PNG, GIF are allowed!') {
        return res.status(400).json({ message: err.message });
    }
    console.error("❌ Server Error:", err.stack);
    res.status(500).json({ message: "Internal Server Error" });
});
