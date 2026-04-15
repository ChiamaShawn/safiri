const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const db = new Database(path.join(__dirname, 'safiri.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ─── Schema ────────────────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    email      TEXT    UNIQUE NOT NULL,
    password   TEXT    NOT NULL,
    phone      TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS destinations (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    name             TEXT    NOT NULL,
    county           TEXT    NOT NULL,
    region           TEXT    NOT NULL,
    description      TEXT,
    category         TEXT    NOT NULL,
    avg_cost_per_day INTEGER NOT NULL,
    rating           REAL    DEFAULT 4.0,
    is_hidden_gem    INTEGER DEFAULT 0,
    tags             TEXT,
    highlights       TEXT
  );

  CREATE TABLE IF NOT EXISTS transport_options (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    type            TEXT    NOT NULL,
    provider        TEXT    NOT NULL,
    origin          TEXT    NOT NULL,
    destination     TEXT    NOT NULL,
    departure_time  TEXT    NOT NULL,
    arrival_time    TEXT    NOT NULL,
    price_kes       INTEGER NOT NULL,
    available_seats INTEGER DEFAULT 50,
    amenities       TEXT,
    days_of_week    TEXT    DEFAULT 'Mon,Tue,Wed,Thu,Fri,Sat,Sun'
  );

  CREATE TABLE IF NOT EXISTS accommodations (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    name             TEXT    NOT NULL,
    destination_id   INTEGER NOT NULL REFERENCES destinations(id),
    type             TEXT    NOT NULL,
    price_per_night  INTEGER NOT NULL,
    rating           REAL    DEFAULT 4.0,
    amenities        TEXT,
    description      TEXT,
    max_guests       INTEGER DEFAULT 2
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id        INTEGER NOT NULL REFERENCES users(id),
    booking_type   TEXT    NOT NULL,
    reference_id   INTEGER NOT NULL,
    travel_date    TEXT    NOT NULL,
    passengers     INTEGER DEFAULT 1,
    status         TEXT    DEFAULT 'confirmed',
    total_amount   INTEGER NOT NULL,
    payment_method TEXT    NOT NULL,
    mpesa_phone    TEXT,
    booking_ref    TEXT    NOT NULL,
    created_at     DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// ─── Seed ──────────────────────────────────────────────────────────────────
const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get().c;

if (userCount === 0) {
  const hash = bcrypt.hashSync('demo1234', 10);

  db.prepare('INSERT INTO users (name,email,password,phone) VALUES (?,?,?,?)')
    .run('Amara Wanjiku', 'demo@safiri.co.ke', hash, '0712345678');

  // ── Destinations ─────────────────────────────────────────────────────────
  const insertDest = db.prepare(`
    INSERT INTO destinations (name,county,region,description,category,avg_cost_per_day,rating,is_hidden_gem,tags,highlights)
    VALUES (?,?,?,?,?,?,?,?,?,?)
  `);

  const destinations = [
    {
      name: 'Maasai Mara',
      county: 'Narok', region: 'Rift Valley',
      description: "Home to the world-famous Great Migration and the Big Five. Experience authentic Maasai culture alongside breathtaking wildlife in one of Africa's most iconic game reserves.",
      category: 'Safari', avg_cost_per_day: 8500, rating: 4.9, is_hidden_gem: 0,
      tags: 'Big Five,Great Migration,Maasai Culture,Hot Air Balloon',
      highlights: 'Lion sightings at dawn,Wildebeest migration (Jul–Oct),Maasai village visit,Sundowner game drive,Hot air balloon safari',
    },
    {
      name: 'Diani Beach',
      county: 'Kwale', region: 'Coast',
      description: "White powder sand beaches stretching for miles, crystal-clear turquoise waters, and the best snorkeling in East Africa. A paradise just 30 km south of Mombasa.",
      category: 'Beach', avg_cost_per_day: 5500, rating: 4.8, is_hidden_gem: 0,
      tags: 'White Sand,Snorkeling,Kitesurfing,Seafood',
      highlights: 'Kite surfing at Diani Reef,Colobus monkey sanctuary,Glass-bottom boat tour,Deep sea fishing,Wasini Island dhow trip',
    },
    {
      name: 'Lake Nakuru',
      county: 'Nakuru', region: 'Rift Valley',
      description: "Famous for its flamingo flocks and rhino sanctuary. Lake Nakuru National Park is one of Kenya's most accessible and rewarding wildlife destinations from Nairobi.",
      category: 'Safari', avg_cost_per_day: 4200, rating: 4.7, is_hidden_gem: 0,
      tags: 'Flamingos,Rhinos,Bird Watching,Lake Views',
      highlights: 'Flamingo flocks at sunrise,White rhino tracking,Baboon Cliff viewpoint,Lion and leopard sightings,Pelican Point picnic',
    },
    {
      name: 'Lamu Island',
      county: 'Lamu', region: 'Coast',
      description: "A UNESCO World Heritage site and Kenya's oldest living town. No cars, Swahili architecture, and a pace of life unchanged for centuries. Pure East African soul.",
      category: 'Culture', avg_cost_per_day: 6200, rating: 4.8, is_hidden_gem: 1,
      tags: 'UNESCO Heritage,Swahili Culture,Dhow Sailing,Donkeys',
      highlights: 'Old Town walking tour,Dhow sailing at sunset,Lamu Museum,Shela Beach walk,Fresh seafood at the waterfront',
    },
    {
      name: 'Mount Kenya',
      county: 'Nyeri', region: 'Central',
      description: "Africa's second highest peak offers world-class trekking, glaciers, and unique Afro-alpine ecosystems. Multiple routes suit all experience levels.",
      category: 'Adventure', avg_cost_per_day: 7000, rating: 4.9, is_hidden_gem: 0,
      tags: 'Trekking,Glaciers,Camping,Wildlife',
      highlights: 'Point Lenana summit (4985m),Shiptons Camp overnight,Vertical Bog trail,Buffalo herd encounters,Sunrise from the crater',
    },
    {
      name: "Hell's Gate",
      county: 'Nakuru', region: 'Rift Valley',
      description: "Dramatic cliffs, geothermal steam jets, and gorges that inspired The Lion King. One of Kenya's few parks where you can walk and cycle freely among wildlife.",
      category: 'Adventure', avg_cost_per_day: 2800, rating: 4.6, is_hidden_gem: 1,
      tags: 'Cycling,Gorge Walk,Rock Climbing,Geothermal',
      highlights: 'Cycling among zebras and giraffes,Fischer Tower rock climb,Gorge water walk,Olkaria hot springs,Obsidian Caves',
    },
    {
      name: 'Kisumu',
      county: 'Kisumu', region: 'Nyanza',
      description: "Kenya's third city sits on the shores of Lake Victoria, offering vibrant local culture, fresh tilapia, Hippo Point sunsets, and the gateway to Rusinga Island.",
      category: 'Lakeside', avg_cost_per_day: 3200, rating: 4.4, is_hidden_gem: 1,
      tags: 'Lake Victoria,Hippos,Fish Market,Sunset Views',
      highlights: 'Hippo Point sunset,Kisumu Impala Sanctuary,Kit Mikayi sacred rock,Dunga Beach fresh tilapia,Rusinga Island day trip',
    },
    {
      name: 'Amboseli',
      county: 'Kajiado', region: 'Rift Valley',
      description: "Kenya's most photogenic park — large elephant herds roam against snow-capped Kilimanjaro. A bucket-list destination with views that no photographer ever forgets.",
      category: 'Safari', avg_cost_per_day: 9200, rating: 4.9, is_hidden_gem: 0,
      tags: 'Kilimanjaro Views,Elephants,Photography,Maasai',
      highlights: 'Elephants with Kilimanjaro backdrop,Observation Hill panorama,Maasai cultural boma,Large elephant family herds,Sunrise game drive',
    },
    {
      name: 'Watamu',
      county: 'Kilifi', region: 'Coast',
      description: "A quiet coastal village with pristine beaches, a marine national park, and sea turtle nesting season. More laid-back and affordable than Diani with equal beauty.",
      category: 'Beach', avg_cost_per_day: 4000, rating: 4.7, is_hidden_gem: 1,
      tags: 'Sea Turtles,Marine Park,Snorkeling,Quiet Beach',
      highlights: 'Sea turtle nesting tours (Oct–Mar),Watamu Marine Park snorkeling,Gede Ruins (14th century),Bio Ken Snake Farm,Whale shark snorkeling',
    },
    {
      name: 'Lake Naivasha',
      county: 'Nakuru', region: 'Rift Valley',
      description: "A popular Nairobi weekend escape — boat rides past hippos, cycling in Hell's Gate next door, flamingo sightings, and upmarket lakeside lodges at fair prices.",
      category: 'Lakeside', avg_cost_per_day: 3800, rating: 4.5, is_hidden_gem: 0,
      tags: 'Hippos,Cycling,Boat Rides,Flower Farms',
      highlights: 'Hippo-watching boat rides,Crescent Island walking safari,Elsamere Conservation Centre,Hell\'s Gate cycling day trip,Flamingo sightings at dusk',
    },
  ];

  const destIds = {};
  for (const d of destinations) {
    const { lastInsertRowid: id } = insertDest.run(
      d.name, d.county, d.region, d.description,
      d.category, d.avg_cost_per_day, d.rating, d.is_hidden_gem,
      d.tags, d.highlights
    );
    destIds[d.name] = id;
  }

  // ── Transport Options ─────────────────────────────────────────────────────
  const insertT = db.prepare(`
    INSERT INTO transport_options
      (type,provider,origin,destination,departure_time,arrival_time,price_kes,available_seats,amenities,days_of_week)
    VALUES (?,?,?,?,?,?,?,?,?,?)
  `);

  const transports = [
    // Nairobi → Mombasa
    ['bus',    'Easy Coach',           'Nairobi', 'Mombasa',       '08:00', '16:00', 2200,  45, 'AC,WiFi,Reclining Seats',           'Mon,Tue,Wed,Thu,Fri,Sat,Sun'],
    ['bus',    'Modern Coast',         'Nairobi', 'Mombasa',       '21:00', '05:00', 2500,  38, 'AC,Entertainment,Blankets',         'Mon,Tue,Wed,Thu,Fri,Sat,Sun'],
    ['flight', 'Kenya Airways',        'Nairobi', 'Mombasa',       '07:30', '08:25', 8500,  28, 'Meals,23kg Baggage,Entertainment',  'Mon,Tue,Wed,Thu,Fri,Sat,Sun'],
    ['flight', 'Jambojet',             'Nairobi', 'Mombasa',       '14:00', '14:55', 5200,  15, 'Snacks,15kg Baggage',               'Mon,Wed,Fri,Sat,Sun'],
    ['train',  'Madaraka Express',     'Nairobi', 'Mombasa',       '09:00', '14:00', 3000,  60, 'AC,Meals,Panoramic Windows',        'Mon,Tue,Wed,Thu,Fri,Sat,Sun'],
    // Nairobi → Kisumu
    ['bus',    'Easy Coach',           'Nairobi', 'Kisumu',        '07:30', '15:00', 1800,  42, 'AC,WiFi',                           'Mon,Tue,Wed,Thu,Fri,Sat,Sun'],
    ['flight', 'Kenya Airways',        'Nairobi', 'Kisumu',        '08:00', '09:00', 7500,  22, 'Meals,23kg Baggage',                'Mon,Wed,Fri,Sun'],
    ['flight', 'Jambojet',             'Nairobi', 'Kisumu',        '16:00', '17:00', 4500,  18, 'Snacks,15kg Baggage',               'Tue,Thu,Sat'],
    // Nairobi → Nakuru (for Lake Nakuru & Hell's Gate)
    ['bus',    'Easy Coach',           'Nairobi', 'Nakuru',        '09:00', '12:00', 800,   50, 'AC',                                'Mon,Tue,Wed,Thu,Fri,Sat,Sun'],
    ['bus',    'Modern Coast',         'Nairobi', 'Nakuru',        '14:00', '17:00', 900,   44, 'AC,Reclining Seats',               'Mon,Tue,Wed,Thu,Fri,Sat,Sun'],
    // Nairobi → Naivasha
    ['bus',    'Easy Coach',           'Nairobi', 'Lake Naivasha', '10:00', '12:30', 500,   50, 'AC',                                'Mon,Tue,Wed,Thu,Fri,Sat,Sun'],
    ['bus',    'Modern Coast',         'Nairobi', 'Lake Naivasha', '15:00', '17:30', 600,   44, 'AC,WiFi',                           'Mon,Tue,Wed,Thu,Fri,Sat,Sun'],
    // Nairobi → Maasai Mara
    ['bus',    'Narok Shuttle',        'Nairobi', 'Maasai Mara',   '07:00', '13:00', 3500,  14, 'AC,4WD Vehicle',                   'Mon,Tue,Wed,Thu,Fri,Sat,Sun'],
    ['flight', 'SafariLink',           'Nairobi', 'Maasai Mara',   '08:00', '09:10', 18500,  8, 'Scenic Flight,15kg Baggage',        'Mon,Wed,Fri,Sat,Sun'],
    // Nairobi → Amboseli
    ['bus',    'Amboseli Shuttle',     'Nairobi', 'Amboseli',      '07:00', '12:00', 2800,  16, 'AC,4WD Vehicle',                   'Mon,Wed,Fri,Sat,Sun'],
    ['flight', 'SafariLink',           'Nairobi', 'Amboseli',      '07:30', '08:30', 16000,  8, 'Scenic Flight,15kg Baggage',        'Tue,Thu,Sat,Sun'],
    // Nairobi → Mount Kenya
    ['bus',    'Easy Coach',           'Nairobi', 'Mount Kenya',   '07:00', '10:30', 900,   45, 'AC',                                'Mon,Tue,Wed,Thu,Fri,Sat,Sun'],
    ['bus',    'Modern Coach',         'Nairobi', 'Mount Kenya',   '08:00', '11:30', 1000,  40, 'AC,WiFi',                           'Mon,Tue,Wed,Thu,Fri,Sat,Sun'],
    // Mombasa → Diani
    ['ride',   'Uber',                 'Mombasa', 'Diani Beach',   'On demand', '~45 min', 1200, 4, 'Door-to-Door,AC',              'Mon,Tue,Wed,Thu,Fri,Sat,Sun'],
    ['bus',    'Diani Beach Bus',      'Mombasa', 'Diani Beach',   '09:00', '10:00', 300,   35, 'Direct Service',                   'Mon,Tue,Wed,Thu,Fri,Sat,Sun'],
    // Mombasa → Watamu
    ['bus',    'Malindi Bus Service',  'Mombasa', 'Watamu',        '09:00', '12:00', 600,   35, 'Direct Route',                     'Mon,Tue,Wed,Thu,Fri,Sat,Sun'],
    // Mombasa → Lamu
    ['flight', 'Jambojet',             'Mombasa', 'Lamu Island',   '10:00', '11:00', 6200,  12, 'Snacks,15kg Baggage',              'Mon,Wed,Fri,Sun'],
    ['flight', 'AirKenya',             'Mombasa', 'Lamu Island',   '14:30', '15:30', 7800,  10, 'Scenic Flight,15kg Baggage',       'Tue,Thu,Sat'],
  ];

  for (const t of transports) insertT.run(...t);

  // ── Accommodations ────────────────────────────────────────────────────────
  const insertA = db.prepare(`
    INSERT INTO accommodations (name,destination_id,type,price_per_night,rating,amenities,description,max_guests)
    VALUES (?,?,?,?,?,?,?,?)
  `);

  const accoms = [
    // Maasai Mara
    ['Mara Budget Camp',          'Maasai Mara', 'camp',   3500,  4.2, 'Tent,Meals,Game Drives',               'Budget-friendly tented camp deep in the Mara ecosystem',                        2],
    ['Mara Serena Lodge',         'Maasai Mara', 'lodge', 12000,  4.8, 'Pool,Restaurant,WiFi,Game Drives',     'Mid-range lodge with sweeping Mara views and full board',                        3],
    ["Governor's Camp",           'Maasai Mara', 'lodge', 45000,  4.9, 'Luxury Tents,Private Butler,Pool,Spa', 'Legendary luxury camp for the ultimate Mara experience',                         2],
    // Diani Beach
    ['Diani Backpackers',         'Diani Beach', 'hostel', 1500,  4.1, 'Pool,Bar,Beach Access,Dorms',          'Social hostel steps from the white sand beach',                                  1],
    ['Bahari Beach Hotel',        'Diani Beach', 'hotel',  6500,  4.5, 'Pool,Restaurant,WiFi,Beach Access',    'Comfortable beachfront hotel with ocean-facing rooms',                           3],
    ['Almanara Boutique Hotel',   'Diani Beach', 'hotel', 18000,  4.8, 'Private Pool,Spa,Restaurant,Beachfront','Award-winning boutique hotel on pristine Diani sands',                          2],
    // Lake Nakuru
    ['Nakuru Backpackers Inn',    'Lake Nakuru', 'hostel', 1200,  3.9, 'WiFi,Breakfast,Parking',               'No-frills budget digs near the park gate',                                       2],
    ['Lake Nakuru Lodge',         'Lake Nakuru', 'lodge',  7500,  4.6, 'Pool,Restaurant,Game Drives,WiFi',     'Classic lodge inside the national park with lake views',                         3],
    ['Sarova Lion Hill Lodge',    'Lake Nakuru', 'hotel', 14000,  4.7, 'Pool,Spa,Restaurant,Bar',              'Premium lodge overlooking the flamingo-rich Lake Nakuru',                        2],
    // Lamu Island
    ['Lamu Backpackers',          'Lamu Island', 'hostel', 1800,  4.0, 'Rooftop,Shared Kitchen,Free Dhow Trip','Cozy hostel in Old Town with spectacular rooftop sunset views',                   1],
    ['Lamu House Hotel',          'Lamu Island', 'hotel',  8500,  4.7, 'Rooftop Pool,Restaurant,WiFi,Tours',   'Beautifully restored Swahili house in the historic Old Town',                    2],
    ['Peponi Hotel',              'Lamu Island', 'hotel', 22000,  4.9, 'Seafront,Restaurant,Bar,Dhow Trips',   "Iconic Lamu hotel beloved by travellers for over 50 years",                      2],
    // Mount Kenya
    ['Mount Kenya Hostel',        'Mount Kenya', 'hostel', 2000,  4.0, 'Dorms,Gear Storage,Hot Shower',        'Budget option for trekkers right at the park gate',                              1],
    ['Naro Moru River Lodge',     'Mount Kenya', 'lodge',  4500,  4.4, 'Meals,Porter Hire,Equipment Rental',   "Classic trekking basecamp on the Naro Moru route",                               4],
    ['Serena Mountain Lodge',     'Mount Kenya', 'lodge', 20000,  4.8, 'Wildlife Viewing,Full Board,Heated Rooms','Treehouse-style lodge with nightly wildlife visits',                           2],
    // Hell's Gate
    ["Fisherman's Camp",          "Hell's Gate", 'camp',   1000,  4.1, 'Camping,Basic Facilities,Hippo Viewing','Simple lakeside camp with hippo sightings from your tent',                      4],
    ["Crayfish Camp",             "Hell's Gate", 'camp',   2500,  4.3, 'Tents,Campfire,Restaurant',            'Comfortable camp with great tilapia and lakeside sundowners',                    2],
    ['Lake Naivasha Sopa Resort', "Hell's Gate", 'hotel',  9000,  4.6, 'Pool,Restaurant,Boat Rides,WiFi',      'Upmarket resort on the shores of Lake Naivasha',                                 2],
    // Kisumu
    ['Kisumu Hotel',              'Kisumu',      'hotel',  2800,  4.0, 'WiFi,Restaurant,Parking',              'Central Kisumu hotel with lake views from upper floors',                         2],
    ['Imperial Hotel Kisumu',     'Kisumu',      'hotel',  5500,  4.4, 'Pool,Restaurant,WiFi,Conference',      'Best mid-range hotel in the heart of Kisumu city',                               2],
    ['Kiboko Bay Resort',         'Kisumu',      'hotel',  7200,  4.6, 'Pool,Restaurant,Hippo Viewing,WiFi',   'Lakeside resort where hippos regularly visit the shore',                         3],
    // Amboseli
    ['Amboseli Budget Camp',      'Amboseli',    'camp',   4000,  4.1, 'Tented Rooms,Meals,Game Drives',       'Affordable camp inside Amboseli with Kilimanjaro views',                         2],
    ['Amboseli Serena Lodge',     'Amboseli',    'lodge', 16000,  4.7, 'Pool,Restaurant,Spa,Game Drives',      'Stunning lodge with direct Kilimanjaro framing the view',                        2],
    ['Tortilis Camp',             'Amboseli',    'lodge', 55000,  4.9, 'Luxury Tents,Pool,Private Guides,Conservation','Award-winning eco-luxury camp in private conservancy',                  2],
    // Watamu
    ['Watamu Beach Backpackers',  'Watamu',      'hostel', 1200,  4.2, 'Beach Access,Bar,Snorkeling Gear',     'Chill hostel right on the pristine Watamu beach',                                1],
    ['Turtle Bay Beach Club',     'Watamu',      'hotel',  8500,  4.6, 'Pool,Restaurant,Watersports,Beach',    'All-inclusive beach resort with excellent marine park access',                    4],
    ['Hemingways Watamu',         'Watamu',      'hotel', 12000,  4.8, 'Pool,Restaurant,Deep Sea Fishing,WiFi', 'Historic refurbished hotel famous for deep-sea fishing',                        2],
    // Lake Naivasha
    ["Camp Carnelley's",          'Lake Naivasha','camp',  2200,  4.4, 'Camping,Cottage,Boat Hire,Restaurant', 'Popular lakeside camp with resident hippos on the grounds',                      4],
    ['Naivasha Sopa Resort',      'Lake Naivasha','hotel', 8500,  4.5, 'Pool,Restaurant,Boat Rides,WiFi',      'Upmarket resort with glowing sunset views over the lake',                        2],
    ['Great Rift Valley Lodge',   'Lake Naivasha','lodge',14000,  4.7, 'Pool,Golf,Restaurant,Spa',             'Premium lodge with golf course and panoramic Rift Valley views',                 2],
  ];

  for (const [name, destName, type, price, rating, amenities, desc, maxGuests] of accoms) {
    const destId = destIds[destName];
    if (destId) insertA.run(name, destId, type, price, rating, amenities, desc, maxGuests);
  }

  // ── Demo booking ──────────────────────────────────────────────────────────
  const userId = db.prepare('SELECT id FROM users WHERE email = ?').get('demo@safiri.co.ke').id;
  db.prepare(`
    INSERT INTO bookings (user_id,booking_type,reference_id,travel_date,passengers,status,total_amount,payment_method,mpesa_phone,booking_ref)
    VALUES (?,?,?,?,?,?,?,?,?,?)
  `).run(userId, 'transport', 5, '2026-05-01', 2, 'confirmed', 6000, 'mpesa', '0712345678', 'SAF-DEMO01');

  db.prepare(`
    INSERT INTO bookings (user_id,booking_type,reference_id,travel_date,passengers,status,total_amount,payment_method,mpesa_phone,booking_ref)
    VALUES (?,?,?,?,?,?,?,?,?,?)
  `).run(userId, 'accommodation', 8, '2026-05-01', 3, 'confirmed', 22500, 'mpesa', '0712345678', 'SAF-DEMO02');

  console.log('✅  Safiri seed complete — login: demo@safiri.co.ke / demo1234');
}

module.exports = db;
