import React from 'react';
import { formatToken } from '../../utils/formatters';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';

const QueueListPanel = ({ patients = [] }) => {
  const waitingPatients = patients.filter(p => p.status === 'waiting');

  return (
    <Card className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-gray-900">Waiting Queue</h3>
        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
          {waitingPatients.length} waiting
        </span>
      </div>

      {waitingPatients.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No patients waiting</p>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {waitingPatients.map((patient, index) => (
            <div
              key={patient.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
            >
              <div className="flex-1">
                <p className="font-semibold text-gray-900">{formatToken(patient.token)}</p>
                <p className="text-sm text-gray-600">{patient.name}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">Position #{index + 1}</p>
                <StatusBadge status={patient.status} size="sm" />
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default QueueListPanel;
