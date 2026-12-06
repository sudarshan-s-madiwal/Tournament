// src/controllers/galleryController.js
import GalleryImage from '../models/GalleryImage.js';
import fs from 'fs'; // Node.js file system module for deleting files
import path from 'path'; // Node.js path module

// Define the absolute path to the upload directory
// This should match the directory configured in your server.js for static files
// path.resolve() gives the absolute path to your project root
const uploadDirectory = path.join(path.resolve(), "uploads");

// --- Admin Actions (Gallery Management) ---
// These routes SHOULD be protected by Admin authentication/authorization middleware

/** UPLOAD NEW GALLERY IMAGE (Admin Only) */
// This controller assumes that multer middleware has already processed the file upload
export const uploadImage = async (req, res) => {
    // Admin auth middleware should protect this route

    // req.file is an object populated by multer middleware after a successful upload
    if (!req.file) {
        // This happens if no file was sent, or if the fileFilter rejected the file type
        return res.status(400).json({ message: "No image file uploaded or file type not allowed." });
    }

    const { caption } = req.body; // Get caption from the form body (sent along with the file)

    try {
        // Construct the relative URL/path to save in the database
        // This path should be accessible from the frontend via the static file serving middleware
        // Example: If server serves from /uploads, and filename is image.jpg, the URL is /uploads/image.jpg
        const imageUrl = `/uploads/${req.file.filename}`;

        // Create a new GalleryImage document
        const newGalleryImage = new GalleryImage({
            imageUrl,
            caption: caption || '', // Use provided caption or default to empty string
            // You might add uploadedBy: req.admin._id here if you have admin authentication
        });

        // Save the document to the database
        await newGalleryImage.save();

        // Respond with success and the saved image details
        res.status(201).json({
            message: "Image uploaded successfully.",
            image: newGalleryImage
        });

    } catch (error) {
        console.error("Upload image error:", error);
        // If saving to DB fails after the file was uploaded, clean up the uploaded file
        if (req.file) {
            fs.unlink(req.file.path, (err) => {
                if (err) console.error("Error cleaning up uploaded file:", err);
            });
        }
        res.status(500).json({ message: error.message || "Server error uploading image." });
    }
};

/** GET ALL GALLERY IMAGES (Admin & Guest View) */
// This endpoint can be public for guests (no auth middleware needed here)
// Admin might also use this endpoint
export const getImages = async (req, res) => {
    try {
        // Find all gallery images and sort them by the upload date (newest first)
        const images = await GalleryImage.find().sort({ uploadedAt: -1 });
        res.status(200).json(images);
    } catch (error) {
        console.error("Error fetching gallery images:", error);
        res.status(500).json({ message: error.message || "Server error fetching images." });
    }
};

/** UPDATE GALLERY IMAGE (Caption Only - Admin Only) */
// This controller updates only the caption of an image for simplicity
export const updateImage = async (req, res) => {
    // Admin auth middleware should protect this route
    const { imageId } = req.params; // Get the image ID from the URL parameters
    const { caption } = req.body; // Get the new caption from the request body

    try {
        // Validate that the caption field is present in the request body
        // We allow an empty string caption, but the field must exist
        if (caption === undefined) {
             return res.status(400).json({ message: "Caption field is required for update." });
        }

        // Find the image by its ID and update the caption
        const updatedImage = await GalleryImage.findByIdAndUpdate(
            imageId,
            { caption: caption.trim() }, // Trim whitespace from the caption
            { new: true } // Option to return the updated document instead of the original
        );

        // If no image was found with that ID
        if (!updatedImage) {
            return res.status(404).json({ message: "Gallery image not found." });
        }

        // Respond with success and the updated image details
        res.status(200).json({
            message: "Image updated successfully.",
            image: updatedImage
        });

    } catch (error) {
        console.error("Update image error:", error);
         // Handle cases where the provided ID is not a valid MongoDB ObjectId format
         if (error.kind === 'ObjectId') {
             return res.status(400).json({ message: "Invalid Image ID format" });
         }
        res.status(500).json({ message: error.message || "Server error updating image." });
    }
};


/** DELETE GALLERY IMAGE (Admin Only) */
export const deleteImage = async (req, res) => {
    // Admin auth middleware should protect this route
    const { imageId } = req.params; // Get the image ID from the URL parameters

    try {
        // Find the image document by ID to get its file path
        const imageToDelete = await GalleryImage.findById(imageId);

        // If no image document was found
        if (!imageToDelete) {
            return res.status(404).json({ message: "Gallery image not found." });
        }

        // Get the filename from the stored imageUrl
        // imageToDelete.imageUrl will be something like "/uploads/1678888888888-imagename.jpg"
        // We need to get "1678888888888-imagename.jpg" and join it with the server's upload directory path
        const filename = imageToDelete.imageUrl.replace('/uploads/', '');
        const filePath = path.join(uploadDirectory, filename);

        // Delete the physical image file from the server's file system
        // Use fs.unlink for asynchronous file deletion
        fs.unlink(filePath, async (err) => {
            if (err) {
                console.error("Error deleting image file from server:", err);
                // If file deletion fails, you might decide whether to still delete the DB record
                // For robustness, let's return an error for now, so the Admin knows the file wasn't deleted.
                return res.status(500).json({ message: "Failed to delete image file from server." });
            }

            // If file deletion is successful, delete the corresponding document from the database
            await GalleryImage.findByIdAndDelete(imageId);

            // Respond with success
            res.status(200).json({ message: "Image deleted successfully." });
        });

    } catch (error) {
        console.error("Delete image error:", error);
         // Handle cases where the provided ID is not a valid MongoDB ObjectId format
         if (error.kind === 'ObjectId') {
             return res.status(400).json({ message: "Invalid Image ID format" });
         }
        res.status(500).json({ message: error.message || "Server error deleting image." });
    }
};