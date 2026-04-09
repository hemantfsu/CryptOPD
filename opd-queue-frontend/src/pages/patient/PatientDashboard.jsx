import React, { useState, useEffect, useCallback } from 'react';
import Card from '../../components/common/Card';
import TokenDisplay from '../../components/patient/TokenDisplay';
import QueueStatusPanel from '../../components/patient/QueueStatusPanel';
import RegisterModal from '../../components/patient/RegisterModal';
import ProfileCard from '../../components/patient/ProfileCard';
import AuditTimeline from '../../components/patient/AuditTimeline';
import ActionButton from '../../components/common/ActionButton';
import { patientService } from '../../services/api';

const PatientDashboard = () => {
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [patient, setPatient] = useState(null);
  const [queueStatus, setQueueStatus] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchDashboard = useCallback(async () => {
    try {
      const data = await patientService.getDashboard();
      if (data.activeEntry) {
        setPatient({
          id: data.activeEntry.patient_id,
          name: data.activeEntry.patient_name,
          token: data.activeEntry.token,
          department: data.activeEntry.department,
          status: data.activeEntry.status,
          registeredAt: data.activeEntry.registered_at,
          symptoms: data.activeEntry.symptoms,
        });
      } else {
        setPatient(null);
      }

      if (data.position) {
        setQueueStatus({
          position: data.position.position,
          estimatedWaitMinutes: data.position.estimatedWaitMinutes,
          status: data.position.status,
        });
      }

      setHistory(data.todayEntries || []);

      // Fetch audit trail if there's an active entry
      if (data.activeEntry) {
        try {
          const logs = await patientService.getAuditTrail(data.activeEntry.token);
          setAuditLogs(logs);
        } catch (e) {
          // Audit trail might not be available
        }
      }
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
    // Poll every 10 seconds for updates
    const interval = setInterval(fetchDashboard, 10000);
    return () => clearInterval(interval);
  }, [fetchDashboard]);

  const handleRegister = async (formData) => {
    setError('');
    try {
      await patientService.register({
        department: formData.department,
        symptoms: formData.symptoms,
      });
      setShowRegisterModal(false);
      await fetchDashboard(); // Refresh data
    } catch (err) {
      setError(err.message || 'Registration failed');
      throw err; // Let the modal handle it
    }
  };

  const handleCancel = async () => {
    if (!patient?.token) return;
    try {
      await patientService.cancel(patient.token);
      await fetchDashboard();
    } catch (err) {
      setError(err.message || 'Cancel failed');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Patient Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome, {user.name || 'Patient'}</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 text-red-700 p-4 rounded-lg border border-red-200">
            {error}
          </div>
        )}

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Token Display */}
            {patient ? (
              <>
                <TokenDisplay patient={patient} />
                <QueueStatusPanel patient={patient} queueStatus={queueStatus} />

                {patient.status === 'waiting' && (
                  <ActionButton
                    label="❌ Cancel Registration"
                    variant="danger"
                    size="md"
                    fullWidth
                    onClick={handleCancel}
                  />
                )}
              </>
            ) : (
              <Card className="text-center py-12">
                <p className="text-6xl mb-4">🏥</p>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">No Active Registration</h2>
                <p className="text-gray-600 mb-6">Register for an OPD department to get your queue token</p>
                <ActionButton
                  label="📋 Register for OPD"
                  variant="primary"
                  size="lg"
                  onClick={() => setShowRegisterModal(true)}
                />
              </Card>
            )}

            {/* New Registration button when patient already has one */}
            {patient && patient.status !== 'waiting' && patient.status !== 'active' && (
              <ActionButton
                label="📋 New Registration"
                variant="secondary"
                size="md"
                fullWidth
                onClick={() => setShowRegisterModal(true)}
              />
            )}

            {/* Activity Timeline */}
            {auditLogs.length > 0 && <AuditTimeline logs={auditLogs} />}

            {/* Today's History */}
            {history.length > 1 && (
              <Card>
                <h3 className="text-lg font-bold text-gray-900 mb-4">Today's Registrations</h3>
                <div className="space-y-2">
                  {history.map((entry) => (
                    <div key={entry.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                        <span className="font-bold text-blue-600">{entry.token}</span>
                        <span className="text-gray-600 ml-2">{entry.department}</span>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        entry.status === 'completed' ? 'bg-green-100 text-green-700' :
                        entry.status === 'waiting' ? 'bg-yellow-100 text-yellow-700' :
                        entry.status === 'active' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {entry.status}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Right Column: Sidebar */}
          <div className="space-y-6">
            <ProfileCard patient={{ ...user, ...patient }} />

            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
              <h3 className="text-lg font-bold text-gray-900 mb-3">💡 Tips</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>✓ Your position updates automatically</li>
                <li>✓ Estimated time is based on average consultation</li>
                <li>✓ Be ready when you are called</li>
                <li>✓ All operations are securely logged</li>
              </ul>
            </Card>

            <Card className="text-center bg-gradient-to-br from-green-50 to-green-100 border-green-200">
              <p className="text-gray-600 text-sm mb-2">System Status</p>
              <p className="text-2xl font-bold text-green-700">🟢 Operational</p>
              <p className="text-xs text-gray-600 mt-2">All queues running smoothly</p>
            </Card>
          </div>
        </div>
      </div>

      {/* Register Modal */}
      <RegisterModal
        isOpen={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        onRegister={handleRegister}
      />
    </div>
  );
};

export default PatientDashboard;
