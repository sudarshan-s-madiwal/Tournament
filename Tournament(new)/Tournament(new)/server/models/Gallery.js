import mongoose from "mongoose";

const gallerySchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true,
  },
  path: {
    type: String,
    required: true,
  },
  uploadDate: {
    type: Date,
    default: Date.now,
  },
  title: {
    type: String,
    default: "Untitled",
  },
  description: {
    type: String,
    default: "",
  },
});

export default mongoose.model("GalleryImage", gallerySchema);