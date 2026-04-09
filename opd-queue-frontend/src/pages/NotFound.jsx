import React from 'react';
import { useNavigate } from 'react-router-dom';
import ActionButton from '../components/common/ActionButton';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center space-y-6">
        <div className="text-6xl font-bold text-gray-900">404</div>
        <h1 className="text-3xl font-bold text-gray-900">Page Not Found</h1>
        <p className="text-gray-600">
          The page you're looking for doesn't exist.
        </p>
        <ActionButton
          label="Go Back Home"
          variant="primary"
          size="lg"
          onClick={() => navigate('/')}
        />
      </div>
    </div>
  );
};

export default NotFound;
