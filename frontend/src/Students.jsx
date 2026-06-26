import React, { useState, useEffect } from 'react';
import { API, Navbar } from './App';

const Students = () => 
  {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null); // Null = Adding mode, otherwise contains Student ID for Editing

  // 1. Initial Empty Form Template
  const initialFormState = 
  {
    name: '',
    email: '',
    phone: '',
    department: '',
    year: '1st',
    semester: 1,
    gender: 'Male',
    dob: '',
    address: '',
    status: 'Active'
  };

  // 2. Single Form State Object (replaces 10 individual state hooks)
  const [form, setForm] = useState(initialFormState);

  // 3. Load students list from backend
  const fetchStudents = async () => 
  {
    try 
    {
      const res = await API.get(`/students?search=${search}`);
      setStudents(res.data.students);
    } 
    catch (err) 
    {
      alert('Error fetching students');
    }
  };

  useEffect(() => 
  {
    fetchStudents();
  }, []);

  // 4. Update form state dynamically as user types
  const handleChange = (e) => 
  {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 5. Submit form data (Add or Edit)
  const handleSubmit = async (e) => 
  {
    e.preventDefault();

    // Custom Validation
    if (form.phone.length !== 10) 
    {
      alert('Phone number must be exactly 10 digits');
      return;
    }

    try 
    {
      if (editingId) 
      {
        // Edit Mode (PUT Request)
        await API.put(`/students/${editingId}`, form);
        alert('Student details updated successfully!');
      } 
      else 
      {
        // Add Mode (POST Request)
        await API.post('/students', form);
        alert('Student registered successfully!');
      }
      setForm(initialFormState); // Reset form inputs
      setEditingId(null);        // Exit edit mode
      fetchStudents();           // Reload table list
    } 
    catch (err) 
    {
      alert(err.response?.data?.message || 'Something went wrong');
    }
  };

  // 6. Enter Edit Mode and populate fields
  const handleEdit = (student) => 
    {
    setEditingId(student._id);
    setForm
    ({
      name: student.name,
      email: student.email,
      phone: student.phone,
      department: student.department,
      year: student.year,
      semester: student.semester,
      gender: student.gender,
      dob: student.dob ? student.dob.split('T')[0] : '', // Format date string for HTML date picker
      address: student.address,
      status: student.status
    });
  };

  // 7. Delete student record
  const handleDelete = async (id) => 
    {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try 
      {
        await API.delete(`/students/${id}`);
        alert('Student record deleted');
        fetchStudents();
      } 
      catch (err) 
      {
        alert('Failed to delete student');
      }
    }
  };

  return (
    <>
      <Navbar />
      <div className="container mt-4">
        <h2 className="mb-4">Student Management</h2>

        {/* Search Input */}
        <div className="row mb-4">
          <div className="col-md-6">
            <div className="input-group">
              <input 
                type="text" 
                className="form-control" 
                placeholder="Search by student name..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
              />
              <button className="btn btn-primary" onClick={fetchStudents}>Search</button>
            </div>
          </div>
        </div>

        {/* Split Screen Grid Layout */}
        <div className="row">
          
          {/* Left Column: Student List Table */}
          <div className="col-md-8">
            <h4 className="mb-3">Student List</h4>
            <table className="table table-bordered table-striped align-middle">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-4 text-muted">No students found.</td>
                  </tr>
                ) : (
                  students.map((student) => (
                    <tr key={student._id}>
                      <td className="fw-semibold">{student.studentId}</td>
                      <td>{student.name}</td>
                      <td>{student.email}</td>
                      <td>{student.department}</td>
                      <td>
                        <span className={`badge ${student.status === 'Active' ? 'bg-success' : 'bg-secondary'}`}>
                          {student.status}
                        </span>
                      </td>
                      <td>
                        <button className="btn btn-sm btn-warning me-2" onClick={() => handleEdit(student)}>Edit</button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(student._id)}>Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Right Column: Add / Edit Form Side-Panel */}
          <div className="col-md-4">
            <div className="border p-3 rounded bg-light">
              <h4 className="mb-3">{editingId ? 'Edit Student' : 'Add Student'}</h4>
              <form onSubmit={handleSubmit}>
                <div className="mb-2">
                  <label className="form-label small mb-1">Full Name</label>
                  <input type="text" name="name" className="form-control form-control-sm" value={form.name} onChange={handleChange} required />
                </div>
                <div className="mb-2">
                  <label className="form-label small mb-1">Email</label>
                  <input type="email" name="email" className="form-control form-control-sm" value={form.email} onChange={handleChange} required />
                </div>
                <div className="mb-2">
                  <label className="form-label small mb-1">Phone Number</label>
                  <input type="tel" name="phone" className="form-control form-control-sm" placeholder="10-digit number" value={form.phone} onChange={handleChange} required />
                </div>
                <div className="mb-2">
                  <label className="form-label small mb-1">Department</label>
                  <input type="text" name="department" className="form-control form-control-sm" value={form.department} onChange={handleChange} required />
                </div>
                <div className="mb-2">
                  <label className="form-label small mb-1">Academic Year</label>
                  <select name="year" className="form-select form-select-sm" value={form.year} onChange={handleChange}>
                    <option value="1st">1st Year</option>
                    <option value="2nd">2nd Year</option>
                    <option value="3rd">3rd Year</option>
                    <option value="4th">4th Year</option>
                  </select>
                </div>
                <div className="mb-2">
                  <label className="form-label small mb-1">Semester (1-8)</label>
                  <input type="number" name="semester" className="form-control form-control-sm" min="1" max="8" value={form.semester} onChange={handleChange} required />
                </div>
                <div className="mb-2">
                  <label className="form-label small mb-1">Gender</label>
                  <select name="gender" className="form-select form-select-sm" value={form.gender} onChange={handleChange}>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="mb-2">
                  <label className="form-label small mb-1">Date of Birth</label>
                  <input type="date" name="dob" className="form-control form-control-sm" value={form.dob} onChange={handleChange} required />
                </div>
                <div className="mb-2">
                  <label className="form-label small mb-1">Address</label>
                  <textarea name="address" className="form-control form-control-sm" rows="2" value={form.address} onChange={handleChange} required />
                </div>
                {editingId && (
                  <div className="mb-3">
                    <label className="form-label small mb-1">Status</label>
                    <select name="status" className="form-select form-select-sm" value={form.status} onChange={handleChange}>
                      <option value="Active">Active</option>
                      <option value="Graduated">Graduated</option>
                    </select>
                  </div>
                )}
                
                <button type="submit" className="btn btn-success btn-sm w-100 mt-2">
                  {editingId ? 'Save Changes' : 'Submit'}
                </button>
                {editingId && (
                  <button type="button" className="btn btn-secondary btn-sm w-100 mt-1" onClick={() => { setForm(initialFormState); setEditingId(null); }}>
                    Cancel
                  </button>
                )}
              </form>
            </div>
          </div>
          
        </div>
      </div>
    </>
  );
};

export default Students;