import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">⚕</span>
            </div>
            <span className="font-bold text-lg text-gray-900">OPD Queue</span>
          </Link>

          {/* Center Navigation */}
          {user && (
            <div className="hidden md:flex space-x-1">
              {user.role === 'patient' && (
                <>
                  <NavLink to="/patient/dashboard" isActive={isActive('/patient/dashboard')} label="Dashboard" />
                  <NavLink to="/patient/history" isActive={isActive('/patient/history')} label="History" />
                </>
              )}
              {user.role === 'doctor' && (
                <>
                  <NavLink to="/doctor/dashboard" isActive={isActive('/doctor/dashboard')} label="Queue" />
                  <NavLink to="/doctor/audit" isActive={isActive('/doctor/audit')} label="Audit" />
                </>
              )}
              {user.role === 'admin' && (
                <>
                  <NavLink to="/admin/dashboard" isActive={isActive('/admin/dashboard')} label="Dashboard" />
                  <NavLink to="/admin/doctors" isActive={isActive('/admin/doctors')} label="Doctors" />
                  <NavLink to="/admin/audit" isActive={isActive('/admin/audit')} label="Audit Logs" />
                  <NavLink to="/admin/queues" isActive={isActive('/admin/queues')} label="Queues" />
                </>
              )}
            </div>
          )}

          {/* Right Side */}
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link to="/" className="text-blue-600 hover:text-blue-700 font-medium">
                Home
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

const NavLink = ({ to, isActive, label }) => (
  <Link
    to={to}
    className={`px-3 py-2 rounded-md text-sm font-medium transition ${
      isActive
        ? 'bg-blue-100 text-blue-700'
        : 'text-gray-700 hover:bg-gray-100'
    }`}
  >
    {label}
  </Link>
);

export default Navbar;
