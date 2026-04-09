import React from 'react';
import { getStatusColor } from '../../utils/constants';

const StatusBadge = ({ status, size = 'md' }) => {
  const statusText = status?.replace(/_/g, ' ').toUpperCase() || 'UNKNOWN';
  const color = getStatusColor(status);

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  const colorClasses = {
    green: 'bg-green-100 text-green-800 border-green-300',
    yellow: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    red: 'bg-red-100 text-red-800 border-red-300',
    blue: 'bg-blue-100 text-blue-800 border-blue-300',
    orange: 'bg-orange-100 text-orange-800 border-orange-300',
    purple: 'bg-purple-100 text-purple-800 border-purple-300',
    gray: 'bg-gray-100 text-gray-800 border-gray-300',
  };

  return (
    <span className={`inline-flex items-center border rounded-full font-medium transition-all ${sizeClasses[size]} ${colorClasses[color]}`}>
      <span className={`inline-block w-2 h-2 rounded-full mr-2 bg-${color}-600`}></span>
      {statusText}
    </span>
  );
};

export default StatusBadge;
