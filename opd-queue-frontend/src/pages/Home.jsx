import React from 'react';
import { Link } from 'react-router-dom';
import Card from '../components/common/Card';

const Home = () => {
  const deptNames = { GEN: 'General Medicine', CAR: 'Cardiology', ORT: 'Orthopedics' };

  const roleCards = [
    {
      role: 'patient',
      title: '👥 Patient',
      description: 'Check queue status, register for OPD',
      color: 'blue',
      link: '/patient/login',
    },
    {
      role: 'doctor',
      title: '👨‍⚕️ Doctor',
      description: 'Manage queue, serve patients',
      color: 'green',
      link: '/doctor/login',
    },
    {
      role: 'admin',
      title: '⚙️ Admin',
      description: 'System administration, audit logs',
      color: 'purple',
      link: '/admin/login',
    },
  ];

  const bgColors = {
    blue: 'from-blue-50 to-blue-100 hover:to-blue-200 border-blue-200',
    green: 'from-green-50 to-green-100 hover:to-green-200 border-green-200',
    purple: 'from-purple-50 to-purple-100 hover:to-purple-200 border-purple-200',
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <h1 className="text-5xl font-bold">🏥 OPD Queue Management</h1>
          <p className="text-xl text-blue-100">
            Transparent, Fair, and Secure Patient Queue System
          </p>
          <p className="text-blue-100">
            Powered by Cryptographic Audit Chains
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* System Status */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
            <div className="text-center">
              <p className="text-4xl mb-2">🔒</p>
              <p className="text-gray-600 text-sm">Audit Security</p>
              <p className="text-lg font-bold text-gray-900 mt-2">SHA-256 Chain</p>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <div className="text-center">
              <p className="text-4xl mb-2">👨‍⚕️</p>
              <p className="text-gray-600 text-sm">Departments</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">3</p>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <div className="text-center">
              <p className="text-4xl mb-2">✅</p>
              <p className="text-gray-600 text-sm">System Status</p>
              <p className="text-lg font-bold text-green-700 mt-2">🟢 Online</p>
            </div>
          </Card>
        </div>

        {/* Role Selection */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            Select Your Role
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {roleCards.map((card) => (
              <Link
                key={card.role}
                to={card.link}
                className={`
                  bg-gradient-to-br ${bgColors[card.color]} 
                  rounded-xl p-8 border-2 
                  transition-all hover:shadow-lg hover:scale-105
                  cursor-pointer
                `}
              >
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{card.title}</h3>
                <p className="text-gray-700">{card.description}</p>
                <div className="mt-4 text-sm font-semibold text-blue-600">
                  Login &rarr;
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Departments */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Departments</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.entries(deptNames).map(([code, name]) => (
              <Card key={code} className="space-y-4">
                <h3 className="text-lg font-bold text-gray-900">{name}</h3>
                <div className="space-y-2 bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">Department Code: <span className="font-bold text-blue-600">{code}</span></p>
                  <p className="text-sm text-gray-600">Login as a patient to see live queue status</p>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Features */}
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-8 border border-blue-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Why Use OPD Queue?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex space-x-4">
              <span className="text-3xl">🔒</span>
              <div>
                <p className="font-bold text-gray-900">Secure & Transparent</p>
                <p className="text-gray-700 text-sm">Cryptographic audit chains ensure all actions are tamper-proof and verifiable.</p>
              </div>
            </div>
            <div className="flex space-x-4">
              <span className="text-3xl">⚖️</span>
              <div>
                <p className="font-bold text-gray-900">Fair & Equitable</p>
                <p className="text-gray-700 text-sm">FIFO queue management with audit trail prevents any manipulation.</p>
              </div>
            </div>
            <div className="flex space-x-4">
              <span className="text-3xl">📊</span>
              <div>
                <p className="font-bold text-gray-900">Real-time Visibility</p>
                <p className="text-gray-700 text-sm">Patients know their queue position and estimated waiting time.</p>
              </div>
            </div>
            <div className="flex space-x-4">
              <span className="text-3xl">✅</span>
              <div>
                <p className="font-bold text-gray-900">Accountability</p>
                <p className="text-gray-700 text-sm">Every action is logged and can be audited by administrators.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-900 text-white py-8 mt-16">
        <div className="max-w-4xl mx-auto text-center space-y-2">
          <p className="font-semibold">OPD Queue Management System</p>
          <p className="text-gray-400 text-sm">A cryptographically secure, transparent hospital queue management solution</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
