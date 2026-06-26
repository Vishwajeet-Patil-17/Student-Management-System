import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Login from './Login';
import Dashboard from './Dashboard';
import Students from './Students';

// 1. Central API Configuration
export const API = axios.create
({
  baseURL: 'http://localhost:5000/api'
});

// Auto-attach JWT Token to every request headers
API.interceptors.request.use((config) => 
{
  const token = localStorage.getItem('token');
  if (token) 
  {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 2. Reusable Header Navigation
export const Navbar = () => 
{
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary mb-4 shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/dashboard">🎓 StudentPortal</Link>
        <div className="collapse navbar-collapse d-flex justify-content-between" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item"><Link className="nav-link fw-semibold" to="/dashboard">Dashboard</Link></li>
            <li className="nav-item"><Link className="nav-link fw-semibold" to="/students">Manage Students</Link></li>
          </ul>
          <button className="btn btn-outline-light btn-sm fw-semibold" onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </nav>
  );
};

// 3. Security Router Guard
const ProtectedRoute = ({ children }) => 
{
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
};

// 4. Main App Routing
function App() 
{
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/students" element={<ProtectedRoute><Students /></ProtectedRoute>} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;