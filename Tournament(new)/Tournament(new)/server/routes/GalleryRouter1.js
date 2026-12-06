// src/routes/GalleryRouter.js
import express from 'express';
import {
    uploadImage,
    getImages,
    updateImage, // Controller for updating (caption)
    deleteImage
} from '../controllers/galleryController1.js';
// import { verifyAdmin } from '../middleware/auth.js'; // Import Admin auth middleware if implemented

const galleryRouter = express.Router();

galleryRouter.get('/', getImages);

galleryRouter.post('/', uploadImage);

// PUT /api/gallery/:imageId - Update gallery image (e.g., caption)
// Example with auth: galleryRouter.put('/:imageId', verifyAdmin, updateImage);
galleryRouter.put('/:imageId', updateImage);

// DELETE /api/gallery/:imageId - Delete gallery image and file
// Example with auth: galleryRouter.delete('/:imageId', verifyAdmin, deleteImage);
galleryRouter.delete('/:imageId', deleteImage);


export default galleryRouter;