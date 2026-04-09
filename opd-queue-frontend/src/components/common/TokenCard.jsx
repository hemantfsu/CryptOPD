import React from 'react';
import { formatToken, formatDepartment } from '../../utils/formatters';
import StatusBadge from './StatusBadge';

const TokenCard = ({ token, department, status, onClick, isHighlighted = false }) => {
  return (
    <div
      onClick={onClick}
      className={`
        p-4 rounded-lg border-2 cursor-pointer transition-all
        ${isHighlighted 
          ? 'border-blue-500 bg-blue-50 shadow-lg scale-105' 
          : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md'
        }
      `}
    >
      <div className="flex justify-between items-start mb-2">
        <div>
          <p className="text-gray-600 text-sm font-medium">{formatDepartment(department)}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{formatToken(token)}</p>
        </div>
        <StatusBadge status={status} size="sm" />
      </div>
    </div>
  );
};

export default TokenCard;
