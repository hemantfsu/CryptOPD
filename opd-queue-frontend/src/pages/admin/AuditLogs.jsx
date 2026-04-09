import React, { useState, useEffect } from 'react';
import AuditLogTable from '../../components/admin/AuditLogTable';
import AuditChainVisualization from '../../components/admin/AuditChainVisualization';
import VerifyButton from '../../components/admin/VerifyButton';
import { auditService } from '../../services/api';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const data = await auditService.getLogs();
        setLogs(data);
      } catch (err) {
        console.error('Fetch audit logs error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const handleVerify = async () => {
    return await auditService.verifyChain();
  };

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
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Audit Logs</h1>
            <p className="text-gray-600 mt-2">Cryptographic audit trail of all system actions</p>
          </div>
          <VerifyButton onVerify={handleVerify} />
        </div>

        <div className="mb-6">
          <AuditChainVisualization logs={logs} />
        </div>

        <AuditLogTable logs={logs} />
      </div>
    </div>
  );
};

export default AuditLogs;
