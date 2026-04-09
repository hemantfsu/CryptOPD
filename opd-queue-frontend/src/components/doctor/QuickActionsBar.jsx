import React from 'react';
import ActionButton from '../common/ActionButton';

const QuickActionsBar = ({ queuePaused, onTogglePause, onMarkNoShow }) => {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
      <h3 className="text-lg font-bold text-gray-900">Quick Actions</h3>

      <div className="grid grid-cols-2 gap-3">
        <ActionButton
          label={queuePaused ? '▶️ Resume Queue' : '⏸️ Pause Queue'}
          variant={queuePaused ? 'success' : 'warning'}
          size="md"
          fullWidth
          onClick={onTogglePause}
        />
        <ActionButton
          label="❌ Mark No-show"
          variant="danger"
          size="md"
          fullWidth
          onClick={onMarkNoShow}
        />
      </div>
    </div>
  );
};

export default QuickActionsBar;
