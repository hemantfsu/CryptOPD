// ============================================================
// src/config/database.js — PostgreSQL connection pool
// ============================================================
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // SSL required for Supabase, disable for local dev
  ssl: process.env.NODE_ENV === 'production'
    ? { rejectUnauthorized: false }
    : false,
  max: 10,              // Max connections in pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 30000,  // 30s for remote Supabase
});

// Log pool errors
pool.on('error', (err) => {
  console.error('Unexpected database pool error:', err);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  getClient: () => pool.connect(),
  pool,
};
