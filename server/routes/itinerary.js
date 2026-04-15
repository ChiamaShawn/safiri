const router = require('express').Router();
const db     = require('../db');

const CATEGORY_TIPS = {
  Safari:    ['Book game drives in advance — dawn slots fill fast', 'Wear neutral-coloured clothing (olive, khaki, beige)', 'Park entry fees are separate from accommodation'],
  Beach:     ['Visit at low tide for the best snorkelling visibility', 'Apply reef-safe sunscreen — protecting the coral matters', 'Bargain at curio stalls but keep it respectful'],
  Culture:   ['Learn a few Swahili phrases — locals genuinely appreciate it', 'Dress modestly in coastal and heritage areas', 'Carry small notes for tipping guides'],
  Adventure: ['Hire a certified local guide for all mountain trails', 'Start treks before 06:00 to beat afternoon cloud cover', 'Pack waterproofs — weather above 3000m changes fast'],
  Lakeside:  ['Best hippo viewing is at dawn and dusk from a boat', 'Try the fresh tilapia — a true local speciality', 'Book boat rides through your lodge to avoid touts'],
};

function fmt(n) { return `KES ${Number(n).toLocaleString()}`; }

// POST /api/itinerary/generate
router.post('/generate', (req, res) => {
  const { budget, days, interests, starting_from } = req.body;

  if (!budget || !days || !interests?.length || !starting_from)
    return res.status(400).json({ error: 'budget, days, interests and starting_from are required' });

  const totalBudget   = parseInt(budget);
  const totalDays     = parseInt(days);
  const normalised    = interests.map(i => i.toLowerCase());

  const transportBudget    = Math.round(totalBudget * 0.18);
  const accommodationTotal = Math.round(totalBudget * 0.37);
  const activitiesTotal    = Math.round(totalBudget * 0.45);
  const dailyAccom         = Math.round(accommodationTotal / totalDays);
  const dailyActivities    = Math.round(activitiesTotal    / totalDays);

  // Score destinations
  const allDests = db.prepare('SELECT * FROM destinations').all();
  const scored   = allDests.map(d => {
    let score = 0;
    if (normalised.includes(d.category.toLowerCase())) score += 50;
    if (d.avg_cost_per_day * totalDays <= totalBudget)  score += 30;
    if (d.is_hidden_gem)                                score += 10;
    score += (d.rating - 3) * 5;
    return { ...d, score };
  }).sort((a, b) => b.score - a.score);

  const primary = scored[0];
  if (!primary) return res.status(400).json({ error: 'No destinations match your criteria' });

  // Pick transport (cheapest option into this destination)
  const transport = db.prepare(`
    SELECT * FROM transport_options
    WHERE origin LIKE ? AND destination LIKE ?
    ORDER BY price_kes ASC LIMIT 1
  `).get(`%${starting_from}%`, `%${primary.name}%`);

  // Pick accommodation within daily budget (flexible ×2)
  const accom = db.prepare(`
    SELECT * FROM accommodations
    WHERE destination_id = ? AND price_per_night <= ?
    ORDER BY rating DESC LIMIT 1
  `).get(primary.id, dailyAccom * 2) || db.prepare(`
    SELECT * FROM accommodations WHERE destination_id = ?
    ORDER BY price_per_night ASC LIMIT 1
  `).get(primary.id);

  const highlights = (primary.highlights || '').split(',').map(s => s.trim()).filter(Boolean);
  const tags       = (primary.tags       || '').split(',').map(s => s.trim()).filter(Boolean);

  // Build day-by-day plan
  const dayPlans = [];

  dayPlans.push({
    day: 1,
    title: `Travel Day — ${starting_from} → ${primary.name}`,
    location: primary.name,
    activities: [
      transport
        ? `Depart ${starting_from} via ${transport.provider} (${transport.type}) at ${transport.departure_time} — ${fmt(transport.price_kes)}`
        : `Arrange transport from ${starting_from} to ${primary.name}`,
      accom
        ? `Check in to ${accom.name} (${accom.type}) — ${fmt(accom.price_per_night)}/night`
        : `Check in to your accommodation`,
      `Evening stroll and welcome dinner at a local restaurant`,
    ],
    estimated_cost: (transport?.price_kes || 0) + (accom?.price_per_night || dailyAccom) + 1500,
  });

  for (let d = 2; d < totalDays; d++) {
    const idx        = d - 2;
    const highlight1 = highlights[idx]       || tags[idx]       || `Explore ${primary.name}`;
    const highlight2 = highlights[idx + 1]   || tags[idx + 1]   || `Local culture and cuisine`;
    dayPlans.push({
      day: d,
      title: `${primary.name} — Day ${d - 1}`,
      location: primary.name,
      activities: [
        `Morning: ${highlight1}`,
        `Afternoon: ${highlight2}`,
        d % 2 === 0 ? `Evening: Sundowner at a scenic viewpoint` : `Evening: Dinner and rest at accommodation`,
      ],
      estimated_cost: (accom?.price_per_night || dailyAccom) + dailyActivities,
    });
  }

  if (totalDays > 1) {
    dayPlans.push({
      day: totalDays,
      title: `Farewell Day — Return to ${starting_from}`,
      location: primary.name,
      activities: [
        `Morning: Final breakfast and late check-out`,
        `Pick up souvenirs and settle any outstanding payments`,
        transport
          ? `Return journey to ${starting_from} via ${transport.provider} — ${fmt(transport.price_kes)}`
          : `Return journey to ${starting_from}`,
      ],
      estimated_cost: (transport?.price_kes || 0) + 1000,
    });
  }

  const estimatedTotal = dayPlans.reduce((s, d) => s + d.estimated_cost, 0);

  res.json({
    title:          `${totalDays}-Day ${primary.category} Trip — ${primary.name}`,
    destination:    primary,
    transport,
    accommodation:  accom,
    totalBudget,
    estimatedTotal,
    breakdown: {
      transport:     transportBudget,
      accommodation: accommodationTotal,
      activities:    activitiesTotal,
    },
    days:  dayPlans,
    tips:  CATEGORY_TIPS[primary.category] || CATEGORY_TIPS.Safari,
    budgetNote: estimatedTotal > totalBudget
      ? `Tip: Consider travelling mid-week or booking 4+ weeks ahead to stay within budget.`
      : `Great news — this itinerary fits comfortably within your ${fmt(totalBudget)} budget!`,
  });
});

module.exports = router;
