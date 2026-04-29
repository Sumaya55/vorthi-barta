// server/routes/careers.js
const express = require('express');
const router  = express.Router();
const db      = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM careers ORDER BY title ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM careers WHERE id = $1', [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { title, department, description, outlook, avg_salary } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO careers (title, department, description, outlook, avg_salary)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [title, department, description, outlook, avg_salary]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
