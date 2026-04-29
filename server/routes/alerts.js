// server/routes/alerts.js
const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET all subscribers
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM alert_subscribers ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST subscribe
router.post('/', async (req, res) => {
  const { name, phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'Phone number আবশ্যক' });
  try {
    const exists = await db.query('SELECT id FROM alert_subscribers WHERE phone = $1', [phone]);
    if (exists.rows.length) return res.json({ success: true, message: 'Already subscribed' });
    const result = await db.query(
      'INSERT INTO alert_subscribers (name, phone) VALUES ($1, $2) RETURNING *',
      [name, phone]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE subscriber
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM alert_subscribers WHERE id = $1', [req.params.id]);
    res.json({ message: 'Removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
