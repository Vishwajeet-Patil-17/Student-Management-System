import React, { useState, useEffect } from 'react';
import { API, Navbar } from './App';

const Dashboard = () => 
{
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => 
  {
    const fetchStats = async () => 
      {
      try 
      {
        const response = await API.get('/students/dashboard');
        setStats(response.data);
      }
      catch (err) 
      {
        alert('Failed to load dashboard stats');
      } 
      finally 
      {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading || !stats) 
    {
    return (
      <>
        <Navbar />
        <div className="container text-center mt-5">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-2 text-muted small">Loading statistics...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="container">
        <h2 className="mb-4">Dashboard Overview</h2>
        
        {/* Metric cards */}
        <div className="row g-3 mb-4">
          <div className="col-md-3">
            <div className="card p-3 shadow-sm border-start border-primary border-4">
              <span className="text-muted small fw-bold">Total Students</span>
              <h3 className="text-primary mt-1">{stats.totalStudents}</h3>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card p-3 shadow-sm border-start border-success border-4">
              <span className="text-muted small fw-bold">Active Students</span>
              <h3 className="text-success mt-1">{stats.activeStudents}</h3>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card p-3 shadow-sm border-start border-secondary border-4">
              <span className="text-muted small fw-bold">Graduated Students</span>
              <h3 className="text-secondary mt-1">{stats.graduatedStudents}</h3>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card p-3 shadow-sm border-start border-info border-4">
              <span className="text-muted small fw-bold">Departments</span>
              <h3 className="text-info mt-1">{stats.totalDepartments}</h3>
            </div>
          </div>
        </div>

        {/* Recently added table */}
        <div className="card shadow-sm">
          <div className="card-header bg-white py-3">
            <h5 className="mb-0 fw-bold">Recently Added Students</h5>
          </div>
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentStudents.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-3 text-muted">No students yet.</td>
                    </tr>
                  ) : (
                    stats.recentStudents.map(student => (
                      <tr key={student._id}>
                        <td className="fw-semibold text-primary">{student.studentId}</td>
                        <td className="fw-bold">{student.name}</td>
                        <td>{student.email}</td>
                        <td>{student.department}</td>
                        <td>
                          <span className={`badge ${student.status === 'Active' ? 'bg-success' : 'bg-secondary'}`}>
                            {student.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;