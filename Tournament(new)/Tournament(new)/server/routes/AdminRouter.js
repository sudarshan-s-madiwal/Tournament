// src/routes/AdminRoutes.js
import express from "express";
import {
  changePassword,
  findAllAdmin,
  forgotPassword,
  loginAdmin,
  registerAdmin,
  updateAdmin,
} from "../controllers/AdminController.js"; // Adjusted import path

const adminRouter = express.Router();

// NOTE: Many of these routes (GET /, PUT /:adminId, PUT /changePassword/:adminId, PUT /forgotpassword/:email)
// should be protected by Admin authentication/authorization middleware in a real application.

// Public route for admin registration (consider restricting this in production)
adminRouter.post("/register", registerAdmin);

// Admin route to get all admins (requires auth middleware)
adminRouter.get("/", findAllAdmin);

// Public route for admin login
adminRouter.post("/login", loginAdmin);

// Admin route to update admin details by ID (requires auth middleware)
adminRouter.put("/:adminId", updateAdmin);

// Admin route to change password by Admin ID (requires auth middleware)
adminRouter.put("/changePassword/:adminId", changePassword);

// Admin route for forgot password (sends temp password) (requires auth middleware or public access depending on flow)
// Original route was PUT /forgotpassword/:email, but controller uses req.body.email.
// Using PUT /forgotpassword and expecting email in body for consistency with controller logic from original code.
// If you must use the param route PUT /forgotpassword/:email, update the controller accordingly.
adminRouter.post("/forgotpassword", forgotPassword); // Changed to POST expecting body


export default adminRouter;