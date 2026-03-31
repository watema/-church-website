const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config({ path: './config.env' });

const app = express();
const pool = require('./database');

const PORT = process.env.PORT || 3002;

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later.'
});

app.use(helmet());
app.use(limiter);
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use(express.static('.'));

app.get("/members", (req, res) => {
  res.json({
    message: "Church members endpoint working",
    data: []
  });
});

// Helper function to generate transaction ID
const generateTransactionId = () => {
  return 'DON-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
};

// Contact form endpoint
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    
    const result = await pool.query(
      'INSERT INTO contacts (name, email, phone, subject, message) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [name, email, phone, subject, message]
    );
    
    res.status(201).json({ success: true, message: 'Contact form submitted successfully' });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// User registration endpoint
app.post('/api/register', async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, address } = req.body;
    
    // Check if user already exists
    const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }
    
    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    const result = await pool.query(
      `INSERT INTO users (first_name, last_name, email, phone, password, address_street, address_city, address_state, address_zipcode) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id, first_name, last_name, email`,
      [firstName, lastName, email, phone, hashedPassword, address?.street, address?.city, address?.state, address?.zipCode]
    );
    
    res.status(201).json({ success: true, message: 'Registration successful' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// User login endpoint
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const result = await pool.query('SELECT id, first_name, last_name, email, password, membership_status FROM users WHERE email = $1', [email]);
    
    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
    
    res.status(200).json({ 
      success: true, 
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        membershipStatus: user.membership_status
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Prayer request endpoint
app.post('/api/prayer-request', async (req, res) => {
  try {
    const { name, email, phone, request, category, isAnonymous, isPublic } = req.body;
    
    const result = await pool.query(
      'INSERT INTO prayer_requests (name, email, phone, request, category, is_anonymous, is_public) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [isAnonymous ? 'Anonymous' : name, email, phone, request, category, isAnonymous, isPublic]
    );
    
    res.status(201).json({ success: true, message: 'Prayer request submitted successfully' });
  } catch (error) {
    console.error('Prayer request error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Donation endpoint
app.post('/api/donate', async (req, res) => {
  try {
    const { donorName, email, phone, amount, currency, donationType, paymentMethod, frequency, isAnonymous, notes } = req.body;
    
    const transactionId = generateTransactionId();
    
    const result = await pool.query(
      `INSERT INTO donations (donor_name, email, phone, amount, currency, donation_type, payment_method, frequency, is_anonymous, notes, transaction_id, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
      [isAnonymous ? 'Anonymous' : donorName, email, phone, amount, currency || 'USD', donationType, paymentMethod, frequency, isAnonymous, notes, transactionId, 'completed']
    );
    
    res.status(201).json({ success: true, message: 'Donation processed successfully', donationId: result.rows[0].id });
  } catch (error) {
    console.error('Donation error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get events endpoint
app.get('/api/events', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM events WHERE is_active = true ORDER BY event_date ASC');
    res.status(200).json({ success: true, events: result.rows });
  } catch (error) {
    console.error('Events fetch error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Event registration endpoint
app.post('/api/events/:eventId/register', async (req, res) => {
  try {
    const { eventId } = req.params;
    const { userId, name, email, phone, specialRequirements } = req.body;
    
    // Check if event exists and has space
    const eventResult = await pool.query('SELECT * FROM events WHERE id = $1 AND is_active = true', [eventId]);
    if (eventResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    
    const event = eventResult.rows[0];
    if (event.max_attendees && event.current_attendees >= event.max_attendees) {
      return res.status(400).json({ success: false, message: 'Event is fully booked' });
    }
    
    // Check if already registered
    const existingRegistration = await pool.query('SELECT id FROM event_registrations WHERE event_id = $1 AND user_id = $2', [eventId, userId]);
    if (existingRegistration.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'Already registered for this event' });
    }
    
    // Register for event
    await pool.query('BEGIN');
    try {
      await pool.query(
        'INSERT INTO event_registrations (event_id, user_id, name, email, phone, special_requirements) VALUES ($1, $2, $3, $4, $5, $6)',
        [eventId, userId, name, email, phone, specialRequirements]
      );
      
      await pool.query('UPDATE events SET current_attendees = current_attendees + 1 WHERE id = $1', [eventId]);
      await pool.query('COMMIT');
      
      res.status(201).json({ success: true, message: 'Event registration successful' });
    } catch (error) {
      await pool.query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    console.error('Event registration error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Admin endpoints
app.get('/api/admin/contacts', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM contacts ORDER BY created_at DESC');
    res.status(200).json({ success: true, contacts: result.rows });
  } catch (error) {
    console.error('Admin contacts error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/prayer-requests', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM prayer_requests ORDER BY created_at DESC');
    res.status(200).json({ success: true, requests: result.rows });
  } catch (error) {
    console.error('Admin prayer requests error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/donations', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM donations ORDER BY created_at DESC');
    res.status(200).json({ success: true, donations: result.rows });
  } catch (error) {
    console.error('Admin donations error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/event-registrations', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT er.*, e.title, e.event_date, e.location 
      FROM event_registrations er 
      LEFT JOIN events e ON er.event_id = e.id 
      ORDER BY er.created_at DESC
    `);
    res.status(200).json({ success: true, registrations: result.rows });
  } catch (error) {
    console.error('Admin event registrations error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/admin', (req, res) => {
  res.sendFile('admin.html', { root: '.' });
});

app.get('*', (req, res) => {
  res.sendFile('ind.html', { root: '.' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT} to view the website`);
});
