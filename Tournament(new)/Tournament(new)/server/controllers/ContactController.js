// controllers/contactController.js

import Contact from "../models/Conatact.js";

/**
 * @desc    Create a new contact inquiry
 * @route   POST /api/contacts
 * @access  Public
 */
export const createContact = async (req, res) => {
  try {
    // Data comes from req.body. This REQUIRES express.json() middleware to be used in server.js
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const newContact = await Contact.create({ name, email, subject, message });
    res.status(201).json({ success: true, data: newContact });

  } catch (error) {
    console.error("Error in createContact:", error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ success: false, message: messages.join('. ') });
    }
    res.status(500).json({ success: false, message: 'Server error creating contact' });
  }
};

/**
 * @desc    Get all contact inquiries (for admin dashboard)
 * @route   GET /api/contacts
 * @access  Private (should be protected later)
 */
export const getContacts = async (req, res) => {
  try {
    // This route requires the browser to be allowed via CORS middleware in server.js
    const contacts = await Contact.find().sort({ createdAt: -1 }); // Newest first
    res.status(200).json({
      success: true,
      count: contacts.length,
      data: contacts,
    });
  } catch (error) {
    console.error("Error in getContacts:", error);
    res.status(500).json({ success: false, message: 'Server error retrieving contacts' });
  }
};

/**
 * @desc    Delete a specific contact inquiry
 * @route   DELETE /api/contacts/:id
 * @access  Private (should be protected later)
 */
export const deleteContact = async (req, res) => {
  try {
    const contactId = req.params.id;

    const deletedContact = await Contact.findByIdAndDelete(contactId);

    if (!deletedContact) {
      return res.status(404).json({ success: false, message: 'Contact inquiry not found' });
    }

    res.status(200).json({ success: true, message: 'Contact inquiry deleted successfully' });

  } catch (error) {
    console.error("Error in deleteContact:", error);
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid contact ID format' });
    }
    res.status(500).json({ success: false, message: 'Server error deleting contact' });
  }
};