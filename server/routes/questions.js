// server/routes/questions.js
const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET all questions (with optional filters: ?subject=Physics&year=2023)
router.get('/', async (req, res) => {
  const { subject, year, topic } = req.query;
  let query  = 'SELECT * FROM questions WHERE 1=1';
  const params = [];
  let i = 1;

  if (subject) { query += ` AND subject = $${i++}`; params.push(subject); }
  if (year)    { query += ` AND year = $${i++}`;    params.push(year); }
  if (topic)   { query += ` AND topic ILIKE $${i++}`; params.push(`%${topic}%`); }

  query += ' ORDER BY subject, year DESC';

  try {
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single question
router.get('/:id', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM questions WHERE id = $1', [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create question
router.post('/', async (req, res) => {
  const { subject, topic, question, option_a, option_b, option_c, option_d, answer, explanation, year, source } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO questions
       (subject, topic, question, option_a, option_b, option_c, option_d, answer, explanation, year, source)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [subject, topic, question, option_a, option_b, option_c, option_d, answer, explanation, year, source]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
