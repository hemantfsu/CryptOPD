import React from 'react';
import { formatTime, formatDate } from '../../utils/formatters';
import Card from '../common/Card';

const AuditTimeline = ({ logs = [] }) => {
  const patientLogs = logs.filter(log => log.action && log.timestamp);

  if (patientLogs.length === 0) {
    return (
      <Card>
        <h3 className="text-lg font-bold text-gray-900 mb-4">Your Activity</h3>
        <p className="text-gray-500 text-sm">No activity yet</p>
      </Card>
    );
  }

  const actionLabels = {
    PATIENT_REGISTERED: '📋 Registered for OPD',
    PATIENT_CALLED_NEXT: '📢 Called by doctor',
    PATIENT_COMPLETED: '✅ Consultation completed',
    PATIENT_SKIPPED: '⏭️ Skipped',
    PATIENT_NO_SHOW: '❌ No show',
  };

  return (
    <Card>
      <h3 className="text-lg font-bold text-gray-900 mb-4">Your Activity Timeline</h3>
      
      <div className="space-y-4">
        {patientLogs.map((log, index) => (
          <div key={log.id || index} className="relative pl-6 pb-4">
            {/* Timeline line */}
            {index < patientLogs.length - 1 && (
              <div className="absolute left-2 top-6 w-0.5 h-8 bg-gray-300"></div>
            )}
            
            {/* Timeline dot */}
            <div className="absolute left-0 top-0.5 w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow"></div>

            {/* Content */}
            <div>
              <p className="font-semibold text-gray-900">{actionLabels[log.action] || log.action}</p>
              <p className="text-sm text-gray-600">{formatTime(log.timestamp)}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default AuditTimeline;
