// ============================================================
// database/runSchema.js — Execute schema.sql against the database
// ============================================================
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

async function runSchema() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  });

  try {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');

    console.log('🔄 Running database schema...');
    await pool.query(sql);
    console.log('✅ Schema applied successfully!');
  } catch (error) {
    console.error('❌ Schema error:', error.message);
    throw error;
  } finally {
    await pool.end();
  }
}

runSchema()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
