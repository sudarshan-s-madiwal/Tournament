// src/controllers/AdminController.js
import bcrypt from "bcrypt";
import nodemailer from "nodemailer"; // Required for forgot password
import Admin from "../models/Admin.js";

// NOTE: In a real app, these admin routes SHOULD be protected by authentication/authorization middleware.

export const registerAdmin = async (req, res) => {
  try {
    const { adminEmail, adminPassword, adminRole } = req.body; // adminRole might be missing, handled below

    if (await Admin.findOne({ adminEmail })) {
      return res.status(400).json({ message: "Admin already exists" });
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    // Create and save the new Admin
    const newAdmin = new Admin({
      ...req.body, // Includes adminName, adminEmail etc.
      adminPassword: hashedPassword,
      adminRole: adminRole || "ADMIN", // Defaults to ADMIN if not provided
    });

    await newAdmin.save();

    // Do NOT send the password or hash in the response
    res.status(201).json({
      message: "Admin registered successfully",
      admin: {
          _id: newAdmin._id,
          adminName: newAdmin.adminName,
          adminEmail: newAdmin.adminEmail,
          adminRole: newAdmin.adminRole,
      }
    });
  } catch (error) {
    console.error("Admin registration error:", error);
    res.status(500).json({ message: "Server error during registration" });
  }
};

/** GET ALL ADMINS (Admin Only - requires auth middleware in real app) */
export const findAllAdmin = async (req, res) => {
  try {
    // Find all admins, exclude password field
    const admins = await Admin.find().select('-adminPassword');
    res.status(200).json(admins);
  } catch (error) {
    console.error("Error in finding Admin:", error);
    res.status(500).json({ message: "Server error while fetching Admin" });
  }
};

/** LOGIN ADMIN */
export const loginAdmin = async (req, res) => {
  try {
    const { adminEmail, adminPassword } = req.body;

    const admin = await Admin.findOne({ adminEmail });

    if (!admin) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isPasswordValid = await bcrypt.compare(adminPassword, admin.adminPassword);

    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Successful login - Do NOT send the password hash
    res.status(200).json({
      message: "Login successful",
      admin: {
        _id: admin._id,
        adminName: admin.adminName,
        adminEmail: admin.adminEmail,
        adminRole: admin.adminRole,
      },
      // In a real app, you would typically generate and return a JWT token here
    });
  } catch (error) {
    console.error("Error during admin login:", error);
    res.status(500).json({ message: "Server error during login" });
  }
};

/** CHANGE PASSWORD (Admin Only - requires auth middleware in real app) */
export const changePassword = async (req, res) => {
  try {
    const { adminId } = req.params;
    const { oldPassword, newPassword } = req.body;

    const admin = await Admin.findById(adminId);

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    // In a real app, you'd add checks here to ensure the logged-in admin matches adminId
    // or if the logged-in admin has permission to change other admins' passwords.

    const isOldPasswordValid = await bcrypt.compare(oldPassword, admin.adminPassword);

    if (!isOldPasswordValid) {
      return res.status(400).json({ message: "Old password is incorrect" });
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    admin.adminPassword = hashedNewPassword;
    await admin.save();

    res.status(200).json({ message: "Password updated successfully" });
  } catch (error) {
    console.error("Error updating password:", error);
    res.status(500).json({ message: "Server error during password change" });
  }
};

/** UPDATE ADMIN DETAILS (Admin Only - requires auth middleware in real app) */
export const updateAdmin = async (req, res) => {
  try {
    const { adminId } = req.params;
    // Destructure to prevent sensitive fields like adminPassword from being updated directly
    const { adminName, adminEmail, adminRole } = req.body;

    // In a real app, ensure the logged-in admin has permission to update this admin.

    const updatedData = { adminName, adminEmail, adminRole };

    const admin = await Admin.findByIdAndUpdate(adminId, updatedData, { new: true, runValidators: true }).select('-adminPassword'); // Exclude password from returned doc

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    res.status(200).json({ message: "Admin updated successfully", admin });
  } catch (error) {
    console.error("Error updating admin:", error);
     // Check for specific Mongoose errors (like duplicate unique email)
     if (error.code === 11000) {
        return res.status(400).json({ message: "Email already exists" });
      }
    res.status(500).json({ message: error.message || "Server error during admin update" });
  }
};


/** FORGOT PASSWORD - SEND TEMP PASSWORD (Admin Only - requires auth middleware in real app) */
// NOTE: The original route for this was PUT /forgotpassword/:email, but the controller
// used req.body.email. This code uses req.body.email as per the controller logic,
// assuming the route should be POST /forgotpassword. If the route MUST be PUT /forgotpassword/:email,
// change `req.body.email` to `req.params.email` here. POST with body is more standard.
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body; // Assuming email is in the request body

    const admin = await Admin.findOne({ adminEmail: email }); // Corrected search field to adminEmail

    if (!admin) {
      return res.status(404).json({ message: "Admin not found with this email" });
    }

    // Generate a secure temporary password (simple example, consider better methods)
    const tempPassword = Math.random().toString(36).slice(-8);

    // Hash the temporary password before saving
    const hashedTempPassword = await bcrypt.hash(tempPassword, 10);

    // Update admin's password with the hashed temporary password
    admin.adminPassword = hashedTempPassword;
    await admin.save();

    // Send the temporary password via email
    // NOTE: Nodemailer setup requires configuration (user, pass, service etc.)
    // Ensure process.env.EMAIL and process.env.EMAIL_PASSWORD are set.
    await sendTempPasswordEmail(admin, tempPassword);

    res.status(200).json({ message: "Temporary password sent to email" });
  } catch (error) {
    console.error("Error in forgot password:", error);
     // Be careful not to expose too much error info in production
    res.status(500).json({ message: "Server error during forgot password process" });
  }
};

// Helper function to send email (Requires Nodemailer setup)
const sendTempPasswordEmail = async (admin, tempPassword) => {
  // Replace with your actual email sending logic
  // This requires configuring a Nodemailer transporter
  console.log(`Attempting to send temp password email to ${admin.adminEmail}`);
  console.log(`Temp Password: ${tempPassword}`); // Log for debugging, DON'T do this in production

  try {
    // Configure your transporter (Example using Gmail - less secure, use app passwords)
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL, // Your Gmail address
        pass: process.env.EMAIL_PASSWORD, // Your Gmail App Password or regular password (less secure)
      },
      // Add tls/requireTLS options if needed for production
    });

    const mailOptions = {
      from: process.env.EMAIL, // Sender address
      to: admin.adminEmail,    // List of receivers
      subject: "Temporary Password for Your Account", // Subject line
      html: `
        <p>Hello ${admin.adminName},</p>
        <p>We received a request to reset your password. Your temporary password is:</p>
        <h3 style="color: blue;">${tempPassword}</h3>
        <p>Please log in with this temporary password and change it immediately.</p>
        <p>If you did not request a password reset, please ignore this email.</p>
        <p>Best regards,<br>Your Application Team</p>
      `, // html body
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent: %s", info.messageId);

  } catch (error) {
    console.error("Error sending temp password email:", error);
    // Depending on requirements, you might want to alert monitoring here
    // Throwing the error here would cause the forgotPassword API route to return a 500
    throw new Error("Failed to send temporary password email.");
  }
};