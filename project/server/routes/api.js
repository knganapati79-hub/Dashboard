const express = require('express');
const router = express.Router();
const Database = require('../database');

const db = new Database();

// Validation middleware
const validateContact = (req, res, next) => {
  const { name, email, message } = req.body;
  
  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      message: 'Name, email, and message are required'
    });
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address'
    });
  }
  
  next();
};

const validateEmail = (req, res, next) => {
  const { email } = req.body;
  
  if (!email) {
    return res.status(400).json({
      success: false,
      message: 'Email is required'
    });
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address'
    });
  }
  
  next();
};

// Contact form endpoint
router.post('/contact', validateContact, async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    
    const result = await db.addContact(name, email, subject || '', message);
    
    res.json({
      success: true,
      message: 'Contact form submitted successfully',
      data: result
    });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit contact form'
    });
  }
});

// Get all contacts (admin endpoint)
router.get('/contacts', async (req, res) => {
  try {
    const contacts = await db.getAllContacts();
    res.json({
      success: true,
      data: contacts
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve contacts'
    });
  }
});

// Newsletter subscription endpoint
router.post('/newsletter', validateEmail, async (req, res) => {
  try {
    const { email } = req.body;
    
    const result = await db.addNewsletterSubscription(email);
    
    res.json({
      success: true,
      message: 'Successfully subscribed to newsletter',
      data: result
    });
  } catch (error) {
    if (error.message === 'Email already subscribed') {
      res.status(409).json({
        success: false,
        message: 'Email is already subscribed to our newsletter'
      });
    } else {
      console.error('Newsletter subscription error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to subscribe to newsletter'
      });
    }
  }
});

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;