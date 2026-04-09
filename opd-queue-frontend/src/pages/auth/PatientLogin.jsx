import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/common/Card';
import ActionButton from '../../components/common/ActionButton';
import { patientService } from '../../services/api';

const PatientLogin = ({ onLogin }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('phone');
  const [isSignup, setIsSignup] = useState(false);
  const [formData, setFormData] = useState({
    aadhaar: '',
    phone: '',
    tempId: '',
    password: '',
    name: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const loginData = { password: formData.password };
      if (activeTab === 'aadhaar') loginData.aadhaar = formData.aadhaar;
      else if (activeTab === 'phone') loginData.phone = formData.phone;
      else loginData.tempId = formData.tempId;

      const response = await patientService.login(loginData);

      onLogin(response.user, response.token);
      navigate('/patient/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const signupData = {
        name: formData.name,
        password: formData.password,
      };
      if (activeTab === 'aadhaar') signupData.aadhaar = formData.aadhaar;
      else if (activeTab === 'phone') signupData.phone = formData.phone;
      else signupData.tempId = formData.tempId;

      const response = await patientService.signup(signupData);

      onLogin(response.user, response.token);
      navigate('/patient/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-lg mb-4">
            <span className="text-white text-3xl">⚕</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">
            {isSignup ? 'Patient Registration' : 'Patient Login'}
          </h1>
          <p className="text-gray-600 mt-2">
            {isSignup ? 'Create your account' : 'Check your queue status'}
          </p>
        </div>

        <Card className="space-y-6">
          {/* Tabs */}
          <div className="flex space-x-4 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('phone')}
              className={`pb-3 font-medium transition ${
                activeTab === 'phone'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Phone
            </button>
            <button
              onClick={() => setActiveTab('aadhaar')}
              className={`pb-3 font-medium transition ${
                activeTab === 'aadhaar'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Aadhaar
            </button>
            <button
              onClick={() => setActiveTab('temp')}
              className={`pb-3 font-medium transition ${
                activeTab === 'temp'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Temp ID
            </button>
          </div>

          <form onSubmit={isSignup ? handleSignup : handleLogin} className="space-y-4">
            {/* Name field for signup */}
            {isSignup && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>
            )}

            {activeTab === 'phone' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter 10-digit phone number"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>
            )}

            {activeTab === 'aadhaar' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Aadhaar Number
                </label>
                <input
                  type="text"
                  name="aadhaar"
                  value={formData.aadhaar}
                  onChange={handleChange}
                  placeholder="Enter 12-digit Aadhaar number"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>
            )}

            {activeTab === 'temp' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Temporary ID
                </label>
                <input
                  type="text"
                  name="tempId"
                  value={formData.tempId}
                  onChange={handleChange}
                  placeholder="Enter temporary ID"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter password"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>

            {error && (
              <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm border border-red-200">
                {error}
              </div>
            )}

            <ActionButton
              label={isSignup ? 'Create Account' : 'Login'}
              variant="primary"
              size="lg"
              fullWidth
              type="submit"
              loading={loading}
            />
          </form>

          <div className="text-center text-sm text-gray-600">
            {isSignup ? (
              <>Already registered?{' '}
                <button onClick={() => { setIsSignup(false); setError(''); }} className="text-blue-600 font-semibold hover:underline">Login</button>
              </>
            ) : (
              <>First time?{' '}
                <button onClick={() => { setIsSignup(true); setError(''); }} className="text-blue-600 font-semibold hover:underline">Register here</button>
              </>
            )}
          </div>

          <div className="text-center text-xs text-gray-400">
            Demo: phone 9876543210 / password patient123
          </div>
        </Card>
      </div>
    </div>
  );
};

export default PatientLogin;
