// src/controllers/CollegeController.js
import bcrypt from "bcrypt";
// import nodemailer from "nodemailer"; // Import if you add email sending for approval confirmation
import College from "../models/College.js"; // Import the College model
// Import mongoose to use mongoose.Types.ObjectId.isValid
import mongoose from "mongoose";


// NOTE: Admin actions on colleges SHOULD be protected by Admin authentication/authorization middleware.
// Non-admin actions (like getting all colleges or finding a specific approved college) might have different
// authentication/authorization requirements depending on your app's design.

// --- College Actions ---

/** REGISTER COLLEGE */
export const registerCollege = async (req, res) => {
  try {
    const { collegeName, collegeEmail, collegePassword } = req.body;

    // Validate required fields exist (basic check)
    if (!collegeName || !collegeEmail || !collegePassword) {
        return res.status(400).json({ message: "Missing required fields: collegeName, collegeEmail, and collegePassword are needed." });
    }

    // Check if college email already exists (case-insensitive check recommended in production)
    if (await College.findOne({ collegeEmail: collegeEmail.toLowerCase() })) { // Added toLowerCase for basic case-insensitivity
      return res.status(400).json({ message: "College with this email already exists" });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(collegePassword, 10);

    // Create and save the new College
    const newCollege = new College({
      collegeName,
      collegeEmail: collegeEmail.toLowerCase(), // Store email in lowercase
      collegePassword: hashedPassword,
      isApproved: false, // Explicitly set to false on registration
      // Add other fields from req.body if schema supports them
      // e.g., city: req.body.city, state: req.body.state
      // Assuming your College schema might have a 'role' field, set it here if needed
      // role: 'college' // If your College schema has a 'role' field
    });

    await newCollege.save();

    // Respond indicating success and pending approval
    // Do NOT send the password hash
    res.status(201).json({
      message: "College registered successfully. Awaiting admin approval before you can log in.",
      college: { // Return non-sensitive details
          _id: newCollege._id,
          collegeName: newCollege.collegeName,
          collegeEmail: newCollege.collegeEmail,
          isApproved: newCollege.isApproved, // Will be false
          // Add role here if you have a role field in your schema and it's populated on save
          // role: newCollege.role // If your College schema has a 'role' field populated after save
      },
    });

  } catch (error) {
    console.error("College registration error:", error);
    // Check for specific Mongoose errors (like duplicate unique email)
    if (error.code === 11000) { // Mongoose duplicate key error code
        return res.status(400).json({ message: "College with this email already exists" });
    }
    // Handle Mongoose validation errors (e.g., if required fields are missing based on schema)
    if (error.name === 'ValidationError') {
        return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: error.message || "Server error during college registration" });
  }
};

/** LOGIN COLLEGE */
export const loginCollege = async (req, res) => {
  try {
    const { collegeEmail, collegePassword } = req.body;

    // Validate required fields for login
    if (!collegeEmail || !collegePassword) {
        return res.status(400).json({ message: "Email and password are required." });
    }

    // Find the college by email (use toLowerCase for consistency)
    // Select the password explicitly as the schema might have it excluded by default
    const college = await College.findOne({ collegeEmail: collegeEmail.toLowerCase() }).select('+collegePassword');

    // Check if college exists
    if (!college) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Check if the college account is approved
    if (!college.isApproved) {
      // Use 403 Forbidden as the account exists but permission (approval) is denied
      return res.status(403).json({ message: "Account not approved yet. Please wait for admin approval." });
    }

    // Compare provided password with the stored hashed password
    const isPasswordValid = await bcrypt.compare(collegePassword, college.collegePassword);

    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Successful login - Do NOT send the password hash
    res.status(200).json({
      message: "College login successful",
      college: { // Return necessary college details (excluding password hash)
        _id: college._id, // Include the ID
        collegeName: college.collegeName,
        collegeEmail: college.collegeEmail,
        isApproved: college.isApproved, // Will be true here

        // --- FIX: Include the 'role' field with the value 'college' ---
        // This is crucial for the frontend to identify the user's role from localStorage
        role: 'college'
        // ----------------------------------------------------------

        // Include any other non-sensitive fields the frontend needs
        // e.g., contactNumber: college.contactNumber
      },
      // In a real application, you would typically generate and return a JWT token here
      // that contains the user's ID and role, which the frontend would save instead of the whole user object.
      // token: generateAuthToken(college._id, 'college')
    });

  } catch (error) {
    console.error("Error during college login:", error);
    res.status(500).json({ message: "Server error during college login" });
  }
};


