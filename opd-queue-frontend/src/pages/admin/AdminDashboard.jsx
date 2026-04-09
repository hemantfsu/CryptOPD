import React, { useState, useEffect, useCallback } from 'react';
import DashboardCards from '../../components/admin/DashboardCards';
import AuditLogTable from '../../components/admin/AuditLogTable';
import AuditChainVisualization from '../../components/admin/AuditChainVisualization';
import VerifyButton from '../../components/admin/VerifyButton';
import SystemControls from '../../components/admin/SystemControls';
import Card from '../../components/common/Card';
import { adminService, auditService, queueService } from '../../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalPatients: 0, totalDoctors: 0, activeQueues: 0, todayRegistrations: 0 });
  const [auditLogs, setAuditLogs] = useState([]);
  const [queueStatuses, setQueueStatuses] = useState({});
  const [isPausedGlobally, setIsPausedGlobally] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [statsData, logs] = await Promise.all([
        adminService.getStats(),
        auditService.getLogs(),
      ]);
      setStats(statsData);
      setAuditLogs(logs);

      // Fetch queue status for each department
      const departments = ['GEN', 'CAR', 'ORT'];
      const deptNames = { GEN: 'General Medicine', CAR: 'Cardiology', ORT: 'Orthopedics' };
      const statuses = {};
      for (const dept of departments) {
        try {
          const status = await queueService.getQueueStatus(dept);
          statuses[dept] = { ...status, department: deptNames[dept] };
        } catch (e) {
          statuses[dept] = { department: deptNames[dept], waiting: 0, completed: 0, currentToken: null, isPaused: false };
        }
      }
      setQueueStatuses(statuses);
    } catch (err) {
      console.error('Admin dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleVerify = async () => {
    return await auditService.verifyChain();
  };

  const handlePauseAll = async () => {
    try {
      await adminService.pauseAllQueues();
      setIsPausedGlobally(true);
      await fetchData();
    } catch (err) {
      console.error('Pause error:', err);
    }
  };

  const handleResumeAll = async () => {
    try {
      await adminService.resumeAllQueues();
      setIsPausedGlobally(false);
      await fetchData();
    } catch (err) {
      console.error('Resume error:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">System monitoring and audit management</p>
        </div>

        {/* Dashboard Cards */}
        <DashboardCards stats={stats} />

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* System Controls */}
          <SystemControls
            isPausedGlobally={isPausedGlobally}
            onPauseAll={handlePauseAll}
            onResumeAll={handleResumeAll}
          />

          {/* Verify Button */}
          <VerifyButton onVerify={handleVerify} />

          {/* Queue Status Summary */}
          <Card className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900">Queue Summary</h3>
            <div className="space-y-3">
              {Object.entries(queueStatuses).map(([dept, status]) => (
                <div key={dept} className="p-3 bg-gray-50 rounded-lg">
                  <p className="font-semibold text-gray-900">{status.department}</p>
                  <p className="text-sm text-gray-600">
                    {status.waiting} waiting • {status.completed || 0} completed
                  </p>
                  {status.currentToken && (
                    <p className="text-xs text-blue-600 mt-1">Now serving: {status.currentToken}</p>
                  )}
                  <div className="mt-2 w-full bg-gray-300 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${Math.min((status.waiting || 0) * 20, 100)}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Audit Chain Visualization */}
        <div className="mb-6">
          <AuditChainVisualization logs={auditLogs} />
        </div>

        {/* Audit Logs Table */}
        <AuditLogTable logs={auditLogs} />
      </div>
    </div>
  );
};

export default AdminDashboard;
