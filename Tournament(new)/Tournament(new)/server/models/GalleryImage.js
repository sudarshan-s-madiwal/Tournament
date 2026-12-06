// src/models/GalleryImage.js
import mongoose from 'mongoose';

const GalleryImageSchema = new mongoose.Schema({
    imageUrl: {
        type: String,
        required: true,
        trim: true,
        // This will store the path or URL where the image is accessible
    },
    caption: {
        type: String,
        trim: true,
        default: '', // Optional caption for the image
    },
    uploadedAt: {
        type: Date,
        default: Date.now, // Record when the image was uploaded
    },
    // Optional: add a reference to the admin who uploaded it?
    // uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },

}, {
    timestamps: true // Add createdAt and updatedAt timestamps
});

const GalleryImage = mongoose.model('GalleryImage', GalleryImageSchema);

export default GalleryImage;