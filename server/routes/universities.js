// server/routes/universities.js
const express = require('express');
const router  = express.Router();
const db      = require('../db');

// GET all universities
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM universities ORDER BY name ASC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET search universities
router.get('/search', async (req, res) => {
  const { q } = req.query;
  try {
    const result = await db.query(
      `SELECT * FROM universities
       WHERE name ILIKE $1 OR short_name ILIKE $1 OR location ILIKE $1
       ORDER BY name ASC`,
      [`%${q}%`]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single university with admission windows
router.get('/:id', async (req, res) => {
  try {
    const uni = await db.query('SELECT * FROM universities WHERE id = $1', [req.params.id]);
    if (!uni.rows.length) return res.status(404).json({ error: 'Not found' });

    const windows = await db.query(
      'SELECT * FROM admission_windows WHERE university_id = $1 ORDER BY open_date DESC',
      [req.params.id]
    );

    res.json({ ...uni.rows[0], admission_windows: windows.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create university
router.post('/', async (req, res) => {
  const { name, short_name, type, location, website, logo_url, description, seats, deadline, units, info, category } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO universities (name, short_name, type, location, website, logo_url, description, seats, deadline, units, info, category)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
      [name, short_name, type, location, website, logo_url, description, seats, deadline || null,
       JSON.stringify(units || []), JSON.stringify(info || {}), category || 'public']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update university
router.put('/:id', async (req, res) => {
  const { name, short_name, type, location, website, seats, deadline, units, info } = req.body;
  try {
    const result = await db.query(
      `UPDATE universities SET name=$1, short_name=$2, type=$3, location=$4,
       website=$5, seats=$6, deadline=$7, units=$8, info=$9, updated_at=NOW()
       WHERE id=$10 RETURNING *`,
      [name, short_name, type, location, website, seats, deadline,
       JSON.stringify(units || []), JSON.stringify(info || {}), req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE university
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM universities WHERE id = $1', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
