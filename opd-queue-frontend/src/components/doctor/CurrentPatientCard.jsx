import React, { useState, useEffect } from 'react';
import { formatToken, formatDepartment } from '../../utils/formatters';
import Card from '../common/Card';
import ActionButton from '../common/ActionButton';

const CurrentPatientCard = ({ patient, onComplete, onSkip, onOverride }) => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!patient || patient.status !== 'being_served') return;

    const interval = setInterval(() => {
      setElapsed(e => e + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [patient]);

  const formatElapsed = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  if (!patient) {
    return (
      <Card highlighted className="text-center py-12">
        <p className="text-2xl font-bold text-gray-900">No Patient</p>
        <p className="text-gray-600 mt-2">Queue is empty</p>
      </Card>
    );
  }

  return (
    <Card highlighted className="space-y-6">
      {/* Token & Timer */}
      <div className="text-center space-y-4">
        <p className="text-gray-600 font-medium">{formatDepartment(patient.department)}</p>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg">
            <p className="text-gray-600 text-sm">Token</p>
            <p className="text-4xl font-bold text-blue-600 mt-2">{formatToken(patient.token)}</p>
          </div>
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-lg">
            <p className="text-gray-600 text-sm">Duration</p>
            <p className="text-4xl font-bold text-orange-600 mt-2">{formatElapsed(elapsed)}</p>
          </div>
        </div>
      </div>

      {/* Patient Info */}
      <div className="bg-gray-50 p-4 rounded-lg space-y-2">
        <div>
          <p className="text-gray-600 text-sm">Patient Name</p>
          <p className="text-xl font-bold text-gray-900">{patient.name}</p>
        </div>
        {patient.symptoms && (
          <div>
            <p className="text-gray-600 text-sm">Symptoms</p>
            <p className="text-gray-900">{patient.symptoms}</p>
          </div>
        )}
        {patient.phone && (
          <div>
            <p className="text-gray-600 text-sm">Phone</p>
            <p className="text-gray-900 font-mono">{patient.phone}</p>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="grid grid-cols-2 gap-3">
        <ActionButton
          label="✓ Complete"
          variant="success"
          size="lg"
          fullWidth
          onClick={onComplete}
        />
        <ActionButton
          label="⏭️ Skip"
          variant="warning"
          size="lg"
          fullWidth
          onClick={onSkip}
        />
      </div>

      {/* Secondary Actions */}
      <div>
        <ActionButton
          label="🚨 Emergency Override"
          variant="outline"
          size="md"
          fullWidth
          onClick={onOverride}
        />
      </div>
    </Card>
  );
};

export default CurrentPatientCard;
