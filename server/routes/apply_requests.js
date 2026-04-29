const express = require('express');
const router  = express.Router();
const db      = require('../db');
const jwt     = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'bdadmission_secret_2025';

const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token নেই' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Generate tracking ID
const genTrackingId = () => {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `BDA-REQ-${num}`;
};

// POST — Student submits apply request
router.post('/', auth, async (req, res) => {
  const { university_id, university_name, short_name, category } = req.body;
  if (!university_id) return res.status(400).json({ error: 'University আবশ্যক' });

  try {
    // Check if already requested
    const existing = await db.query(
      'SELECT id FROM apply_requests WHERE user_id=$1 AND university_id=$2',
      [req.user.id, university_id]
    );
    if (existing.rows.length) {
      return res.status(400).json({ error: 'এই university তে আগেই request করেছো', tracking_id: existing.rows[0].tracking_id });
    }

    // Get student application data
    const app = await db.query(
      'SELECT full_name, ssc_gpa, hsc_gpa FROM applications WHERE user_id=$1',
      [req.user.id]
    );

    const tracking_id = genTrackingId();

    const result = await db.query(
      `INSERT INTO apply_requests 
        (user_id, university_id, university_name, short_name, category, tracking_id, status, student_name, ssc_gpa, hsc_gpa)
       VALUES ($1,$2,$3,$4,$5,$6,'pending',$7,$8,$9) RETURNING *`,
      [
        req.user.id, university_id, university_name, short_name, category,
        tracking_id,
        app.rows[0]?.full_name || 'Student',
        app.rows[0]?.ssc_gpa || 0,
        app.rows[0]?.hsc_gpa || 0,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET — Student gets their own requests
router.get('/me', auth, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM apply_requests WHERE user_id=$1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET — Admin gets all requests
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT ar.*, u.email, u.phone as user_phone
       FROM apply_requests ar
       LEFT JOIN users u ON ar.user_id = u.id
       ORDER BY ar.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT — Admin updates status
router.put('/:id', async (req, res) => {
  const { status } = req.body;
  try {
    const result = await db.query(
      'UPDATE apply_requests SET status=$1 WHERE id=$2 RETURNING *',
      [status, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
