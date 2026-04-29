const express  = require('express');
const router   = express.Router();
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const db       = require('../db');

const JWT_SECRET  = process.env.JWT_SECRET || 'bdadmission_secret_2025';
const JWT_EXPIRES = process.env.JWT_EXPIRES_IN || '7d';

// ── Helper: generate token ──
const genToken = (user) => jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES });

// ── Helper: generate 6-digit OTP ──
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// ─────────────────────────────────────────────────────
// POST /api/auth/send-otp
// Sends OTP to phone number (stores in DB)
// ─────────────────────────────────────────────────────
router.post('/send-otp', async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'Phone number আবশ্যক' });

  const otp     = generateOTP();
  const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  try {
    // Save OTP to DB
    await db.query(
      `INSERT INTO otp_codes (phone, otp, expires_at)
       VALUES ($1, $2, $3)
       ON CONFLICT (phone) DO UPDATE SET otp=$2, expires_at=$3, created_at=NOW()`,
      [phone, otp, expires]
    );

    // TODO: Integrate SMS API here (e.g. BulkSMS BD, SSL Wireless)
    // For now, log OTP to console (remove in production)
    console.log(`📱 OTP for ${phone}: ${otp}`);

    res.json({ success: true, message: 'OTP পাঠানো হয়েছে', dev_otp: process.env.NODE_ENV === 'development' ? otp : undefined });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────
// POST /api/auth/login-otp
// Verify OTP and login
// ─────────────────────────────────────────────────────
router.post('/login-otp', async (req, res) => {
  const { phone, otp } = req.body;
  if (!phone || !otp) return res.status(400).json({ error: 'Phone ও OTP আবশ্যক' });

  try {
    // Verify OTP
    const otpRow = await db.query(
      'SELECT * FROM otp_codes WHERE phone=$1 AND otp=$2 AND expires_at > NOW()',
      [phone, otp]
    );
    if (!otpRow.rows.length) return res.status(401).json({ error: 'OTP ভুল বা মেয়াদ শেষ' });

    // Delete used OTP
    await db.query('DELETE FROM otp_codes WHERE phone=$1', [phone]);

    // Find or auto-create user
    let user = await db.query('SELECT * FROM users WHERE phone=$1', [phone]);
    if (!user.rows.length) {
      user = await db.query(
        `INSERT INTO users (name, phone, role) VALUES ($1, $2, 'student') RETURNING *`,
        ['User', phone]
      );
    }

    const { password: _, ...safeUser } = user.rows[0];
    res.json({ user: safeUser, token: genToken(safeUser) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────
// POST /api/auth/register-otp
// Verify OTP and register new user
// ─────────────────────────────────────────────────────
router.post('/register-otp', async (req, res) => {
  const { name, phone, otp } = req.body;
  if (!name || !phone || !otp) return res.status(400).json({ error: 'নাম, Phone ও OTP আবশ্যক' });

  try {
    // Verify OTP
    const otpRow = await db.query(
      'SELECT * FROM otp_codes WHERE phone=$1 AND otp=$2 AND expires_at > NOW()',
      [phone, otp]
    );
    if (!otpRow.rows.length) return res.status(401).json({ error: 'OTP ভুল বা মেয়াদ শেষ' });

    await db.query('DELETE FROM otp_codes WHERE phone=$1', [phone]);

    // Check if user exists
    const existing = await db.query('SELECT id FROM users WHERE phone=$1', [phone]);
    if (existing.rows.length) {
      const user = await db.query('SELECT * FROM users WHERE phone=$1', [phone]);
      const { password: _, ...safeUser } = user.rows[0];
      return res.json({ user: safeUser, token: genToken(safeUser) });
    }

    const result = await db.query(
      `INSERT INTO users (name, phone, role) VALUES ($1, $2, 'student') RETURNING *`,
      [name, phone]
    );

    const { password: _, ...safeUser } = result.rows[0];
    res.status(201).json({ user: safeUser, token: genToken(safeUser) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────
// POST /api/auth/register (Email)
// ─────────────────────────────────────────────────────
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'সব তথ্য দাও' });

  try {
    const existing = await db.query('SELECT id FROM users WHERE email=$1', [email]);
    if (existing.rows.length) return res.status(400).json({ error: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const result = await db.query(
      `INSERT INTO users (name, email, password, role) VALUES ($1,$2,$3,'student') RETURNING id, name, email, phone, role`,
      [name, email, hashed]
    );

    res.status(201).json({ user: result.rows[0], token: genToken(result.rows[0]) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────
// POST /api/auth/login (Email)
// ─────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email ও Password দাও' });

  try {
    const result = await db.query('SELECT * FROM users WHERE email=$1', [email]);
    if (!result.rows.length) return res.status(401).json({ error: 'Email বা Password ভুল' });

    const user  = result.rows[0];
    const match = await bcrypt.compare(password, user.password || '');
    if (!match) return res.status(401).json({ error: 'Email বা Password ভুল' });

    const { password: _, ...safeUser } = user;
    res.json({ user: safeUser, token: genToken(safeUser) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────
// GET /api/auth/me — get current user
// ─────────────────────────────────────────────────────
router.get('/me', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token নেই' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const result  = await db.query('SELECT id,name,email,phone,role FROM users WHERE id=$1', [decoded.id]);
    if (!result.rows.length) return res.status(404).json({ error: 'User নেই' });
    res.json(result.rows[0]);
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
});
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  try {
    const result = await db.query('SELECT id FROM users WHERE email=$1', [email]);
    if (!result.rows.length) return res.status(404).json({ error: 'Email পাওয়া যায়নি' });
    const token   = Math.random().toString(36).slice(2) + Date.now().toString(36);
    const expires = new Date(Date.now() + 60 * 60 * 1000);
    await db.query(
      `INSERT INTO password_resets (email, token, expires_at)
       VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE SET token=$2, expires_at=$3`,
      [email, token, expires]
    );
    console.log(`🔑 Reset Link: http://localhost:3000/reset-password?token=${token}`);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
module.exports = router;