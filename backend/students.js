const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { Student } = require('./db');

// 1. Simple Token Check Middleware
const checkAuth = (req, res, next) => 
{
  const authHeader = req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) 
  {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }
  try 
  {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.adminId = decoded.id;
    next();
  } 
  catch (error) 
  {
    res.status(401).json({ message: 'Invalid token.' });
  }
};

// Apply auth check to all routes below
router.use(checkAuth);

// 2. GET Dashboard Statistics
router.get('/dashboard', async (req, res) => 
{
  try 
  {
    const totalStudents = await Student.countDocuments();
    const activeStudents = await Student.countDocuments({ status: 'Active' });
    const graduatedStudents = await Student.countDocuments({ status: 'Graduated' });
    const recentStudents = await Student.find().sort({ createdAt: -1 }).limit(5);
    
    const depts = await Student.distinct('department');
    
    res.status(200).json({
    totalStudents, activeStudents, graduatedStudents, totalDepartments: depts.length, recentStudents});
  } 
  catch (error) 
  {
    res.status(500).json({ message: error.message });
  }
});

// 3. GET All Students (Simple Search by Name)
router.get('/', async (req, res) => 
{
  try 
  {
    const { search } = req.query;
    let query = {};
    if (search) 
    {
      query = { name: { $regex: search, $options: 'i' } };
    }
    const students = await Student.find(query).sort({ createdAt: -1 });
    res.status(200).json({ students });
  } 
  catch (error) 
  {
    res.status(500).json({ message: error.message });
  }
});

// 4. POST Add Student
router.post('/', async (req, res) => 
{
  try 
  {
    const emailExists = await Student.findOne({ email: req.body.email });
    if (emailExists) 
    {
      return res.status(400).json({ message: 'Email already exists' });
    }
    const student = new Student(req.body);
    await student.save();
    res.status(201).json({ message: 'Student added successfully', student });
  } 
  catch (error) 
  {
    res.status(500).json({ message: error.message });
  }
});

// 5. PUT Edit Student
router.put('/:id', async (req, res) => 
{
  try 
  {
    const emailCheck = await Student.findOne({ email: req.body.email, _id: { $ne: req.params.id } });
    if (emailCheck) 
    {
      return res.status(400).json({ message: 'Email already exists' });
    }
    const updated = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ message: 'Updated successfully', student: updated });
  } 
  catch (error) 
  {
    res.status(500).json({ message: error.message });
  }
});

// 6. DELETE Student
router.delete('/:id', async (req, res) => 
{
  try 
  {
    await Student.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Deleted successfully' });
  } 
  catch (error) 
  {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;