// server/routes/consultancy.js
// Saves career consultancy form submissions to PostgreSQL

const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET all consultancy requests (admin)
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM consultancy_requests ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST — submit consultancy request from career form
router.post('/', async (req, res) => {
  const { name, phone, email, gpa, interests, message } = req.body;
  if (!name || !phone) return res.status(400).json({ error: 'নাম এবং মোবাইল নম্বর আবশ্যক' });
  try {
    const result = await db.query(
      `INSERT INTO consultancy_requests (name, phone, email, gpa, interests, message)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [name, phone, email, gpa, JSON.stringify(interests || []), message]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update status
router.put('/:id', async (req, res) => {
  const { status } = req.body;
  try {
    const result = await db.query(
      'UPDATE consultancy_requests SET status=$1 WHERE id=$2 RETURNING *',
      [status, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
