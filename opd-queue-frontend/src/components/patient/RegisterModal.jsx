import React, { useState } from 'react';
import Modal from '../common/Modal';
import ActionButton from '../common/ActionButton';
import { DEPARTMENTS } from '../../utils/constants';
import { validateName } from '../../utils/validators';

const RegisterModal = ({ isOpen, onClose, onRegister }) => {
  const [formData, setFormData] = useState({
    name: '',
    department: 'GEN',
    symptoms: '',
    phone: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!validateName(formData.name)) {
      setError('Please enter a valid name (2-100 characters)');
      return;
    }

    if (formData.symptoms.trim().length < 2) {
      setError('Please describe your symptoms');
      return;
    }

    setLoading(true);
    try {
      await onRegister(formData);
      setFormData({ name: '', department: 'GEN', symptoms: '', phone: '' });
      onClose();
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Register for OPD" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Department */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
          <select
            name="department"
            value={formData.department}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
          >
            {Object.entries(DEPARTMENTS).map(([code, dept]) => (
              <option key={code} value={code}>
                {dept.name}
              </option>
            ))}
          </select>
        </div>

        {/* Symptoms */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Symptoms / Chief Complaint</label>
          <textarea
            name="symptoms"
            value={formData.symptoms}
            onChange={handleChange}
            placeholder="Describe your symptoms (e.g., Fever, Cough, Chest pain)"
            rows="3"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone (Optional)</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="10-digit phone number"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm border border-red-200">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="flex space-x-3 justify-end pt-4 border-t border-gray-200">
          <ActionButton
            label="Cancel"
            variant="secondary"
            onClick={onClose}
          />
          <ActionButton
            label="Register"
            variant="primary"
            type="submit"
            loading={loading}
            onClick={handleSubmit}
          />
        </div>
      </form>
    </Modal>
  );
};

export default RegisterModal;
