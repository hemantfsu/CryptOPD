import React from 'react';
import Card from '../common/Card';

const ProfileCard = ({ patient }) => {
  if (!patient) {
    return (
      <Card>
        <p className="text-gray-500">No patient profile loaded</p>
      </Card>
    );
  }

  return (
    <Card>
      <div className="space-y-3">
        <div>
          <p className="text-gray-600 text-sm">Name</p>
          <p className="text-xl font-bold text-gray-900">{patient.name}</p>
        </div>
        <div>
          <p className="text-gray-600 text-sm">Patient ID</p>
          <p className="text-gray-900 font-medium">{patient.id}</p>
        </div>
        {patient.phone && (
          <div>
            <p className="text-gray-600 text-sm">Phone</p>
            <p className="text-gray-900 font-medium">{patient.phone}</p>
          </div>
        )}
      </div>
    </Card>
  );
};

export default ProfileCard;
