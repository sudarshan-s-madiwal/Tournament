// routes/contactRoutes.js
import express from 'express';
import { createContact, getContacts, deleteContact } from '../controllers/ContactController.js'; // Ensure deleteContact is imported

const contactRoutes = express.Router();

// Route for submitting the contact form
contactRoutes.post('/', createContact);

// Route for fetching all contacts for the admin dashboard
contactRoutes.get('/', getContacts);

// Route for deleting a specific contact inquiry
contactRoutes.delete('/:id', deleteContact); // Add the DELETE route with the :id parameter

export default contactRoutes;