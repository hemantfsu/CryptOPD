import React from 'react';
import Card from '../common/Card';

const DashboardCards = ({ stats = {} }) => {
  const {
    totalPatients = 0,
    totalDoctors = 0,
    activeQueues = 0,
    emergencyCases = 0,
  } = stats;

  const cards = [
    {
      icon: '👥',
      label: 'Total Patients',
      value: totalPatients,
      color: 'blue',
    },
    {
      icon: '👨‍⚕️',
      label: 'Active Doctors',
      value: totalDoctors,
      color: 'green',
    },
    {
      icon: '🎯',
      label: 'Active Queues',
      value: activeQueues,
      color: 'purple',
    },
    {
      icon: '🚨',
      label: 'Emergency Cases',
      value: emergencyCases,
      color: 'red',
    },
  ];

  const bgColors = {
    blue: 'bg-blue-50 border-blue-200',
    green: 'bg-green-50 border-green-200',
    purple: 'bg-purple-50 border-purple-200',
    red: 'bg-red-50 border-red-200',
  };

  const textColors = {
    blue: 'text-blue-700',
    green: 'text-green-700',
    purple: 'text-purple-700',
    red: 'text-red-700',
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card, index) => (
        <Card key={index} className={`border ${bgColors[card.color]}`}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">{card.label}</p>
              <p className={`text-3xl font-bold mt-2 ${textColors[card.color]}`}>
                {card.value}
              </p>
            </div>
            <span className="text-3xl">{card.icon}</span>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default DashboardCards;
