import React, { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import { queueService } from '../../services/api';

const QueueMonitoring = () => {
  const [queueStatuses, setQueueStatuses] = useState({});
  const [allPatients, setAllPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const deptNames = { GEN: 'General Medicine', CAR: 'Cardiology', ORT: 'Orthopedics' };
    const departments = ['GEN', 'CAR', 'ORT'];
    const fetchData = async () => {
      try {
        const statuses = {};
        const patients = [];
        for (const dept of departments) {
          try {
            const [status, waiting] = await Promise.all([
              queueService.getQueueStatus(dept),
              queueService.getWaitingList(dept),
            ]);
            statuses[dept] = { ...status, department: deptNames[dept] };
            patients.push(...waiting);
          } catch (e) {
            statuses[dept] = { department: deptNames[dept], waiting: 0, completed: 0, currentToken: null, isPaused: false };
          }
        }
        setQueueStatuses(statuses);
        setAllPatients(patients);
      } catch (err) {
        console.error('Queue monitoring error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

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
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Queue Monitoring</h1>
          <p className="text-gray-600 mt-2">Real-time overview of all department queues</p>
        </div>

        {/* Department Queue Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {Object.entries(queueStatuses).map(([dept, status]) => (
            <Card key={dept} className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900">{status.department}</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  status.isPaused ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                }`}>
                  {status.isPaused ? 'Paused' : 'Active'}
                </span>
              </div>
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 mb-1">Now Serving</p>
                <p className="text-3xl font-bold text-blue-600">{status.currentToken || 'N/A'}</p>
                <p className="text-sm text-gray-600 mt-1">{status.currentPatient || 'No patient'}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <p className="text-gray-500 text-xs">Waiting</p>
                  <p className="text-2xl font-bold text-orange-600">{status.waiting || 0}</p>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <p className="text-gray-500 text-xs">Completed</p>
                  <p className="text-2xl font-bold text-green-600">{status.completed || 0}</p>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full"
                  style={{ width: `${Math.min((status.waiting || 0) * 20, 100)}%` }}
                />
              </div>
            </Card>
          ))}
        </div>

        {/* Patient List */}
        <Card>
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            All Patients in Queue ({allPatients.length})
          </h3>
          {allPatients.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No patients currently in queue</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-gray-600 font-semibold">Token</th>
                    <th className="text-left py-3 px-4 text-gray-600 font-semibold">Name</th>
                    <th className="text-left py-3 px-4 text-gray-600 font-semibold">Department</th>
                    <th className="text-left py-3 px-4 text-gray-600 font-semibold">Symptoms</th>
                    <th className="text-left py-3 px-4 text-gray-600 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {allPatients.map((patient) => (
                    <tr key={patient.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 font-bold text-blue-600">{patient.token}</td>
                      <td className="py-3 px-4 text-gray-900">{patient.patient_name}</td>
                      <td className="py-3 px-4 text-gray-600">{patient.department}</td>
                      <td className="py-3 px-4 text-gray-600">{patient.symptoms || '-'}</td>
                      <td className="py-3 px-4">
                        <StatusBadge status={patient.status} size="sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default QueueMonitoring;
