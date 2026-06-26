const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Admin } = require('./db');

// Admin Login: POST /api/auth/login
router.post('/login', async (req, res) => 
{
  try 
  {
    const { username, password } = req.body;
    if (!username || !password) 
    {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const admin = await Admin.findOne({ username });
    if (!admin || !(await bcrypt.compare(password, admin.password)))
    {
      return res.status(400).json({ message: 'Invalid username or password' });
    }

    // Sign JWT token
    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.status(200).json({ message: 'Login successful', token });
  } 
  catch (error) 
  {
    res.status(500).json({ message: error.message });
  }
});

// Admin Logout
router.post('/logout', (req, res) => 
{
  res.status(200).json({ message: 'Logged out successfully' });
});

module.exports = router;