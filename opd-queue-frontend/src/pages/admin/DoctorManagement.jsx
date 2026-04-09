import React, { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import ActionButton from '../../components/common/ActionButton';
import { adminService } from '../../services/api';

const DoctorManagement = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDoctor, setNewDoctor] = useState({ name: '', email: '', password: '', department: 'GEN' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchDoctors = async () => {
    try {
      const data = await adminService.getDoctors();
      setDoctors(data);
    } catch (err) {
      console.error('Fetch doctors error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await adminService.addDoctor(newDoctor);
      setSuccess('Doctor added successfully!');
      setNewDoctor({ name: '', email: '', password: '', department: 'GEN' });
      setShowAddForm(false);
      await fetchDoctors();
    } catch (err) {
      setError(err.message || 'Failed to add doctor');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove ${name}? This action is logged.`)) return;
    try {
      await adminService.deleteDoctor(id);
      setSuccess(`${name} removed successfully.`);
      await fetchDoctors();
    } catch (err) {
      setError(err.message);
    }
  };

  const deptNames = { GEN: 'General Medicine', CAR: 'Cardiology', ORT: 'Orthopedics' };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Doctor Management</h1>
            <p className="text-gray-600 mt-2">Manage registered doctors and their queue assignments</p>
          </div>
          <ActionButton
            label="+ Add Doctor"
            variant="primary"
            size="md"
            onClick={() => setShowAddForm(!showAddForm)}
          />
        </div>

        {error && (
          <div className="mb-6 bg-red-50 text-red-700 p-4 rounded-lg border border-red-200">{error}</div>
        )}
        {success && (
          <div className="mb-6 bg-green-50 text-green-700 p-4 rounded-lg border border-green-200">{success}</div>
        )}

        {/* Add Doctor Form */}
        {showAddForm && (
          <Card className="mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Add New Doctor</h3>
            <form onSubmit={handleAddDoctor} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Full Name"
                value={newDoctor.name}
                onChange={(e) => setNewDoctor({ ...newDoctor, name: e.target.value })}
                required
                className="px-4 py-2 border border-gray-300 rounded-lg"
              />
              <input
                type="email"
                placeholder="Email"
                value={newDoctor.email}
                onChange={(e) => setNewDoctor({ ...newDoctor, email: e.target.value })}
                required
                className="px-4 py-2 border border-gray-300 rounded-lg"
              />
              <input
                type="password"
                placeholder="Password"
                value={newDoctor.password}
                onChange={(e) => setNewDoctor({ ...newDoctor, password: e.target.value })}
                required
                className="px-4 py-2 border border-gray-300 rounded-lg"
              />
              <select
                value={newDoctor.department}
                onChange={(e) => setNewDoctor({ ...newDoctor, department: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              >
                <option value="GEN">General Medicine</option>
                <option value="CAR">Cardiology</option>
                <option value="ORT">Orthopedics</option>
              </select>
              <div className="md:col-span-2">
                <ActionButton label="Save Doctor" variant="success" size="md" type="submit" />
              </div>
            </form>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doctor) => (
            <Card key={doctor.id} className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{doctor.name}</h3>
                  <p className="text-sm text-gray-600">{deptNames[doctor.department] || doctor.department}</p>
                  <p className="text-sm text-gray-500">{doctor.email}</p>
                </div>
                <StatusBadge status={doctor.status} size="sm" />
              </div>
              <div className="border-t border-gray-100 pt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-500">Total Served</p>
                  <p className="text-2xl font-bold text-blue-600">{doctor.total_served || 0}</p>
                </div>
                <div>
                  <p className="text-gray-500">Avg Time</p>
                  <p className="text-2xl font-bold text-green-600">{doctor.avg_consultation_time || 12}m</p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(doctor.id, doctor.name)}
                className="w-full text-center text-sm text-red-500 hover:text-red-700 py-2 border-t border-gray-100"
              >
                Remove Doctor
              </button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DoctorManagement;
