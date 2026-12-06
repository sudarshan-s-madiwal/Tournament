// src/controllers/UmpireController.js
import Umpire from "../models/Umpire.js"; // Import the Umpire model
import mongoose from "mongoose";

// NOTE: Admin actions on umpires SHOULD be protected by Admin authentication/authorization middleware in a real app.

// --- Admin Actions (Umpire CRUD) ---

/** CREATE UMPIRE (Admin Only - requires auth middleware) */
export const createUmpire = async (req, res) => {
  try {
    const { umpireName, umpireContact, umpireExpertise } = req.body;

    // Basic validation
    if (!umpireName) {
        return res.status(400).json({ message: "Missing required field: umpireName is needed." });
    }

    // Check if an umpire with the same name already exists (case-insensitive)
     if (await Umpire.findOne({ umpireName: umpireName.toLowerCase() })) {
        return res.status(400).json({ message: "Umpire with this name already exists" });
     }

    const newUmpire = new Umpire({
      umpireName: umpireName.toLowerCase(), // Store name in lowercase
      umpireContact,
      umpireExpertise,
    });

    await newUmpire.save();

    res.status(201).json({ message: "Umpire created successfully", umpire: newUmpire });

  } catch (error) {
    console.error("Umpire creation error:", error);
     if (error.code === 11000) { // Mongoose duplicate key error (for unique name)
        return res.status(400).json({ message: "Umpire with this name already exists" });
     }
    res.status(500).json({ message: error.message || "Server error during umpire creation" });
  }
};

/** GET ALL UMPIRES (Admin/Tournament Form - requires auth middleware) */
export const findAllUmpires = async (req, res) => {
  try {
    // Find all umpires
    const umpires = await Umpire.find();
    res.status(200).json(umpires);
  } catch (error) {
    console.error("Error finding all umpires:", error);
    res.status(500).json({ message: "Server error while fetching all umpires" });
  }
};

/** GET UMPIRE BY ID (Admin Only - requires auth middleware) */
export const findUmpireById = async (req, res) => {
    try {
        const { umpireId } = req.params;

        // Basic validation for ObjectId format
         if (!mongoose.Types.ObjectId.isValid(umpireId)) {
            return res.status(400).json({ message: "Invalid Umpire ID format" });
         }


        const umpire = await Umpire.findById(umpireId);

        if (!umpire) {
            return res.status(404).json({ message: "Umpire not found" });
        }

        res.status(200).json(umpire);

    } catch (error) {
        console.error("Error finding umpire by ID:", error);
         // Catch CastError specifically for ObjectId casting
         if (error.name === 'CastError' && error.kind === 'ObjectId') {
             return res.status(400).json({ message: "Invalid Umpire ID format" });
         }
        res.status(500).json({ message: "Server error while fetching umpire" });
    }
};


/** UPDATE UMPIRE (Admin Only - requires auth middleware) */
export const updateUmpire = async (req, res) => {
  try {
    const { umpireId } = req.params;
    const updateData = req.body; // Get update data from request body

     // Basic validation for ObjectId format
     if (!mongoose.Types.ObjectId.isValid(umpireId)) {
        return res.status(400).json({ message: "Invalid Umpire ID format" });
     }


    // Basic validation for name update
    if (updateData.umpireName) {
         // If updating name, check for duplicates excluding the current umpire
         const existingUmpire = await Umpire.findOne({ umpireName: updateData.umpireName.toLowerCase(), _id: { $ne: umpireId } });
         if (existingUmpire) {
             return res.status(400).json({ message: "Umpire with this name already exists" });
         }
         updateData.umpireName = updateData.umpireName.toLowerCase(); // Store updated name in lowercase
    }


    // Find the umpire by ID and update it
    const updatedUmpire = await Umpire.findByIdAndUpdate(
      umpireId,
      { $set: updateData }, // Use $set to update only provided fields
      { new: true, runValidators: true } // Return the updated document and run schema validators
    );

    if (!updatedUmpire) {
      return res.status(404).json({ message: "Umpire not found" });
    }

    res.status(200).json({ message: "Umpire updated successfully", umpire: updatedUmpire });

  } catch (error) {
    console.error("Error updating umpire:", error);
      // Catch CastError specifically for ObjectId casting
     if (error.name === 'CastError' && error.kind === 'ObjectId') {
         return res.status(400).json({ message: "Invalid Umpire ID format" });
     }
     // Handle Mongoose validation errors
     if (error.name === 'ValidationError') {
        return res.status(400).json({ message: error.message });
     }
    res.status(500).json({ message: error.message || "Server error during umpire update" });
  }
};

/** DELETE UMPIRE (Admin Only - requires auth middleware) */
export const deleteUmpire = async (req, res) => {
  try {
    const { umpireId } = req.params;

     // Basic validation for ObjectId format
     if (!mongoose.Types.ObjectId.isValid(umpireId)) {
        return res.status(400).json({ message: "Invalid Umpire ID format" });
     }

    // Find and delete the umpire by ID
    const deletedUmpire = await Umpire.findByIdAndDelete(umpireId);

    if (!deletedUmpire) {
      return res.status(404).json({ message: "Umpire not found" });
    }

    // Optional: Consider logic here if deleting an umpire affects tournaments they were assigned to.
    // E.g., Remove this umpire's ID from the 'umpires' array in any tournaments they were assigned to.
    // await Tournament.updateMany(
    //     { umpires: umpireId }, // Find tournaments that contain this umpire's ID
    //     { $pull: { umpires: umpireId } } // Remove the umpire's ID from the umpires array
    // );
    // console.log(`Removed umpire ${umpireId} from assigned tournaments`);


    res.status(200).json({ message: "Umpire deleted successfully", umpire: deletedUmpire });

  } catch (error) {
    console.error("Error deleting umpire:", error);
     // Catch CastError specifically for ObjectId casting
     if (error.name === 'CastError' && error.kind === 'ObjectId') {
         return res.status(400).json({ message: "Invalid Umpire ID format" });
     }
    res.status(500).json({ message: "Server error during umpire deletion" });
  }
};