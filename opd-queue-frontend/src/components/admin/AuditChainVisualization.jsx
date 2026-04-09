import React from 'react';
import Card from '../common/Card';
import { truncateHash } from '../../utils/formatters';

const AuditChainVisualization = ({ logs = [] }) => {
  if (logs.length === 0) {
    return (
      <Card className="text-center py-8">
        <p className="text-gray-600">No audit logs to visualize</p>
      </Card>
    );
  }

  // Sort ascending by id and check chain linkage
  const sorted = [...logs].sort((a, b) => Number(a.id) - Number(b.id));
  const chainChecked = sorted.map((log, i) => {
    const hasHash = !!log.current_hash;
    const prevLinked = i === 0 || log.previous_hash === sorted[i - 1].current_hash;
    return { ...log, verified: hasHash && prevLinked };
  });

  // Show last 5 entries (newest first)
  const displayLogs = chainChecked.slice(-5).reverse();

  return (
    <Card className="space-y-6">
      <h3 className="text-lg font-bold text-gray-900">Audit Chain Visualization</h3>

      <div className="space-y-4">
        {displayLogs.map((log, index) => (
          <div key={log.id || index}>
            {/* Log Block */}
            <div className={`p-4 rounded-lg border-2 ${
              log.verified 
                ? 'bg-green-50 border-green-300' 
                : 'bg-red-50 border-red-300'
            }`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{log.action?.replace(/_/g, ' ')}</p>
                  <p className="text-sm text-gray-600 mt-1">Token: {log.token || '-'}</p>
                  <p className="text-xs font-mono text-gray-600 mt-2">
                    Current: {truncateHash(log.current_hash)}
                  </p>
                </div>
                <div className="text-center">
                  {log.verified ? (
                    <div className="text-green-700">
                      <p className="text-2xl">✓</p>
                      <p className="text-xs font-semibold">VALID</p>
                    </div>
                  ) : (
                    <div className="text-red-700">
                      <p className="text-2xl">✗</p>
                      <p className="text-xs font-semibold">BROKEN</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Arrow to next */}
            {index < displayLogs.length - 1 && (
              <div className="flex justify-center py-2">
                <div className="text-gray-400 text-2xl">↓</div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-200 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-green-300 rounded border-2 border-green-300"></div>
          <span className="text-gray-700">Chain Valid</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-red-300 rounded border-2 border-red-300"></div>
          <span className="text-gray-700">Chain Broken</span>
        </div>
      </div>
    </Card>
  );
};

export default AuditChainVisualization;
