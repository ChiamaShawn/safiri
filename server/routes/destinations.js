const router = require('express').Router();
const db     = require('../db');

// GET /api/destinations?category=Safari&max_cost=5000&search=mara&hidden_gem=1
router.get('/', (req, res) => {
  const { category, max_cost, search, hidden_gem } = req.query;

  let query  = 'SELECT * FROM destinations WHERE 1=1';
  const params = [];

  if (category) { query += ' AND category = ?';                params.push(category); }
  if (max_cost) { query += ' AND avg_cost_per_day <= ?';       params.push(parseInt(max_cost)); }
  if (hidden_gem === '1') { query += ' AND is_hidden_gem = 1'; }
  if (search)   {
    query += ' AND (name LIKE ? OR county LIKE ? OR description LIKE ?)';
    const like = `%${search}%`;
    params.push(like, like, like);
  }

  query += ' ORDER BY rating DESC';

  res.json(db.prepare(query).all(...params));
});

// GET /api/destinations/:id  — returns destination + transport options to it + its accommodations
router.get('/:id', (req, res) => {
  const dest = db.prepare('SELECT * FROM destinations WHERE id = ?').get(req.params.id);
  if (!dest) return res.status(404).json({ error: 'Destination not found' });

  const transport = db.prepare(`
    SELECT * FROM transport_options
    WHERE destination LIKE ?
    ORDER BY price_kes ASC
  `).all(`%${dest.name}%`);

  const accommodations = db.prepare(`
    SELECT * FROM accommodations
    WHERE destination_id = ?
    ORDER BY price_per_night ASC
  `).all(dest.id);

  res.json({ destination: dest, transport, accommodations });
});

module.exports = router;
