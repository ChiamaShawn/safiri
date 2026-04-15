const router = require('express').Router();
const db     = require('../db');

// GET /api/accommodations?destination_id=1&type=hostel&max_price=5000
router.get('/', (req, res) => {
  const { destination_id, type, max_price } = req.query;

  let query    = `
    SELECT a.*, d.name AS destination_name, d.county, d.category
    FROM accommodations a
    JOIN destinations d ON d.id = a.destination_id
    WHERE 1=1
  `;
  const params = [];

  if (destination_id) { query += ' AND a.destination_id = ?';    params.push(parseInt(destination_id)); }
  if (type)           { query += ' AND a.type = ?';               params.push(type); }
  if (max_price)      { query += ' AND a.price_per_night <= ?';   params.push(parseInt(max_price)); }

  query += ' ORDER BY a.rating DESC';

  res.json(db.prepare(query).all(...params));
});

// GET /api/accommodations/:id
router.get('/:id', (req, res) => {
  const row = db.prepare(`
    SELECT a.*, d.name AS destination_name, d.county
    FROM accommodations a JOIN destinations d ON d.id = a.destination_id
    WHERE a.id = ?
  `).get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json(row);
});

module.exports = router;
