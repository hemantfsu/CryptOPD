import React, { useState, useEffect, useCallback } from 'react';
import CurrentPatientCard from '../../components/doctor/CurrentPatientCard';
import NextPatientPanel from '../../components/doctor/NextPatientPanel';
import QueueListPanel from '../../components/doctor/QueueListPanel';
import QuickActionsBar from '../../components/doctor/QuickActionsBar';
import AnalyticsPanel from '../../components/doctor/AnalyticsPanel';
import EmergencyPanel from '../../components/doctor/EmergencyPanel';

import ConfirmDialog from '../../components/common/ConfirmDialog';
import { queueService, doctorService } from '../../services/api';

const DoctorDashboard = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const department = user.department || 'GEN';

  const [queueData, setQueueData] = useState(null);
  const [waitingList, setWaitingList] = useState([]);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [queuePaused, setQueuePaused] = useState(false);
  const [loading, setLoading] = useState(true);
  // eslint-disable-next-line no-unused-vars
  const [actionLoading, setActionLoading] = useState('');
  const [error, setError] = useState('');
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false });

  const fetchQueueData = useCallback(async () => {
    try {
      const [status, waiting] = await Promise.all([
        queueService.getQueueStatus(department),
        queueService.getWaitingList(department),
      ]);
      setQueueData(status);
      setWaitingList(waiting);
      setQueuePaused(status.isPaused);
    } catch (err) {
      console.error('Queue fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [department]);

  useEffect(() => {
    // Fetch doctor profile
    doctorService.getInfo().then(setDoctorProfile).catch(console.error);
    fetchQueueData();
    const interval = setInterval(fetchQueueData, 8000);
    return () => clearInterval(interval);
  }, [fetchQueueData]);

  const handleCallNext = async () => {
    setActionLoading('callNext');
    setError('');
    try {
      await queueService.callNextPatient(department);
      await fetchQueueData();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading('');
    }
  };

  const handleComplete = () => {
    if (!queueData?.currentToken) return;
    setConfirmDialog({
      isOpen: true,
      title: 'Complete Consultation',
      message: `Mark ${queueData.currentPatient} (${queueData.currentToken}) as completed?`,
      onConfirm: async () => {
        setConfirmDialog({ isOpen: false });
        setActionLoading('complete');
        setError('');
        try {
          await queueService.completePatient(queueData.currentToken);
          await fetchQueueData();
        } catch (err) {
          setError(err.message);
        } finally {
          setActionLoading('');
        }
      },
    });
  };

  const handleSkip = () => {
    if (!queueData?.currentToken) return;
    setConfirmDialog({
      isOpen: true,
      title: 'Skip Patient',
      message: `Skip ${queueData.currentPatient}? This action will be logged.`,
      onConfirm: async () => {
        setConfirmDialog({ isOpen: false });
        setActionLoading('skip');
        setError('');
        try {
          await queueService.skipPatient(queueData.currentToken, 'Patient not available');
          await fetchQueueData();
        } catch (err) {
          setError(err.message);
        } finally {
          setActionLoading('');
        }
      },
    });
  };

  const handleNoShow = async () => {
    if (!queueData?.currentToken) return;
    setActionLoading('noshow');
    setError('');
    try {
      await doctorService.markNoShow(queueData.currentToken, 'Patient did not respond');
      await fetchQueueData();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading('');
    }
  };

  const handleTogglePause = async () => {
    setActionLoading('pause');
    try {
      if (queuePaused) {
        await queueService.resumeQueue(department);
      } else {
        await queueService.pauseQueue(department);
      }
      await fetchQueueData();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading('');
    }
  };

  const currentPatient = queueData?.currentToken ? {
    name: queueData.currentPatient,
    token: queueData.currentToken,
    department,
    status: 'being_served',
  } : null;

  const nextPatient = queueData?.nextToken ? {
    name: queueData.nextPatient,
    token: queueData.nextToken,
    department,
    status: 'waiting',
  } : null;

  const mappedWaiting = waitingList.map(w => ({
    id: w.id,
    name: w.patient_name,
    token: w.token,
    department: w.department,
    status: w.status,
    symptoms: w.symptoms,
    registeredAt: w.registered_at,
    priority: w.priority,
  }));

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading queue data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Doctor Dashboard</h1>
            <p className="text-gray-600 mt-2">Manage patient queue efficiently</p>
          </div>
          <div className="text-right">
            <p className="text-gray-600">{user.name || 'Doctor'}</p>
            <p className="text-sm text-gray-500">{department} Department</p>
            <div className="mt-2 flex items-center justify-end space-x-2">
              <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-sm font-semibold text-green-600">Online</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 text-red-700 p-4 rounded-lg border border-red-200">
            {error}
            <button onClick={() => setError('')} className="ml-2 font-bold">×</button>
          </div>
        )}

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <CurrentPatientCard
              patient={currentPatient}
              onComplete={handleComplete}
              onSkip={handleSkip}
              onOverride={() => {}}
            />
            <QueueListPanel patients={mappedWaiting} />
          </div>

          <div className="space-y-6">
            <NextPatientPanel
              patient={nextPatient}
              onCallNext={handleCallNext}
            />

            <QuickActionsBar
              queuePaused={queuePaused}
              onTogglePause={handleTogglePause}
              onMarkNoShow={handleNoShow}
            />

            <AnalyticsPanel
              stats={{
                totalWaiting: queueData?.waiting || 0,
                totalCompleted: doctorProfile?.total_served || queueData?.completed || 0,
                avgConsultationTime: doctorProfile?.avg_consultation_time || 12,
              }}
            />

            <EmergencyPanel
              onApprove={() => {}}
              onReject={() => {}}
            />
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false })}
        {...confirmDialog}
      />
    </div>
  );
};

export default DoctorDashboard;
