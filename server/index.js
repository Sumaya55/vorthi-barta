// server/index.js
const express = require('express');
const cors    = require('cors');
require('dotenv').config();

const app = express();

// ── Middleware ───────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));
app.use(express.json());
app.use('/uploads', require('express').static(require('path').join(__dirname, 'uploads')));

// ── Routes ───────────────────────────────────────────
app.use('/api/notices',      require('./routes/notices'));
app.use('/api/universities', require('./routes/universities'));
app.use('/api/careers',      require('./routes/careers'));
app.use('/api/questions',    require('./routes/questions'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/consultancy',  require('./routes/consultancy'));
app.use('/api/alerts',       require('./routes/alerts'));
app.use('/api/admin',        require('./routes/admin'));
app.use('/api/apply-requests', require('./routes/apply_requests'));

// ── Health check ─────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// ── Start ─────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
