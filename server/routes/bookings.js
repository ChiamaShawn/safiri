const router = require('express').Router();
const db     = require('../db');
const auth   = require('../middleware/auth');

function makeRef() {
  return 'SAF-' + Date.now().toString(36).toUpperCase().slice(-4) +
         Math.random().toString(36).slice(2, 6).toUpperCase();
}

// GET /api/bookings  — current user's bookings with enriched details
router.get('/', auth, (req, res) => {
  const bookings = db.prepare('SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);

  const enriched = bookings.map(b => {
    if (b.booking_type === 'transport') {
      const item = db.prepare('SELECT * FROM transport_options WHERE id = ?').get(b.reference_id);
      return { ...b, item };
    } else {
      const item = db.prepare(`
        SELECT a.*, d.name AS destination_name FROM accommodations a
        JOIN destinations d ON d.id = a.destination_id
        WHERE a.id = ?
      `).get(b.reference_id);
      return { ...b, item };
    }
  });

  res.json(enriched);
});

// POST /api/bookings
router.post('/', auth, (req, res) => {
  const { booking_type, reference_id, travel_date, passengers, total_amount, payment_method, mpesa_phone } = req.body;

  if (!booking_type || !reference_id || !travel_date || !total_amount || !payment_method)
    return res.status(400).json({ error: 'Missing required booking fields' });

  // Validate the item exists
  const table = booking_type === 'transport' ? 'transport_options' : 'accommodations';
  const item  = db.prepare(`SELECT id FROM ${table} WHERE id = ?`).get(reference_id);
  if (!item) return res.status(404).json({ error: 'Item not found' });

  const booking_ref = makeRef();

  const { lastInsertRowid: id } = db.prepare(`
    INSERT INTO bookings (user_id,booking_type,reference_id,travel_date,passengers,total_amount,payment_method,mpesa_phone,booking_ref)
    VALUES (?,?,?,?,?,?,?,?,?)
  `).run(
    req.user.id, booking_type, reference_id, travel_date,
    passengers || 1, total_amount, payment_method,
    mpesa_phone || null, booking_ref
  );

  res.json({ id, booking_ref, status: 'confirmed' });
});

// DELETE /api/bookings/:id  — cancel
router.delete('/:id', auth, (req, res) => {
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!booking) return res.status(404).json({ error: 'Booking not found' });

  db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
