CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  department_id UUID NOT NULL,
  token_number BIGINT NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('WAITING', 'ACTIVE', 'COMPLETED', 'NO_SHOW', 'CANCELLED')),
  priority BOOLEAN NOT NULL DEFAULT FALSE,
  patient_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (department_id, token_number)
);
CREATE INDEX IF NOT EXISTS idx_tokens_waiting ON tokens (department_id, priority DESC, token_number) WHERE status = 'WAITING';

CREATE TABLE IF NOT EXISTS audit_chain (
  id BIGSERIAL PRIMARY KEY,
  action_type VARCHAR(30) NOT NULL CHECK (action_type IN ('REGISTER', 'CALL_NEXT', 'COMPLETE', 'NO_SHOW', 'CANCEL', 'EMERGENCY_INSERT', 'GENESIS')),
  token_id UUID,
  user_id UUID,
  timestamp BIGINT NOT NULL,
  action_details JSONB NOT NULL,
  prev_hash BYTEA NOT NULL,
  curr_hash BYTEA NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_audit_chain_order ON audit_chain (id);

CREATE OR REPLACE FUNCTION protect_audit_chain() RETURNS TRIGGER AS $$
BEGIN RAISE EXCEPTION 'Audit chain is immutable'; END;
$$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS audit_chain_immutable ON audit_chain;
CREATE TRIGGER audit_chain_immutable BEFORE UPDATE OR DELETE ON audit_chain FOR EACH ROW EXECUTE FUNCTION protect_audit_chain();
