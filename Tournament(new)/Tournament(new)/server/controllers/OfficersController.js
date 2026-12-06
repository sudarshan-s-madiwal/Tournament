import AgricultureOfficer from "../models/Officer.js";
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// 📁 Ensure uploads/agriculture-officer directory exists
const uploadDir = path.join(path.resolve(), "uploads", "agriculture-officer");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log("📂 Created 'uploads/agriculture-officer' directory");
}

// 📸 Configure Multer for agriculture officer images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'officer-' + uniqueSuffix + path.extname(file.originalname));
  }
});

export const uploadOfficerImage = multer({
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

// ➕ Add new agriculture officer
export const addAgricultureOfficer = async (req, res) => {
  try {
    const { name, designation, department, contactNumber, email } = req.body;

    const newOfficer = new AgricultureOfficer({
      name,
      designation,
      department,
      contactNumber,
      email,
      image: req.file ? {
        url: `/uploads/agriculture-officer/${req.file.filename}`,
        caption: req.body.caption || ""
      } : null
    });

    await newOfficer.save();

    res.status(201).json({
      message: "✅ Agriculture officer added successfully",
      officer: newOfficer
    });
  } catch (error) {
    console.error("❌ Error adding agriculture officer:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// 📥 Get all agriculture officers
export const getAllAgricultureOfficers = async (req, res) => {
  try {
    const officers = await AgricultureOfficer.find();
    res.status(200).json(officers);
  } catch (error) {
    console.error("❌ Error fetching agriculture officers:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ✏️ Update agriculture officer
export const updateAgricultureOfficer = async (req, res) => {
  try {
    const { officerId } = req.params;
    const { name, designation, department, contactNumber, email, caption } = req.body;

    const updatedData = {
      name,
      designation,
      department,
      contactNumber,
      email
    };

    if (req.file) {
      updatedData.image = {
        url: `/uploads/agriculture-officer/${req.file.filename}`,
        caption: caption || ""
      };
    }

    const officer = await AgricultureOfficer.findByIdAndUpdate(officerId, updatedData, { new: true });

    if (!officer) {
      return res.status(404).json({ message: "❌ Agriculture officer not found" });
    }

    res.status(200).json({ message: "✅ Agriculture officer updated successfully", officer });
  } catch (error) {
    console.error("❌ Error updating agriculture officer:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// 🗑️ Delete agriculture officer
export const deleteAgricultureOfficer = async (req, res) => {
  try {
    const { officerId } = req.params;

    const officer = await AgricultureOfficer.findByIdAndDelete(officerId);

    if (!officer) {
      return res.status(404).json({ message: "❌ Agriculture officer not found" });
    }

    if (officer.image?.url) {
      const imagePath = path.join(path.resolve(), officer.image.url);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
        console.log("🗑️ Deleted agriculture officer image:", imagePath);
      }
    }

    res.status(200).json({ message: "✅ Agriculture officer deleted successfully" });
  } catch (error) {
    console.error("❌ Error deleting agriculture officer:", error);
    res.status(500).json({ message: "Server error" });
  }
};