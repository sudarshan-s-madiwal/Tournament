import AgricultureMachinery from "../models/Machinery.js";
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// 📁 Ensure uploads/agriculture-machinery directory exists
const uploadDir = path.join(path.resolve(), "uploads", "agriculture-machinery");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log("📂 Created 'uploads/agriculture-machinery' directory");
}

// 📸 Configure Multer for machinery images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'machinery-' + uniqueSuffix + path.extname(file.originalname));
  }
});

export const uploadMachineryImage = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|gif/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('❌ Only image files are allowed (jpeg, jpg, png, gif)'));
    }
  }
});

// ➕ Add new agriculture machinery
export const addAgricultureMachinery = async (req, res) => {
  try {
    const { name, description, category, make, model, year, price, location } = req.body;

    const newMachinery = new AgricultureMachinery({
      name,
      description,
      category,
      make,
      model,
      year: parseInt(year, 10), // Ensure year is a number
      price: parseFloat(price), // Ensure price is a float
      image: req.file ? {
        url: `/uploads/agriculture-machinery/${req.file.filename}`,
        caption: req.body.caption || ""
      } : null,
      location
    });

    await newMachinery.save();

    res.status(201).json({
      message: "✅ Agriculture Machinery added successfully",
      machinery: newMachinery
    });
  } catch (error) {
    console.error("❌ Error adding agriculture machinery:", error);
    res.status(500).json({ message: "Server error", error: error.message }); // Include more specific error message
  }
};

// 📥 Get all agriculture machinery
export const getAllAgricultureMachinery = async (req, res) => {
  try {
    const machinery = await AgricultureMachinery.find();
    res.status(200).json(machinery);
  } catch (error) {
    console.error("❌ Error fetching agriculture machinery:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ✏️ Update agriculture machinery
export const updateAgricultureMachinery = async (req, res) => {
  try {
    const { machineryId } = req.params;
    const { name, description, category, make, model, year, price, location, caption } = req.body;

    const updatedData = {
      name,
      description,
      category,
      make,
      model,
      year: parseInt(year, 10), // Ensure year is a number
      price: parseFloat(price), // Ensure price is a float
      location
    };

    if (req.file) {
      updatedData.image = {
        url: `/uploads/agriculture-machinery/${req.file.filename}`,
        caption: caption || ""
      };
      // Delete the old image if it exists
      const existingMachinery = await AgricultureMachinery.findById(machineryId);
      if (existingMachinery?.image?.url) {
        const oldImagePath = path.join(path.resolve(), existingMachinery.image.url);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
          console.log("🗑️ Deleted old image:", oldImagePath);
        }
      }
    }


    const machinery = await AgricultureMachinery.findByIdAndUpdate(machineryId, updatedData, { new: true });

    if (!machinery) {
      return res.status(404).json({ message: "❌ Agriculture Machinery not found" });
    }

    res.status(200).json({ message: "✅ Agriculture Machinery updated successfully", machinery });
  } catch (error) {
    console.error("❌ Error updating agriculture machinery:", error);
    res.status(500).json({ message: "Server error", error: error.message }); // Include specific error
  }
};

// 🗑️ Delete agriculture machinery
export const deleteAgricultureMachinery = async (req, res) => {
  try {
    const { machineryId } = req.params;

    const machinery = await AgricultureMachinery.findByIdAndDelete(machineryId);

    if (!machinery) {
      return res.status(404).json({ message: "❌ Agriculture Machinery not found" });
    }

    // Delete the image file if it exists
    if (machinery.image?.url) {
      const imagePath = path.join(path.resolve(), machinery.image.url);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
        console.log("🗑️ Deleted image:", imagePath);
      }
    }

    res.status(200).json({ message: "✅ Agriculture Machinery deleted successfully" });
  } catch (error) {
    console.error("❌ Error deleting agriculture machinery:", error);
    res.status(500).json({ message: "Server error", error: error.message }); // Include specific error
  }
};
