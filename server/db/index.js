const { Pool } = require('pg');

const pool = new Pool({
  host:     'localhost',
  port:     5432,
  database: 'bd_admission',
  user:     'postgres',
  password: 'admin123',
});

pool.on('connect', () => console.log('✅ Connected to PostgreSQL'));
pool.on('error',   (err) => console.error('❌ PostgreSQL error:', err));

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};