const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config({ path: './config.env' });

const app = express();
app.get("/members", (req, res) => {
  res.json({
    message: "Church members endpoint working",
    data: []
  });
});

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/church_website';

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

mongoose.connect(MONGODB_URI)
.then(() => console.log('Connected to MongoDB'))
.catch(err => console.error('MongoDB connection error:', err));

const User = require('./models/User');
const Contact = require('./models/Contact');
const { Event, EventRegistration } = require('./models/Event');
const PrayerRequest = require('./models/PrayerRequest');
const Donation = require('./models/Donation');

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    
    const contact = new Contact({
      name,
      email,
      phone,
      subject,
      message
    });
    
    await contact.save();
    res.status(201).json({ success: true, message: 'Contact form submitted successfully' });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/register', async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, address } = req.body;
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }
    
    const user = new User({
      firstName,
      lastName,
      email,
      phone,
      password,
      address
    });
    
    await user.save();
    res.status(201).json({ success: true, message: 'Registration successful' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
    
    res.status(200).json({ 
      success: true, 
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        membershipStatus: user.membershipStatus
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/prayer-request', async (req, res) => {
  try {
    const { name, email, phone, request, category, isAnonymous, isPublic } = req.body;
    
    const prayerRequest = new PrayerRequest({
      name: isAnonymous ? 'Anonymous' : name,
      email,
      phone,
      request,
      category,
      isAnonymous,
      isPublic
    });
    
    await prayerRequest.save();
    res.status(201).json({ success: true, message: 'Prayer request submitted successfully' });
  } catch (error) {
    console.error('Prayer request error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/donate', async (req, res) => {
  try {
    const { donorName, email, phone, amount, currency, donationType, paymentMethod, frequency, isAnonymous, notes } = req.body;
    
    const donation = new Donation({
      donorName: isAnonymous ? 'Anonymous' : donorName,
      email,
      phone,
      amount,
      currency,
      donationType,
      paymentMethod,
      frequency,
      isAnonymous,
      notes
    });
    
    await donation.save();
    res.status(201).json({ success: true, message: 'Donation processed successfully', donationId: donation._id });
  } catch (error) {
    console.error('Donation error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/events', async (req, res) => {
  try {
    const events = await Event.find({ isActive: true }).sort({ date: 1 });
    res.status(200).json({ success: true, events });
  } catch (error) {
    console.error('Events fetch error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/events/:eventId/register', async (req, res) => {
  try {
    const { eventId } = req.params;
    const { userId, name, email, phone, specialRequirements } = req.body;
    
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    
    if (event.maxAttendees && event.currentAttendees >= event.maxAttendees) {
      return res.status(400).json({ success: false, message: 'Event is fully booked' });
    }
    
    const existingRegistration = await EventRegistration.findOne({ eventId, userId });
    if (existingRegistration) {
      return res.status(400).json({ success: false, message: 'Already registered for this event' });
    }
    
    const registration = new EventRegistration({
      eventId,
      userId,
      name,
      email,
      phone,
      specialRequirements
    });
    
    await registration.save();
    
    event.currentAttendees += 1;
    await event.save();
    
    res.status(201).json({ success: true, message: 'Event registration successful' });
  } catch (error) {
    console.error('Event registration error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/contacts', async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, contacts });
  } catch (error) {
    console.error('Admin contacts error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/prayer-requests', async (req, res) => {
  try {
    const requests = await PrayerRequest.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, requests });
  } catch (error) {
    console.error('Admin prayer requests error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/donations', async (req, res) => {
  try {
    const donations = await Donation.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, donations });
  } catch (error) {
    console.error('Admin donations error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/event-registrations', async (req, res) => {
  try {
    const registrations = await EventRegistration.find()
      .populate('eventId', 'title date location')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, registrations });
  } catch (error) {
    console.error('Admin event registrations error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('*', (req, res) => {
  res.sendFile('ind.html', { root: '.' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT} to view the website`);
});
