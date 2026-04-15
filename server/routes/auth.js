const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const db     = require('../db');

const SECRET = process.env.JWT_SECRET || 'safiri-jwt-secret-2025';

const sign = (user) =>
  jwt.sign({ id: user.id, name: user.name, email: user.email }, SECRET, { expiresIn: '7d' });

// POST /api/auth/signup
router.post('/signup', (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: 'Name, email and password are required' });

  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email))
    return res.status(409).json({ error: 'Email already registered' });

  const { lastInsertRowid: id } = db
    .prepare('INSERT INTO users (name,email,password,phone) VALUES (?,?,?,?)')
    .run(name, email, bcrypt.hashSync(password, 10), phone || null);

  const user = { id, name, email };
  res.json({ token: sign(user), user });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  if (!user || !bcrypt.compareSync(password, user.password))
    return res.status(401).json({ error: 'Invalid email or password' });

  const { id, name, phone } = user;
  res.json({ token: sign({ id, name, email }), user: { id, name, email, phone } });
});

module.exports = router;
