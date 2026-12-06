import GalleryImage from "../models/Gallery.js";
import multer from "multer";
import path from "path";

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage }).single("image");

// Upload Image
export const uploadImage = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    try {
      const { title, description } = req.body;
      const newImage = new GalleryImage({
        filename: req.file.filename,
        path: req.file.path,
        title,
        description,
      });

      await newImage.save();
      res.status(201).json(newImage);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });
};

// Get All Images
export const getAllImages = async (req, res) => {
  try {
    const images = await GalleryImage.find().sort({ uploadDate: -1 });
    res.status(200).json(images);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update Image (title/description)
export const updateImage = async (req, res) => {
  try {
    const { imageId } = req.params;
    const { title, description } = req.body;

    const updatedImage = await GalleryImage.findByIdAndUpdate(
      imageId,
      { title, description },
      { new: true }
    );

    if (!updatedImage) {
      return res.status(404).json({ error: "Image not found" });
    }

    res.status(200).json(updatedImage);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete Image
export const deleteImage = async (req, res) => {
  try {
    const { imageId } = req.params;
    const deletedImage = await GalleryImage.findByIdAndDelete(imageId);

    if (!deletedImage) {
      return res.status(404).json({ error: "Image not found" });
    }

    // Optional: Delete file from `uploads/` folder (using `fs`)

    res.status(200).json({ message: "Image deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};