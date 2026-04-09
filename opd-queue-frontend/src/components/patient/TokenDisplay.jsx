import React from 'react';
import { formatToken, formatDepartment, formatTime } from '../../utils/formatters';
import StatusBadge from '../common/StatusBadge';
import Card from '../common/Card';

const TokenDisplay = ({ patient }) => {
  if (!patient) {
    return (
      <Card highlighted className="text-center py-12">
        <p className="text-gray-500 text-lg">No active token</p>
        <p className="text-gray-400 text-sm mt-2">Register for OPD to get a token</p>
      </Card>
    );
  }

  return (
    <Card highlighted className="text-center space-y-4">
      <p className="text-gray-600 font-medium">{formatDepartment(patient.department)}</p>
      <div className="my-6">
        <p className="text-6xl font-bold text-blue-600 tracking-wider">{formatToken(patient.token)}</p>
      </div>
      <div className="flex justify-center">
        <StatusBadge status={patient.status} size="lg" />
      </div>
      <div className="text-sm text-gray-600">
        <p>Registered: {formatTime(patient.registeredAt)}</p>
      </div>
    </Card>
  );
};

export default TokenDisplay;
