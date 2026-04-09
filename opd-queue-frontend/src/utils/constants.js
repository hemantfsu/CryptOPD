export const DEPARTMENTS = {
  GEN: { code: 'GEN', name: 'General Medicine', color: 'blue' },
  CAR: { code: 'CAR', name: 'Cardiology', color: 'red' },
  ORT: { code: 'ORT', name: 'Orthopedic', color: 'purple' },
};

export const PATIENT_STATUS = {
  WAITING: 'waiting',
  BEING_SERVED: 'being_served',
  COMPLETED: 'completed',
  NO_SHOW: 'no_show',
  SKIPPED: 'skipped',
};

export const DOCTOR_STATUS = {
  AVAILABLE: 'available',
  BUSY: 'busy',
  OFFLINE: 'offline',
};

export const ACTIONS = {
  PATIENT_REGISTERED: 'PATIENT_REGISTERED',
  PATIENT_CALLED_NEXT: 'PATIENT_CALLED_NEXT',
  PATIENT_COMPLETED: 'PATIENT_COMPLETED',
  PATIENT_SKIPPED: 'PATIENT_SKIPPED',
  PATIENT_NO_SHOW: 'PATIENT_NO_SHOW',
  PATIENT_OVERRIDE: 'PATIENT_OVERRIDE',
  QUEUE_PAUSED: 'QUEUE_PAUSED',
  QUEUE_RESUMED: 'QUEUE_RESUMED',
};

export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

// Maps a patient/queue status string to a color name used by StatusBadge
export const getStatusColor = (status) => {
  const map = {
    waiting: 'yellow',
    being_served: 'blue',
    completed: 'green',
    no_show: 'red',
    skipped: 'orange',
    available: 'green',
    busy: 'blue',
    offline: 'gray',
  };
  return map[status] || 'gray';
};

