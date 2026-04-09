export const getStatusColor = (status) => {
  const colors = {
    [PATIENT_STATUS.WAITING]: 'yellow',
    [PATIENT_STATUS.BEING_SERVED]: 'green',
    [PATIENT_STATUS.COMPLETED]: 'gray',
    [PATIENT_STATUS.NO_SHOW]: 'red',
    [PATIENT_STATUS.SKIPPED]: 'orange',
    [DOCTOR_STATUS.AVAILABLE]: 'green',
    [DOCTOR_STATUS.BUSY]: 'orange',
    [DOCTOR_STATUS.OFFLINE]: 'gray',
  };
  return colors[status] || 'gray';
};

export const getDepartmentColor = (dept) => {
  return DEPARTMENTS[dept]?.color || 'blue';
};

export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const generateMockToken = (department) => {
  const number = Math.floor(Math.random() * 999) + 1;
  return `${department}-${String(number).padStart(3, '0')}`;
};
