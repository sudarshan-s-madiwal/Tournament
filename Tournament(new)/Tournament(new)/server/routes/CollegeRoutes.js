// src/routes/CollegeRoutes.js
import express from "express";
import {
  registerCollege,
  loginCollege,
  findAllColleges,
  findUnapprovedColleges,
  approveCollege,
  deleteCollege,
  findApprovedColleges,
} from "../controllers/CollegeController.js"; // Adjusted import path

const collegeRouter = express.Router();

// --- College Public Routes ---
// Route for colleges to register (anyone can access)
collegeRouter.post("/register", registerCollege);
// Route for colleges to login (requires approval) (anyone can access, but logic prevents login if not approved)
collegeRouter.post("/login", loginCollege);


// --- Admin Routes for Colleges ---
// (These routes SHOULD be protected by an Admin authentication middleware in a real app)
// Route for admin to get all colleges (approved or unapproved)
collegeRouter.get("/", findAllColleges);
// Route for admin to get list of colleges awaiting approval
collegeRouter.get("/unapproved", findUnapprovedColleges);
// Route for admin to approve a specific college
collegeRouter.put("/approve/:collegeId", approveCollege);
// Route for admin to delete a specific college
collegeRouter.delete("/:collegeId", deleteCollege);
collegeRouter.get("/approved", findApprovedColleges); // <<< This line adds the route
// Add other potential routes here (e.g., update college details, change password - if needed, but needs auth)
// collegeRouter.put("/:collegeId", updateCollege); // College admin specific update
// collegeRouter.put("/changePassword/:collegeId", changeCollegePassword); // College admin specific password change


export default collegeRouter;