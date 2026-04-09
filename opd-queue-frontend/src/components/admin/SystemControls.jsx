import React from 'react';
import Card from '../common/Card';
import ActionButton from '../common/ActionButton';

const SystemControls = ({ onPauseAll, onResumeAll, isPausedGlobally = false }) => {
  return (
    <Card className="space-y-4">
      <h3 className="text-lg font-bold text-gray-900">System Controls</h3>

      {isPausedGlobally && (
        <div className="bg-yellow-50 border border-yellow-300 p-3 rounded-lg">
          <p className="text-sm text-yellow-800">
            ⚠️ <span className="font-semibold">System is paused</span> - All queues are frozen
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <ActionButton
          label="⏸️ Pause All Queues"
          variant="warning"
          size="md"
          fullWidth
          disabled={isPausedGlobally}
          onClick={onPauseAll}
        />
        <ActionButton
          label="▶️ Resume All Queues"
          variant="success"
          size="md"
          fullWidth
          disabled={!isPausedGlobally}
          onClick={onResumeAll}
        />
      </div>

      <div className="text-xs text-gray-600 bg-gray-50 p-3 rounded-lg">
        <p>
          System-level controls affect all departments and queues.
          Use only in case of emergency or system maintenance.
        </p>
      </div>
    </Card>
  );
};

export default SystemControls;
