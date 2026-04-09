import React, { useState } from 'react';
import { formatDateTime, truncateHash } from '../../utils/formatters';
import Card from '../common/Card';

const AuditLogTable = ({ logs = [] }) => {
  const [filter, setFilter] = useState('all');

  const actionEmojis = {
    SYSTEM_INIT: '🔧',
    PATIENT_REGISTERED: '📋',
    PATIENT_CALLED_NEXT: '📢',
    PATIENT_COMPLETED: '✅',
    PATIENT_SKIPPED: '⏭️',
    PATIENT_NO_SHOW: '❌',
    PATIENT_OVERRIDE: '🚨',
    PATIENT_CANCELLED: '🚫',
    QUEUE_PAUSED: '⏸️',
    QUEUE_RESUMED: '▶️',
    DOCTOR_ADDED: '👨‍⚕️',
    DOCTOR_UPDATED: '✏️',
    DOCTOR_REMOVED: '🗑️',
  };

  // Sort by id descending (newest first) and add chain validity
  const sorted = [...logs].sort((a, b) => Number(a.id) - Number(b.id));
  const withValidity = sorted.map((log, i) => {
    const prevLinked = i === 0 || log.previous_hash === sorted[i - 1].current_hash;
    return { ...log, verified: !!log.current_hash && prevLinked };
  });
  // Reverse for display (newest first)
  const displayLogs = [...withValidity].reverse();

  const filteredLogs = filter === 'all' 
    ? displayLogs 
    : displayLogs.filter(log => log.action === filter);

  const uniqueActions = [...new Set(logs.map(log => log.action))];

  return (
    <Card className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-gray-900">Audit Logs</h3>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
        >
          <option value="all">All Actions</option>
          {uniqueActions.map(action => (
            <option key={action} value={action}>
              {action.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-gray-200">
              <th className="text-left py-3 px-4 font-semibold text-gray-700">ID</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Time</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Action</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Token</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Role</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Hash</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Chain</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-8 text-gray-500">
                  No logs found
                </td>
              </tr>
            ) : (
              filteredLogs.map((log, index) => (
                <tr
                  key={log.id || index}
                  className={`border-b border-gray-100 hover:bg-gray-50 transition ${
                    !log.verified ? 'bg-red-50' : ''
                  }`}
                >
                  <td className="py-3 px-4 text-gray-500 font-mono text-xs">#{log.id}</td>
                  <td className="py-3 px-4 text-gray-900 whitespace-nowrap">
                    {formatDateTime(log.timestamp)}
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-lg mr-2">{actionEmojis[log.action] || '📝'}</span>
                    <span className="font-medium text-gray-900">
                      {log.action?.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-gray-900">{log.token || '-'}</td>
                  <td className="py-3 px-4 text-gray-700 capitalize">{log.user_role || '-'}</td>
                  <td className="py-3 px-4 font-mono text-xs text-gray-600">
                    {truncateHash(log.current_hash)}
                  </td>
                  <td className="py-3 px-4">
                    {log.verified ? (
                      <span className="text-green-700 font-semibold">✓ Valid</span>
                    ) : (
                      <span className="text-red-700 font-semibold">✗ Invalid</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Summary */}
      <div className="pt-4 border-t border-gray-200 text-sm text-gray-600">
        <p>Total logs: <span className="font-bold text-gray-900">{filteredLogs.length}</span></p>
      </div>
    </Card>
  );
};

export default AuditLogTable;
