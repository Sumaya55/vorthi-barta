const express = require('express');
const router  = express.Router();
const db      = require('../db');
const jwt     = require('jsonwebtoken');
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');

const JWT_SECRET = process.env.JWT_SECRET || 'bdadmission_secret_2025';

// ── Upload folder ──
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename:    (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// ── Auth middleware ──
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

// POST /api/applications — submit application with files
router.post('/', auth, upload.fields([
  { name: 'photo',   maxCount: 1 },
  { name: 'ssc_doc', maxCount: 1 },
  { name: 'hsc_doc', maxCount: 1 },
  { name: 'nid_doc', maxCount: 1 },
]), async (req, res) => {
  const userId = req.user.id;
  const b      = req.body;
  const files  = req.files || {};

  const photoUrl  = files.photo?.[0]?.filename   ? `/uploads/${files.photo[0].filename}`   : null;
  const sscDocUrl = files.ssc_doc?.[0]?.filename  ? `/uploads/${files.ssc_doc[0].filename}` : null;
  const hscDocUrl = files.hsc_doc?.[0]?.filename  ? `/uploads/${files.hsc_doc[0].filename}` : null;
  const nidDocUrl = files.nid_doc?.[0]?.filename  ? `/uploads/${files.nid_doc[0].filename}` : null;

  try {
    // Check if already submitted
    const existing = await db.query('SELECT id FROM applications WHERE user_id=$1', [userId]);
    if (existing.rows.length) {
      return res.status(400).json({ error: 'তুমি আগেই তথ্য জমা দিয়েছো' });
    }

    const result = await db.query(`
      INSERT INTO applications (
        user_id,
        ssc_roll, ssc_reg, ssc_year, ssc_board, ssc_gpa,
        hsc_roll, hsc_reg, hsc_year, hsc_board, hsc_gpa,
        full_name, full_name_en, dob, gender,
        father_name, mother_name,
        guardian_name, guardian_relation, guardian_phone, guardian_income, guardian_job,
        address, postal_code, phone, email,
        id_type, id_number,
        photo_url, docs, status
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,
        $12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,
        $23,$24,$25,$26,$27,$28,$29,$30,'pending'
      ) RETURNING id`,
      [
        userId,
        b.ssc_roll, b.ssc_reg, b.ssc_year, b.ssc_board, parseFloat(b.ssc_gpa),
        b.hsc_roll, b.hsc_reg, b.hsc_year, b.hsc_board, parseFloat(b.hsc_gpa),
        b.full_name, b.full_name_en, b.dob, b.gender,
        b.father_name, b.mother_name,
        b.guardian_name, b.guardian_relation, b.guardian_phone, parseFloat(b.guardian_income || 0), b.guardian_job,
        b.address, b.postal_code, b.phone, b.email,
        b.id_type, b.id_number,
        photoUrl,
        JSON.stringify({ ssc: sscDocUrl, hsc: hscDocUrl, nid: nidDocUrl }),
      ]
    );

    res.status(201).json({ success: true, id: result.rows[0].id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/applications/me — get current user's application
router.get('/me', auth, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM applications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 1',
      [req.user.id]
    );
    if (!result.rows.length) return res.json(null);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/applications/:id — update application
router.put('/:id', auth, async (req, res) => {
  const b = req.body;
  try {
    const result = await db.query(`
      UPDATE applications SET
        full_name=$1, full_name_en=$2, dob=$3, gender=$4,
        father_name=$5, mother_name=$6, phone=$7, email=$8,
        address=$9, postal_code=$10, id_type=$11, id_number=$12,
        ssc_roll=$13, ssc_reg=$14, ssc_year=$15, ssc_board=$16, ssc_gpa=$17,
        hsc_roll=$18, hsc_reg=$19, hsc_year=$20, hsc_board=$21, hsc_gpa=$22,
        guardian_name=$23, guardian_relation=$24, guardian_phone=$25,
        guardian_income=$26, guardian_job=$27
      WHERE id=$28 AND user_id=$29 RETURNING *`,
      [
        b.full_name, b.full_name_en, b.dob, b.gender,
        b.father_name, b.mother_name, b.phone, b.email,
        b.address, b.postal_code, b.id_type, b.id_number,
        b.ssc_roll, b.ssc_reg, b.ssc_year, b.ssc_board, parseFloat(b.ssc_gpa || 0),
        b.hsc_roll, b.hsc_reg, b.hsc_year, b.hsc_board, parseFloat(b.hsc_gpa || 0),
        b.guardian_name, b.guardian_relation, b.guardian_phone,
        parseFloat(b.guardian_income || 0), b.guardian_job,
        req.params.id, req.user.id,
      ]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get('/:id/status', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, status, created_at FROM applications WHERE id=$1',
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
