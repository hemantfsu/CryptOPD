import React from 'react';
import { formatToken } from '../../utils/formatters';
import Card from '../common/Card';
import ActionButton from '../common/ActionButton';

const NextPatientPanel = ({ patient, onCallNext }) => {
  if (!patient) {
    return (
      <Card className="text-center py-8">
        <p className="text-gray-600">No more patients in queue</p>
      </Card>
    );
  }

  return (
    <Card className="space-y-4">
      <h3 className="text-lg font-bold text-gray-900">Next Patient</h3>
      
      <div className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
        <div className="space-y-2">
          <p className="text-gray-600 text-sm">Token</p>
          <p className="text-3xl font-bold text-green-600">{formatToken(patient.token)}</p>
          <p className="text-gray-900 font-medium mt-3">{patient.name}</p>
        </div>
      </div>

      <ActionButton
        label="Call Next Patient"
        variant="success"
        size="md"
        fullWidth
        onClick={onCallNext}
      />
    </Card>
  );
};

export default NextPatientPanel;
