-- ============================================================
-- OPD Queue Management System — Database Schema
-- ============================================================
-- Run this against your PostgreSQL / Supabase database
-- ============================================================

-- ─── Clean Start (drop if exists) ────────────────────────────

DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS queue_entries CASCADE;
DROP TABLE IF EXISTS queue_pause_state CASCADE;
DROP TABLE IF EXISTS patients CASCADE;
DROP TABLE IF EXISTS doctors CASCADE;
DROP TABLE IF EXISTS admins CASCADE;
DROP TYPE IF EXISTS queue_status CASCADE;
DROP TYPE IF EXISTS doctor_status CASCADE;
DROP TYPE IF EXISTS department_code CASCADE;
DROP TYPE IF EXISTS user_role CASCADE;

-- ─── Custom Types ────────────────────────────────────────────

CREATE TYPE department_code AS ENUM ('GEN', 'CAR', 'ORT');
CREATE TYPE queue_status AS ENUM ('waiting', 'active', 'completed', 'skipped', 'no_show', 'cancelled');
CREATE TYPE doctor_status AS ENUM ('available', 'busy', 'offline');
CREATE TYPE user_role AS ENUM ('patient', 'doctor', 'admin');

-- ─── Patients Table ──────────────────────────────────────────
-- One-time registration. Supports Aadhaar, phone, or temp ID login.

CREATE TABLE patients (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          VARCHAR(100) NOT NULL,
  phone         VARCHAR(15),
  aadhaar_hash  VARCHAR(64),          -- SHA-256 of Aadhaar (never store raw)
  temp_id       VARCHAR(20),          -- Temporary ID for walk-ins
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT chk_patient_identifier CHECK (
    phone IS NOT NULL OR aadhaar_hash IS NOT NULL OR temp_id IS NOT NULL
  )
);

CREATE UNIQUE INDEX idx_patients_phone ON patients(phone) WHERE phone IS NOT NULL;
CREATE UNIQUE INDEX idx_patients_aadhaar ON patients(aadhaar_hash) WHERE aadhaar_hash IS NOT NULL;
CREATE UNIQUE INDEX idx_patients_temp_id ON patients(temp_id) WHERE temp_id IS NOT NULL;

-- ─── Doctors Table ───────────────────────────────────────────

CREATE TABLE doctors (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            VARCHAR(100) NOT NULL,
  email           VARCHAR(100) UNIQUE NOT NULL,
  password_hash   VARCHAR(255) NOT NULL,
  department      department_code NOT NULL,
  status          doctor_status DEFAULT 'offline',
  total_served    INTEGER DEFAULT 0,
  avg_consultation_time INTEGER DEFAULT 12,   -- in minutes
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_doctors_department ON doctors(department);
CREATE INDEX idx_doctors_email ON doctors(email);

-- ─── Admins Table ────────────────────────────────────────────

CREATE TABLE admins (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Queue Entries Table ─────────────────────────────────────
-- The core queue state. Each row is a patient's place in queue.
--
-- CRITICAL CONSTRAINTS:
-- 1. Token format: {DEPT}-{NNN}  (e.g., GEN-001)
-- 2. Tokens are unique per day per department
-- 3. Only ONE active patient per department at any time
-- 4. Status transitions are enforced in application code

CREATE TABLE queue_entries (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token         VARCHAR(10) NOT NULL,
  patient_id    UUID NOT NULL REFERENCES patients(id),
  patient_name  VARCHAR(100) NOT NULL,     -- Denormalized for fast reads
  department    department_code NOT NULL,
  status        queue_status DEFAULT 'waiting',
  priority      INTEGER DEFAULT 0,         -- 0 = normal, 1 = emergency
  symptoms      TEXT,
  doctor_id     UUID REFERENCES doctors(id),

  -- Timestamps for analytics
  registered_at TIMESTAMPTZ DEFAULT NOW(),
  called_at     TIMESTAMPTZ,               -- When doctor called this patient
  completed_at  TIMESTAMPTZ,               -- When consultation ended

  -- Queue paused flag (per-department, tracked at row level)
  is_queue_paused BOOLEAN DEFAULT FALSE,

  CONSTRAINT chk_token_format CHECK (token ~ '^(GEN|CAR|ORT)-\d{3}$')
);

-- ★ CRITICAL: Only one 'active' patient per department
CREATE UNIQUE INDEX idx_one_active_per_dept
  ON queue_entries (department)
  WHERE status = 'active';

-- Unique token per day per department
-- Using immutable cast instead of DATE() which is only STABLE
CREATE UNIQUE INDEX idx_unique_token_per_day
  ON queue_entries (token, CAST(registered_at AT TIME ZONE 'UTC' AS DATE));

-- Fast lookups for queue operations
CREATE INDEX idx_queue_department_status ON queue_entries(department, status);
CREATE INDEX idx_queue_patient ON queue_entries(patient_id);
CREATE INDEX idx_queue_registered ON queue_entries(registered_at);

-- ─── Audit Logs Table ────────────────────────────────────────
-- The cryptographic hash chain. Append-only.
--
-- HASH CHAIN LOGIC:
-- current_hash = SHA256(action + token + user_id + timestamp + details + previous_hash)
--
-- The first entry (genesis) has previous_hash = '0' * 64
-- Each subsequent entry chains to the previous one.
-- Tampering with ANY entry breaks the chain from that point forward.

CREATE TABLE audit_logs (
  id            BIGSERIAL PRIMARY KEY,       -- Sequential for chain ordering
  action        VARCHAR(50) NOT NULL,
  token         VARCHAR(10),                 -- Related queue token (nullable for system actions)
  user_id       UUID NOT NULL,
  user_role     user_role NOT NULL,
  details       JSONB DEFAULT '{}',          -- Action-specific metadata
  timestamp     TEXT NOT NULL,                -- Stored as exact ISO string for hash reproducibility

  -- Cryptographic chain fields
  previous_hash VARCHAR(64) NOT NULL,
  current_hash  VARCHAR(64) NOT NULL,

  -- Immutability constraint — no updates allowed (enforced via trigger)
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_timestamp ON audit_logs(timestamp);
CREATE INDEX idx_audit_token ON audit_logs(token);
CREATE INDEX idx_audit_action ON audit_logs(action);
CREATE INDEX idx_audit_user ON audit_logs(user_id);

-- ─── Trigger: Prevent Audit Log Modification ─────────────────
-- This trigger prevents UPDATE and DELETE on audit_logs,
-- ensuring the chain integrity at the database level.

CREATE OR REPLACE FUNCTION prevent_audit_modification()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'Audit logs are immutable. UPDATE and DELETE operations are not allowed.';
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_immutable
  BEFORE UPDATE OR DELETE ON audit_logs
  FOR EACH ROW
  EXECUTE FUNCTION prevent_audit_modification();

-- ─── Queue Pause State Table ─────────────────────────────────
-- Tracks per-department pause state separately from queue entries

CREATE TABLE queue_pause_state (
  department    department_code PRIMARY KEY,
  is_paused     BOOLEAN DEFAULT FALSE,
  paused_at     TIMESTAMPTZ,
  paused_by     UUID
);

-- Initialize pause state for each department
INSERT INTO queue_pause_state (department) VALUES ('GEN'), ('CAR'), ('ORT');

-- ============================================================
-- Schema complete. Run seed.js next to populate initial data.
-- ============================================================
