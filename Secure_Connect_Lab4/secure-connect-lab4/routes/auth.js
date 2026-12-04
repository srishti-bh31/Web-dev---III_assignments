const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { ObjectId } = require('mongodb');
const { getDB } = require('../config/db');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const appEvents = require('../services/events');

const router = express.Router();

// Register a new user.
router.post('/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Username, email and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const users = getDB().collection('users');
    const existingUser = await users.findOne({ email: email.toLowerCase() });
    if (existingUser) return res.status(409).json({ message: 'Email already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      username,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'user',
      createdAt: new Date()
    };
    const result = await users.insertOne(user);
    appEvents.emit('userRegistered', user);

    return res.status(201).json({
      message: 'User registered successfully',
      user: { id: result.insertedId, username, email: user.email, role: user.role }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Signup failed' });
  }
});

// Login and receive a JWT.
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

    const user = await getDB().collection('users').findOne({ email: email.toLowerCase() });
    if (!user) return res.status(401).json({ message: 'Invalid email or password' });

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) return res.status(401).json({ message: 'Invalid email or password' });

    const token = jwt.sign(
      { userId: user._id.toString(), email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );
    return res.json({ message: 'Login successful', token });
  } catch (error) {
    return res.status(500).json({ message: 'Login failed' });
  }
});

// Example protected route.
router.get('/profile', authenticateToken, (req, res) => {
  res.json({ message: 'Protected profile accessed', user: req.user });
});

// Example role-based route. New signups are users by default.
router.get('/admin', authenticateToken, requireAdmin, async (req, res) => {
  const users = await getDB().collection('users')
    .find({}, { projection: { password: 0 } }).toArray();
  res.json({ message: 'Admin access granted', users });
});

module.exports = router;
