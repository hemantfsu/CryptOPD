import React from 'react';

const Card = ({ children, className = '', highlighted = false }) => {
  return (
    <div
      className={`
        bg-white rounded-xl shadow-md p-6 transition-all
        ${highlighted ? 'border-2 border-blue-500 shadow-lg' : 'border border-gray-200'}
        ${className}
      `}
    >
      {children}
    </div>
  );
};

export default Card;
