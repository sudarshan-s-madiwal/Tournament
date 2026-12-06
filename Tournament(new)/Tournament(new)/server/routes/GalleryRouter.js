import express from "express";
import { 
  uploadImage, 
  getAllImages, 
  updateImage, 
  deleteImage 
} from "../controllers/GalleryController.js";

const galleryRouter = express.Router();

// Image management routes
galleryRouter.post("/upload", uploadImage);       // Admin can upload images
galleryRouter.get("/list", getAllImages);         // Admin can view all images
galleryRouter.put("/update/:imageId", updateImage); // Admin can update image details
galleryRouter.delete("/delete/:imageId", deleteImage); // Admin can delete images

export default galleryRouter;