// server/routes/notices.js
const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET all notices
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT n.*, u.name AS university_name
       FROM notices n
       LEFT JOIN universities u ON n.university_id = u.id
       WHERE n.is_active = TRUE
       ORDER BY n.published_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single notice
router.get('/:id', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM notices WHERE id = $1', [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create notice (admin only — add auth middleware later)
router.post('/', async (req, res) => {
  const { title, body, category, university_name, short_name, university_id, deadline } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO notices (title, body, category, university_name, short_name, university_id, deadline)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [title, body, category, university_name, short_name, university_id || null, deadline || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update notice
router.put('/:id', async (req, res) => {
  const { title, body, category, university_name, short_name, deadline, is_active } = req.body;
  try {
    const result = await db.query(
      `UPDATE notices SET title=$1, body=$2, category=$3, university_name=$4,
       short_name=$5, deadline=$6, is_active=$7 WHERE id=$8 RETURNING *`,
      [title, body, category, university_name, short_name, deadline || null, is_active !== false, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE notice
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM notices WHERE id = $1', [req.params.id]);
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
