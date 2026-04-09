// API Service - Centralized API calls
// This is where you'll connect to your backend

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

// Helper function for API calls
async function apiCall(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Add token if available
  const token = localStorage.getItem('token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || `API Error: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('API Call Error:', error);
    throw error;
  }
}

// Patient APIs
export const patientService = {
  // Patient login (phone, aadhaar, or tempId)
  login: (data) =>
    apiCall('/patients/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Patient signup
  signup: (data) =>
    apiCall('/patients/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Register for OPD
  register: (data) => 
    apiCall('/patients/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Cancel registration
  cancel: (tokenId) =>
    apiCall('/patients/cancel', {
      method: 'POST',
      body: JSON.stringify({ tokenId }),
    }),

  // Get dashboard data
  getDashboard: () =>
    apiCall('/patients/dashboard'),

  // Get patient status
  getStatus: (tokenId) => 
    apiCall(`/patients/${tokenId}/status`),

  // Get queue position
  getQueuePosition: (tokenId) => 
    apiCall(`/patients/${tokenId}/queue-position`),

  // Get audit trail for patient
  getAuditTrail: (tokenId) => 
    apiCall(`/patients/${tokenId}/audit-trail`),
};

// Queue APIs
export const queueService = {
  // Get queue status for department
  getQueueStatus: (department) => 
    apiCall(`/queue/${department}/status`),

  // Get waiting list
  getWaitingList: (department) => 
    apiCall(`/queue/${department}/waiting`),

  // Call next patient
  callNextPatient: (department) => 
    apiCall(`/queue/${department}/call-next`, { method: 'POST' }),

  // Complete patient
  completePatient: (tokenId, data) => 
    apiCall(`/queue/complete/${tokenId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Skip patient
  skipPatient: (tokenId, reason) => 
    apiCall(`/queue/skip/${tokenId}`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  // Pause queue
  pauseQueue: (department) => 
    apiCall(`/queue/${department}/pause`, { method: 'POST' }),

  // Resume queue
  resumeQueue: (department) => 
    apiCall(`/queue/${department}/resume`, { method: 'POST' }),
};

// Audit APIs
export const auditService = {
  // Get all audit logs
  getLogs: (filters = {}) => {
    const params = new URLSearchParams(filters);
    return apiCall(`/audit/logs?${params}`);
  },

  // Verify audit chain
  verifyChain: () => 
    apiCall('/audit/verify', { method: 'POST' }),

  // Get audit trail for specific token
  getTokenTrail: (token) => 
    apiCall(`/audit/token/${token}`),
};

// Doctor APIs
export const doctorService = {
  // Doctor login
  login: (email, password) => 
    apiCall('/doctors/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  // Get doctor info
  getInfo: () => 
    apiCall('/doctors/me'),

  // Mark no-show
  markNoShow: (tokenId, reason) => 
    apiCall(`/doctors/no-show/${tokenId}`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  // Emergency override
  emergencyOverride: (tokenId, reason) => 
    apiCall(`/doctors/override/${tokenId}`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
};

// Admin APIs
export const adminService = {
  // Admin login
  login: (email, password) => 
    apiCall('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  // Get dashboard stats
  getStats: () => 
    apiCall('/admin/stats'),

  // Get all doctors
  getDoctors: () => 
    apiCall('/admin/doctors'),

  // Add doctor
  addDoctor: (data) => 
    apiCall('/admin/doctors', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Update doctor
  updateDoctor: (doctorId, data) => 
    apiCall(`/admin/doctors/${doctorId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  // Delete doctor
  deleteDoctor: (doctorId) => 
    apiCall(`/admin/doctors/${doctorId}`, { method: 'DELETE' }),

  // Pause all queues
  pauseAllQueues: () => 
    apiCall('/admin/queues/pause-all', { method: 'POST' }),

  // Resume all queues
  resumeAllQueues: () => 
    apiCall('/admin/queues/resume-all', { method: 'POST' }),
};
