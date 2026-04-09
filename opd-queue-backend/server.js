// ============================================================
// server.js — Entry point for the OPD Queue backend
// ============================================================
require('dotenv').config();
const app = require('./src/app');
const db = require('./src/config/database');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Verify database connection
    const result = await db.query('SELECT NOW()');
    console.log('✅ Database connected:', result.rows[0].now);

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🏥 OPD Queue Backend running on port ${PORT}`);
      console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
