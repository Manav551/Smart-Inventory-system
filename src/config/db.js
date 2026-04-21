// src/config/db.js
// ─────────────────────────────────────────────────────────────
// Creates a MySQL connection pool that talks to Amazon RDS.
// A pool keeps several connections open so the server doesn't
// have to reconnect on every API request.
// ─────────────────────────────────────────────────────────────
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host:     process.env.DB_HOST,      // RDS endpoint URL
  port:     process.env.DB_PORT || 3306,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,                // max simultaneous connections
  queueLimit: 0,
});

// Quick sanity-check on startup
(async () => {
  try {
    const conn = await pool.getConnection();
    console.log('✅  MySQL (RDS) connected successfully');
    conn.release();
  } catch (err) {
    console.error('❌  MySQL connection failed:', err.message);
    process.exit(1);
  }
})();

module.exports = pool;
