// ============================================================
// src/utils/constants.js — Shared constants
// ============================================================

const DEPARTMENTS = {
  GEN: { code: 'GEN', name: 'General Medicine' },
  CAR: { code: 'CAR', name: 'Cardiology' },
  ORT: { code: 'ORT', name: 'Orthopedic' },
};

const QUEUE_STATUS = {
  WAITING: 'waiting',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  SKIPPED: 'skipped',
  NO_SHOW: 'no_show',
  CANCELLED: 'cancelled',
};

const AUDIT_ACTIONS = {
  PATIENT_REGISTERED: 'PATIENT_REGISTERED',
  PATIENT_CALLED_NEXT: 'PATIENT_CALLED_NEXT',
  PATIENT_COMPLETED: 'PATIENT_COMPLETED',
  PATIENT_SKIPPED: 'PATIENT_SKIPPED',
  PATIENT_NO_SHOW: 'PATIENT_NO_SHOW',
  PATIENT_CANCELLED: 'PATIENT_CANCELLED',
  PATIENT_OVERRIDE: 'PATIENT_OVERRIDE',
  QUEUE_PAUSED: 'QUEUE_PAUSED',
  QUEUE_RESUMED: 'QUEUE_RESUMED',
  DOCTOR_ADDED: 'DOCTOR_ADDED',
  DOCTOR_UPDATED: 'DOCTOR_UPDATED',
  DOCTOR_REMOVED: 'DOCTOR_REMOVED',
  SYSTEM_INIT: 'SYSTEM_INIT',
};

// Valid state transitions for queue entries
const VALID_TRANSITIONS = {
  waiting: ['active', 'cancelled'],
  active: ['completed', 'skipped', 'no_show'],
  // Terminal states — no further transitions
  completed: [],
  skipped: [],
  no_show: [],
  cancelled: [],
};

const GENESIS_HASH = '0'.repeat(64);

module.exports = {
  DEPARTMENTS,
  QUEUE_STATUS,
  AUDIT_ACTIONS,
  VALID_TRANSITIONS,
  GENESIS_HASH,
};
