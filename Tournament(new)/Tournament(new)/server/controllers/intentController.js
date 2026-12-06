// backend/controllers/intentController.js
import Intent from '../models/intentModel.js';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Enhanced intent matching functions
export function findBestIntentMatch(message, intents) { // <--- ADD 'export' HERE
    if (!message || typeof message !== 'string') return null;

    const cleanedMessage = message.trim().toLowerCase();
    if (!cleanedMessage) return null;

    let bestMatch = null;
    let highestScore = 0.7; // Minimum confidence threshold

    // Sort intents by pattern length (longest first) for specificity
    const sortedIntents = [...intents].map(intent => ({
        ...intent.toObject(),
        patterns: [...intent.patterns].sort((a, b) => b.length - a.length)
    }));

    // Check for exact matches first
    for (const intent of sortedIntents) {
        for (const pattern of intent.patterns) {
            const patternLower = pattern.toLowerCase();

            // Exact match gets highest priority
            if (cleanedMessage === patternLower) {
                return {
                    intent,
                    pattern,
                    score: 1.0,
                    matchType: 'exact'
                };
            }

            // Contains match with length bonus
            if (cleanedMessage.includes(patternLower)) {
                const score = 0.8 + (pattern.length * 0.01);
                if (score > highestScore) {
                    highestScore = score;
                    bestMatch = {
                        intent,
                        pattern,
                        score,
                        matchType: 'contains'
                    };
                }
            }
        }
    }

    return bestMatch;
}

// Get all intents with enhanced matching preview
export const getAllIntents = async (req, res) => {
    try {
        const intents = await Intent.find();

        // Add matching examples for each intent
        const intentsWithExamples = intents.map(intent => ({
            ...intent.toObject(),
            matchingExamples: intent.patterns.slice(0, 3) // Show first 3 patterns as examples
        }));

        res.status(200).json(intentsWithExamples);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create a new intent with pattern validation
export const createIntent = async (req, res) => {
    const { intent, patterns, responses } = req.body;

    if (!intent || !patterns || !responses) {
        return res.status(400).json({ message: 'Intent, patterns and responses are required' });
    }

    if (!Array.isArray(patterns)) {
        return res.status(400).json({ message: 'Patterns must be an array' });
    }

    if (!Array.isArray(responses)) {
        return res.status(400).json({ message: 'Responses must be an array' });
    }

    try {
        // Check for existing intent with same name
        const existingIntent = await Intent.findOne({ intent });
        if (existingIntent) {
            return res.status(400).json({ message: 'Intent with this name already exists' });
        }

        const newIntent = new Intent({
            intent,
            patterns: patterns.map(p => p.trim()).filter(p => p), // Clean patterns
            responses: responses.map(r => r.trim()).filter(r => r) // Clean responses
        });

        const savedIntent = await newIntent.save();
        res.status(201).json(savedIntent);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Test intent matching
export const testIntentMatching = async (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ message: 'Message is required' });
    }

    try {
        const intents = await Intent.find();
        const match = findBestIntentMatch(message, intents);

        if (!match) {
            return res.status(200).json({
                message: 'No matching intent found',
                suggestedIntents: intents.slice(0, 3).map(i => i.intent)
            });
        }

        res.status(200).json({
            matchedIntent: match.intent.intent,
            matchedPattern: match.pattern,
            confidence: match.score,
            response: match.intent.responses[0], // First response
            allResponses: match.intent.responses
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get a single intent by ID with matching statistics
export const getIntentById = async (req, res) => {
    try {
        const intent = await Intent.findById(req.params.id);
        if (!intent) {
            return res.status(404).json({ message: 'Intent not found' });
        }

        // Add some usage statistics
        const intentWithStats = {
            ...intent.toObject(),
            patternCount: intent.patterns.length,
            responseCount: intent.responses.length,
            lastUpdated: intent.updatedAt
        };

        res.status(200).json(intentWithStats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update an intent by ID with pattern validation
export const updateIntent = async (req, res) => {
    try {
        const { patterns, responses } = req.body;

        // Validate patterns and responses
        if (patterns && (!Array.isArray(patterns) || patterns.some(p => typeof p !== 'string'))) {
            return res.status(400).json({ message: 'Patterns must be an array of strings' });
        }

        if (responses && (!Array.isArray(responses) || responses.some(r => typeof r !== 'string'))) {
            return res.status(400).json({ message: 'Responses must be an array of strings' });
        }

        // Clean the input if provided
        const updateData = {
            ...req.body,
            ...(patterns && { patterns: patterns.map(p => p.trim()).filter(p => p) }),
            ...(responses && { responses: responses.map(r => r.trim()).filter(r => r) })
        };

        const updatedIntent = await Intent.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedIntent) {
            return res.status(404).json({ message: 'Intent not found' });
        }

        res.status(200).json(updatedIntent);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Delete an intent by ID with confirmation
export const deleteIntent = async (req, res) => {
    try {
        const { confirm } = req.query;

        if (confirm !== 'true') {
            return res.status(400).json({
                message: 'Please confirm deletion by adding ?confirm=true to the URL',
                intentId: req.params.id
            });
        }

        const deletedIntent = await Intent.findByIdAndDelete(req.params.id);
        if (!deletedIntent) {
            return res.status(404).json({ message: 'Intent not found' });
        }

        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Enhanced translation with language validation
export const translateResponse = async (req, res) => {
    const { text, targetLanguage } = req.body;

    if (!text || !targetLanguage) {
        return res.status(400).json({
            message: 'Missing required fields',
            required: ['text', 'targetLanguage']
        });
    }

    if (!GEMINI_API_KEY) {
        return res.status(503).json({
            message: 'Translation service unavailable',
            error: 'GEMINI_API_KEY not configured'
        });
    }

    try {
        const response = await axios.post(
            `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
            {
                contents: [{
                    parts: [{
                        text: `Translate the following text to ${targetLanguage}. ` +
                              `Provide only the translation, no additional text. ` +
                              `Text to translate: "${text}"`
                    }],
                    role: "user"
                }]
            },
            {
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": GEMINI_API_KEY
                },
                timeout: 10000 // 10 second timeout
            }
        );

        const translatedText = response.data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

        if (translatedText) {
            res.status(200).json({
                originalText: text,
                translatedText,
                targetLanguage
            });
        } else {
            res.status(502).json({
                message: 'No translation returned from Gemini',
                response: response.data
            });
        }
    } catch (error) {
        console.error('Translation Error:', error.response?.data || error.message);
        res.status(500).json({
            message: 'Translation failed',
            error: error.response?.data?.error?.message || error.message
        });
    }
};