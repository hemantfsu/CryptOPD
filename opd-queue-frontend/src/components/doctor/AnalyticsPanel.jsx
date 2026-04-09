import React from 'react';
import Card from '../common/Card';

const AnalyticsPanel = ({ stats = {} }) => {
  const {
    totalWaiting = 0,
    totalCompleted = 0,
    avgConsultationTime = 0,
  } = stats;

  const metrics = [
    {
      label: 'Waiting',
      value: totalWaiting,
      color: 'yellow',
      icon: '⏳',
    },
    {
      label: 'Completed',
      value: totalCompleted,
      color: 'green',
      icon: '✓',
    },
    {
      label: 'Avg Time',
      value: `${avgConsultationTime} min`,
      color: 'blue',
      icon: '⏱️',
    },
  ];

  const colorClasses = {
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700',
    green: 'bg-green-50 border-green-200 text-green-700',
    blue: 'bg-blue-50 border-blue-200 text-blue-700',
  };

  return (
    <Card className="space-y-4">
      <h3 className="text-lg font-bold text-gray-900">Today's Stats</h3>

      <div className="grid grid-cols-3 gap-4">
        {metrics.map((metric, index) => (
          <div
            key={index}
            className={`p-4 rounded-lg border ${colorClasses[metric.color]}`}
          >
            <p className="text-2xl mb-2">{metric.icon}</p>
            <p className="text-xs font-medium opacity-75">{metric.label}</p>
            <p className="text-2xl font-bold mt-2">{metric.value}</p>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default AnalyticsPanel;
