// ============================================================
// database/seed.js — Populate initial data
// ============================================================
// Creates: 1 admin, 3 doctors, 5 patients, genesis audit entry
// ============================================================
require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { computeHash } = require('../src/utils/hashChain');
const { GENESIS_HASH } = require('../src/utils/constants');

const SALT_ROUNDS = 12;

async function seed() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  });

  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    console.log('🌱 Seeding database...\n');

    // ─── Admin ───────────────────────────────────────────
    const adminPassword = await bcrypt.hash('admin123', SALT_ROUNDS);
    const admin = await client.query(
      `INSERT INTO admins (name, email, password_hash)
       VALUES ('System Administrator', 'admin@hospital.gov.in', $1)
       RETURNING id, name, email`,
      [adminPassword]
    );
    console.log('✅ Admin created:', admin.rows[0].email);

    // ─── Doctors ─────────────────────────────────────────
    const doctorPassword = await bcrypt.hash('doctor123', SALT_ROUNDS);
    const doctors = [
      { name: 'Dr. Rajesh Kumar', email: 'rajesh@hospital.gov.in', department: 'GEN' },
      { name: 'Dr. Priya Sharma', email: 'priya@hospital.gov.in', department: 'CAR' },
      { name: 'Dr. Amit Patel', email: 'amit@hospital.gov.in', department: 'ORT' },
    ];

    for (const doc of doctors) {
      await client.query(
        `INSERT INTO doctors (name, email, password_hash, department, status)
         VALUES ($1, $2, $3, $4, 'available')`,
        [doc.name, doc.email, doctorPassword, doc.department]
      );
      console.log(`✅ Doctor created: ${doc.name} (${doc.department})`);
    }

    // ─── Patients ────────────────────────────────────────
    const patientPassword = await bcrypt.hash('patient123', SALT_ROUNDS);
    const patients = [
      { name: 'Ramesh Singh', phone: '9876543210' },
      { name: 'Neha Gupta', phone: '9876543211' },
      { name: 'Vikram Joshi', phone: '9876543212' },
      { name: 'Anjali Verma', phone: '9876543213' },
      { name: 'Sanjay Kumar', phone: '9876543214' },
    ];

    for (const pat of patients) {
      await client.query(
        `INSERT INTO patients (name, phone, password_hash)
         VALUES ($1, $2, $3)`,
        [pat.name, pat.phone, patientPassword]
      );
      console.log(`✅ Patient created: ${pat.name} (${pat.phone})`);
    }

    // ─── Genesis Audit Entry ─────────────────────────────
    // This is the first link in the cryptographic chain.
    const genesisTimestamp = new Date().toISOString();
    const genesisEntry = {
      action: 'SYSTEM_INIT',
      token: null,
      user_id: admin.rows[0].id,
      timestamp: genesisTimestamp,
      details: { message: 'OPD Queue Management System initialized' },
    };

    const genesisHash = computeHash(genesisEntry, GENESIS_HASH);

    await client.query(
      `INSERT INTO audit_logs (action, token, user_id, user_role, details, timestamp, previous_hash, current_hash)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        'SYSTEM_INIT',
        null,
        admin.rows[0].id,
        'admin',
        JSON.stringify({ message: 'OPD Queue Management System initialized' }),
        genesisTimestamp,
        GENESIS_HASH,
        genesisHash,
      ]
    );
    console.log('\n✅ Genesis audit entry created.');
    console.log(`   Previous hash: ${GENESIS_HASH.substring(0, 16)}...`);
    console.log(`   Current hash:  ${genesisHash.substring(0, 16)}...`);

    await client.query('COMMIT');

    console.log('\n🎉 Seed complete!\n');
    console.log('─── Login Credentials ──────────────────────');
    console.log('Admin:   admin@hospital.gov.in / admin123');
    console.log('Doctors: rajesh@hospital.gov.in / doctor123');
    console.log('         priya@hospital.gov.in  / doctor123');
    console.log('         amit@hospital.gov.in   / doctor123');
    console.log('Patient: phone 9876543210 / patient123');
    console.log('─────────────────────────────────────────────');

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Seed error:', error.message);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seed()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
