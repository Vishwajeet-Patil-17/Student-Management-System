const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// 1. Connect to MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)
  .then(() => 
  {
    console.log('MongoDB connected successfully!');
    seedAdmin(); // Run seeder
  }).catch(err => console.error('Database connection error:', err));

// 2. Define Blueprints (Schemas)
const AdminSchema = new mongoose.Schema
({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});
const Admin = mongoose.model('Admin', AdminSchema);

const CounterSchema = new mongoose.Schema
({
  id: { type: String, required: true, unique: true },
  seq: { type: Number, default: 1000 }
});
const Counter = mongoose.model('Counter', CounterSchema);

const StudentSchema = new mongoose.Schema
({
  studentId: { type: String, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  department: { type: String, required: true },
  year: { type: String, required: true },
  semester: { type: Number, required: true },
  gender: { type: String, required: true },
  dob: { type: Date, required: true },
  address: { type: String, required: true },
  status: { type: String, default: 'Active' }
}, { timestamps: true });

// Pre-save hook to auto-generate studentId (STU1001, STU1002...)
StudentSchema.pre('save', async function () 
{
  if (!this.studentId) 
    {
    const counter = await Counter.findOneAndUpdate
    (
      { id: 'studentId' },
      { $inc: { seq: 1 } },
      { returnDocument: 'after', upsert: true }
    );
    this.studentId = `STU${counter.seq}`;
  }
});
const Student = mongoose.model('Student', StudentSchema);

// 3. Admin Creator Seeder
const seedAdmin = async () => 
  {
  try 
  {
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) 
    {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await new Admin({ username: 'admin', password: hashedPassword }).save();
      console.log('Default admin created: admin / admin123');
    } 
    else 
    {
      console.log('Admin already exists. Skipping seeding.');
    }
  } 
  catch (err) 
  {
    console.error('Error seeding admin:', err);
  }
};

module.exports = { Admin, Student };