import express from "express";
import {
  addAgricultureMachinery,
  getAllAgricultureMachinery,
  updateAgricultureMachinery,
  deleteAgricultureMachinery,
  uploadMachineryImage,
} from "../controllers/MachaneryController.js"; // Corrected import path

const agricultureMachineryRouter = express.Router();

agricultureMachineryRouter.post(
  "/",
  uploadMachineryImage.single("image"),
  addAgricultureMachinery
);
agricultureMachineryRouter.get("/", getAllAgricultureMachinery);
agricultureMachineryRouter.put(
  "/:machineryId",
  uploadMachineryImage.single("image"),
  updateAgricultureMachinery
);
agricultureMachineryRouter.delete("/:machineryId", deleteAgricultureMachinery);

export default agricultureMachineryRouter;
