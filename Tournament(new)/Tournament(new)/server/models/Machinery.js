import mongoose from "mongoose";

const agricultureMachinerySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [200, "Name cannot exceed 200 characters"], // Increased for specific machinery
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"], // Increased for detailed descriptions
    },
    category: {
      type: String,
      required: true,
      enum: [
        "Tractor",
        "Harvester",
        "Planter",
        "Cultivator",
        "Plow",
        "Seeder",
        "Sprayer",
        "Irrigation Equipment",
        "Other",
      ],
      default: "Other",
    },
    make: { // Added Manufacturer/Brand
      type: String,
      trim: true,
      maxlength: [100, "Make cannot exceed 100 characters"],
    },
    model: { // Added Model Name/Number
      type: String,
      trim: true,
      maxlength: [100, "Model cannot exceed 100 characters"],
    },
    year: { // Added Year of Manufacture
      type: Number,
      min: 1900, // Reasonable minimum year
      max: new Date().getFullYear(), // Ensure year is not in the future
    },
    price: { // Added Price
      type: Number,
      required: [true, "Price is required"],
      min: 0, // Price cannot be negative
    },
    image: {
      url: { type: String, required: true },
      caption: { type: String, trim: true, maxlength: [255, "Caption cannot exceed 255 characters"] },
    },
    location: { // Added location for where the machinery is located
      type: String,
      trim: true,
      maxlength: [200, "Location cannot exceed 200 characters"]
    },
  },
  {
    timestamps: true,
  }
);

const AgricultureMachinery = mongoose.model(
  "AgricultureMachinery",
  agricultureMachinerySchema
);

export default AgricultureMachinery;
