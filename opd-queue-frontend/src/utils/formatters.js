import { DEPARTMENTS } from './constants';

export const formatToken = (token) => {
  // GEN-001 -> GEN-001 (already formatted)
  return token?.toUpperCase() || 'N/A';
};

export const formatDepartment = (deptCode) => {
  return DEPARTMENTS[deptCode]?.name || deptCode;
};

export const formatTime = (date) => {
  if (!date) return 'N/A';
  const d = new Date(date);
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

export const formatDate = (date) => {
  if (!date) return 'N/A';
  const d = new Date(date);
  return d.toLocaleDateString('en-IN');
};

export const formatDateTime = (date) => {
  return `${formatDate(date)} ${formatTime(date)}`;
};

export const getWaitingTime = (registeredAt) => {
  if (!registeredAt) return 'N/A';
  const now = new Date();
  const registered = new Date(registeredAt);
  const diffMinutes = Math.floor((now - registered) / 60000);
  
  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes === 1) return '1 minute';
  return `${diffMinutes} minutes`;
};

export const getEstimatedTime = (position, avgTime = 12) => {
  if (position <= 0) return 'Your turn';
  return `${position * avgTime} minutes`;
};

export const truncateHash = (hash) => {
  if (!hash) return 'N/A';
  return `${hash.substring(0, 8)}...${hash.substring(hash.length - 8)}`;
};