// --- Admin Actions on Colleges ---
// (These routes SHOULD be protected by an Admin authentication middleware in a real app)

/** GET ALL COLLEGES (Admin Only - requires auth middleware) */
export const findAllColleges = async (req, res) => {
  try {
    // Find all colleges, exclude password field
    // If you have a 'role' field in schema and need it in the list, ensure it's included
    const colleges = await College.find().select('-collegePassword'); // Add +role if role is excluded by default
    res.status(200).json(colleges);
  } catch (error) {
    console.error("Error finding all colleges:", error);
    res.status(500).json({ message: "Server error while fetching all colleges" });
  }
};

/** GET UNAPPROVED COLLEGES (Admin Approval List - requires auth middleware) */
export const findUnapprovedColleges = async (req, res) => {
  try {
    // Find colleges where isApproved is false, exclude password field
    // If you have a 'role' field in schema and need it, ensure it's included
    const unapprovedColleges = await College.find({ isApproved: false }).select('-collegePassword'); // Add +role if role is excluded by default
    res.status(200).json(unapprovedColleges);
  } catch (error) {
    console.error("Error finding unapproved colleges:", error);
    res.status(500).json({ message: "Server error while fetching unapproved colleges" });
  }
};

/** GET APPROVED COLLEGES (Admin or potentially other roles - requires appropriate auth middleware) */
export const findApprovedColleges = async (req, res) => { // <<< NEW CONTROLLER
  try {
    // Find colleges where isApproved is true, exclude password field
    // If you have a 'role' field in schema and need it, ensure it's included
    const approvedColleges = await College.find({ isApproved: true }).select('-collegePassword'); // Add +role if role is excluded by default
    res.status(200).json(approvedColleges);
  } catch (error) {
    console.error("Error finding approved colleges:", error);
    res.status(500).json({ message: "Server error while fetching approved colleges" });
  }
};


/** APPROVE COLLEGE (Admin Only - requires auth middleware) */
export const approveCollege = async (req, res) => {
  try {
    const { collegeId } = req.params;

    // Basic validation for ObjectId format
     if (!mongoose.Types.ObjectId.isValid(collegeId)) {
         return res.status(400).json({ message: "Invalid College ID format" });
     }


    // Find the college by ID and update isApproved to true
    // Using findByIdAndUpdate for atomicity
    const college = await College.findByIdAndUpdate(
      collegeId,
      { isApproved: true },
      { new: true } // Return the updated document
    );

    // Check if college was found and updated
    if (!college) {
      return res.status(404).json({ message: "College not found" });
    }

    // Optional: Send an email to the college confirming approval
    // await sendApprovalEmail(college); // You would need to implement this function elsewhere

    // Return the updated college details, excluding password, but including role if applicable
    const approvedCollegeDetails = college.toObject(); // Convert Mongoose document to plain object
    delete approvedCollegeDetails.collegePassword; // Remove password field
    // If you have a 'role' field in schema, ensure it's included in the response object here if needed


    res.status(200).json({ message: "College approved successfully", college: approvedCollegeDetails });

  } catch (error) {
    console.error("Error approving college:", error);
    // Handle CastError specifically for ObjectId casting
     if (error.name === 'CastError' && error.kind === 'ObjectId') {
         return res.status(400).json({ message: "Invalid College ID format" });
     }
    res.status(500).json({ message: "Server error during college approval" });
  }
};

/** DELETE COLLEGE (Admin Only - requires auth middleware) */
export const deleteCollege = async (req, res) => {
  try {
    const { collegeId } = req.params;

    // Basic validation for ObjectId format
     if (!mongoose.Types.ObjectId.isValid(collegeId)) {
         return res.status(400).json({ message: "Invalid College ID format" });
     }


    // Find and delete the college by ID
    const college = await College.findByIdAndDelete(collegeId);

    // Check if college was found and deleted
    if (!college) {
      return res.status(404).json({ message: "College not found" });
    }

    // Return details of the deleted college (excluding password)
    const deletedCollegeDetails = college.toObject();
    delete deletedCollegeDetails.collegePassword;
    // If you have a 'role' field in schema, ensure it's included in the response object here if needed


    res.status(200).json({ message: "College deleted successfully", college: deletedCollegeDetails });

  } catch (error) {
    console.error("Error deleting college:", error);
    // Handle CastError specifically for ObjectId casting
     if (error.name === 'CastError' && error.kind === 'ObjectId') {
         return res.status(400).json({ message: "Invalid College ID format" });
     }
    res.status(500).json({ message: "Server error during college deletion" });
  }
};