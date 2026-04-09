import React from 'react';
import { formatDepartment } from '../../utils/formatters';
import Card from '../common/Card';

const QueueStatusPanel = ({ patient, queueStatus }) => {
  if (!patient) {
    return (
      <Card className="space-y-4">
        <h3 className="text-lg font-bold text-gray-900">Queue Status</h3>
        <p className="text-gray-500">No active token</p>
      </Card>
    );
  }

  const deptQueue = queueStatus[patient.department];

  if (!deptQueue) {
    return (
      <Card className="space-y-4">
        <h3 className="text-lg font-bold text-gray-900">Queue Status</h3>
        <p className="text-gray-500">Queue information unavailable</p>
      </Card>
    );
  }

  const isBeeingServed = patient.status === 'being_served';
  const isNextInLine = patient.token === deptQueue.nextToken;

  return (
    <Card className="space-y-4">
      <h3 className="text-lg font-bold text-gray-900">Queue Status - {formatDepartment(patient.department)}</h3>

      {/* Current Status */}
      <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
        {isBeeingServed ? (
          <div className="text-center">
            <p className="text-green-700 font-bold text-lg">🎯 YOUR TURN NOW!</p>
            <p className="text-gray-700 mt-2">Please proceed to the consultation counter</p>
          </div>
        ) : (
          <div>
            <p className="text-gray-700 font-medium">Now Serving: <span className="text-2xl font-bold text-blue-600">{deptQueue.currentToken || 'Waiting...'}</span></p>
            <p className="text-gray-600 text-sm mt-1">{deptQueue.currentPatient}</p>
          </div>
        )}
      </div>

      {/* Position & Waiting */}
      {!isBeeingServed && (
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-blue-600">{patient.position || '-'}</p>
            <p className="text-gray-600 text-xs mt-1">Your Position</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-orange-600">{deptQueue.waiting}</p>
            <p className="text-gray-600 text-xs mt-1">Waiting Patients</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-green-600">{patient.position * 12}</p>
            <p className="text-gray-600 text-xs mt-1">Est. Minutes</p>
          </div>
        </div>
      )}

      {/* Next Patient Info */}
      {!isBeeingServed && !isNextInLine && (
        <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
          <p className="text-sm text-gray-700">
            <span className="font-semibold">Next:</span> {deptQueue.nextToken} - {deptQueue.nextPatient}
          </p>
        </div>
      )}

      {isNextInLine && (
        <div className="bg-green-50 p-3 rounded-lg border border-green-200">
          <p className="text-sm text-green-700 font-semibold">✓ You are next! Be ready.</p>
        </div>
      )}

      {/* Progress Bar */}
      {!isBeeingServed && patient.position && (
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-gray-600">
            <span>Progress</span>
            <span>{Math.round((1 / patient.position) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${Math.min((1 / patient.position) * 100, 100)}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Completed Count */}
      <div className="text-center pt-2 border-t border-gray-200">
        <p className="text-gray-600 text-sm">
          <span className="font-semibold text-green-600">{deptQueue.completed}</span> patients served today
        </p>
      </div>
    </Card>
  );
};

export default QueueStatusPanel;
