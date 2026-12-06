import express from "express";
import {
  addAgricultureOfficer,
  getAllAgricultureOfficers,
  updateAgricultureOfficer,
  deleteAgricultureOfficer,
  uploadOfficerImage
} from "../controllers/OfficersController.js";

const agricultureOfficerRouter = express.Router();

agricultureOfficerRouter.post("/", uploadOfficerImage.single("image"), addAgricultureOfficer);
agricultureOfficerRouter.get("/", getAllAgricultureOfficers);
agricultureOfficerRouter.put("/:officerId", uploadOfficerImage.single("image"), updateAgricultureOfficer);
agricultureOfficerRouter.delete("/:officerId", deleteAgricultureOfficer);

export default agricultureOfficerRouter;