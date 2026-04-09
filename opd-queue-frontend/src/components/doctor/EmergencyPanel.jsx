import React, { useState } from 'react';
import Card from '../common/Card';
import ActionButton from '../common/ActionButton';

const EmergencyPanel = ({ onApprove, onReject }) => {
  const [emergencyRequests] = useState([
    {
      id: 'emg_1',
      token: 'GEN-005',
      patient: 'Emergency Patient 1',
      reason: 'Acute chest pain',
      requestedAt: new Date(),
    },
  ]);

  if (emergencyRequests.length === 0) {
    return (
      <Card className="text-center py-8">
        <p className="text-gray-600">No emergency requests</p>
      </Card>
    );
  }

  return (
    <Card className="space-y-4">
      <h3 className="text-lg font-bold text-red-700 flex items-center space-x-2">
        <span>🚨</span>
        <span>Emergency Requests</span>
      </h3>

      <div className="space-y-3">
        {emergencyRequests.map((req) => (
          <div
            key={req.id}
            className="bg-red-50 border-2 border-red-300 p-4 rounded-lg space-y-3"
          >
            <div>
              <p className="font-bold text-red-700 text-lg">{req.token}</p>
              <p className="text-gray-900 font-semibold">{req.patient}</p>
              <p className="text-sm text-gray-700 mt-1">{req.reason}</p>
            </div>

            <div className="flex space-x-2">
              <ActionButton
                label="✓ Approve"
                variant="success"
                size="sm"
                fullWidth
                onClick={() => onApprove(req.id)}
              />
              <ActionButton
                label="✕ Reject"
                variant="danger"
                size="sm"
                fullWidth
                onClick={() => onReject(req.id)}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default EmergencyPanel;
