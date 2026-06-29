const express = require('express');
const cors = require('cors');

require('dotenv').config();

// Initialize database connection (this automatically seeds the admin too)
require('./db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./auth'));
app.use('/api/students', require('./students'));

// Test route
app.get('/', (req, res) => 
{
  res.send('MERN Student Management System API is running...');
});

// Port configuration
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => 
{
  console.log(`Server is running on port ${PORT}`);
});
