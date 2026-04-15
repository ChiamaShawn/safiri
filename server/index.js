require('./db'); // init DB + seed before anything else

const express = require('express');
const cors    = require('cors');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'], credentials: true }));
app.use(express.json());

app.use('/api/auth',           require('./routes/auth'));
app.use('/api/destinations',   require('./routes/destinations'));
app.use('/api/transport',      require('./routes/transport'));
app.use('/api/accommodations', require('./routes/accommodations'));
app.use('/api/bookings',       require('./routes/bookings'));
app.use('/api/itinerary',      require('./routes/itinerary'));

if (process.env.NODE_ENV === 'production') {
  const dist = path.join(__dirname, '../client/dist');
  app.use(express.static(dist));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.listen(PORT, () =>
  console.log(`\n🌍  Safiri server → http://localhost:${PORT}\n`)
);
