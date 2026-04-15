const router = require('express').Router();
const db     = require('../db');

// GET /api/transport?origin=Nairobi&destination=Mombasa&type=bus
router.get('/', (req, res) => {
  const { origin, destination, type } = req.query;

  let query    = 'SELECT * FROM transport_options WHERE 1=1';
  const params = [];

  if (origin)      { query += ' AND origin LIKE ?';      params.push(`%${origin}%`); }
  if (destination) { query += ' AND destination LIKE ?'; params.push(`%${destination}%`); }
  if (type)        { query += ' AND type = ?';            params.push(type); }

  query += ' ORDER BY price_kes ASC';

  res.json(db.prepare(query).all(...params));
});

// GET /api/transport/:id
router.get('/:id', (req, res) => {
  const t = db.prepare('SELECT * FROM transport_options WHERE id = ?').get(req.params.id);
  if (!t) return res.status(404).json({ error: 'Not found' });
  res.json(t);
});

// GET /api/transport/origins  — distinct origin cities for the search dropdowns
router.get('/meta/origins', (_req, res) => {
  const rows = db.prepare('SELECT DISTINCT origin FROM transport_options ORDER BY origin').all();
  res.json(rows.map(r => r.origin));
});

router.get('/meta/destinations', (_req, res) => {
  const rows = db.prepare('SELECT DISTINCT destination FROM transport_options ORDER BY destination').all();
  res.json(rows.map(r => r.destination));
});

module.exports = router;
