import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/common/Navbar';

// Pages
import Home from './pages/Home';
import PatientDashboard from './pages/patient/PatientDashboard';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import PublicDisplay from './pages/public/PublicDisplay';
import NotFound from './pages/NotFound';

// Auth Pages (to be created)
import PatientLogin from './pages/auth/PatientLogin';
import DoctorLogin from './pages/auth/DoctorLogin';
import AdminLogin from './pages/auth/AdminLogin';

// Admin Sub-Pages
import DoctorManagement from './pages/admin/DoctorManagement';
import AuditLogs from './pages/admin/AuditLogs';
import QueueMonitoring from './pages/admin/QueueMonitoring';


const App = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load user from localStorage or API
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        console.error('Failed to parse stored user:', err);
      }
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData, jwtToken) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    if (jwtToken) {
      localStorage.setItem('token', jwtToken);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <Router>
      <Navbar user={user} onLogout={handleLogout} />
      
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/public-display" element={<PublicDisplay />} />

        {/* Auth Routes */}
        <Route
          path="/patient/login"
          element={user?.role === 'patient' ? <Navigate to="/patient/dashboard" /> : <PatientLogin onLogin={handleLogin} />}
        />
        <Route
          path="/doctor/login"
          element={user?.role === 'doctor' ? <Navigate to="/doctor/dashboard" /> : <DoctorLogin onLogin={handleLogin} />}
        />
        <Route
          path="/admin/login"
          element={user?.role === 'admin' ? <Navigate to="/admin/dashboard" /> : <AdminLogin onLogin={handleLogin} />}
        />

        {/* Protected Routes */}
        <Route
          path="/patient/dashboard"
          element={user?.role === 'patient' ? <PatientDashboard /> : <Navigate to="/patient/login" />}
        />
        <Route
          path="/doctor/dashboard"
          element={user?.role === 'doctor' ? <DoctorDashboard /> : <Navigate to="/doctor/login" />}
        />
        <Route
          path="/admin/dashboard"
          element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/admin/login" />}
        />
        <Route
          path="/admin/doctors"
          element={user?.role === 'admin' ? <DoctorManagement /> : <Navigate to="/admin/login" />}
        />
        <Route
          path="/admin/audit"
          element={user?.role === 'admin' ? <AuditLogs /> : <Navigate to="/admin/login" />}
        />
        <Route
          path="/admin/queues"
          element={user?.role === 'admin' ? <QueueMonitoring /> : <Navigate to="/admin/login" />}
        />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
};

export default App;
