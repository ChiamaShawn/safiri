import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api }    from '../services/api';
import Navbar     from '../components/Navbar';

const INTERESTS = [
  { key: 'safari',    label: 'Wildlife & Safari',     emoji: '🦁', desc: 'Game drives, Big Five, Maasai Mara' },
  { key: 'beach',     label: 'Beach & Water',          emoji: '🏖️', desc: 'Diani, Watamu, snorkelling, surfing' },
  { key: 'culture',   label: 'Culture & Heritage',     emoji: '🏛️', desc: 'Lamu, Swahili history, local life' },
  { key: 'adventure', label: 'Adventure & Trekking',   emoji: '🏔️', desc: 'Mt Kenya, Hell\'s Gate, rock climbing' },
  { key: 'lakeside',  label: 'Lakes & Rift Valley',    emoji: '🌊', desc: 'Naivasha, Nakuru, Kisumu, hippos' },
];

const CITIES = ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret'];

const CAT_EMOJI = { Safari: '🦁', Beach: '🏖️', Culture: '🏛️', Adventure: '🏔️', Lakeside: '🌊' };

function fmt(n) { return `KES ${Number(n).toLocaleString()}`; }

export default function Itinerary() {
  const navigate     = useNavigate();
  const [step, setStep]   = useState(1);   // 1 | 2 | 3
  const [budget,  setBudget]  = useState(30000);
  const [days,    setDays]    = useState(3);
  const [from,    setFrom]    = useState('Nairobi');
  const [interests, setInterests] = useState([]);
  const [plan,    setPlan]    = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  function toggleInterest(key) {
    setInterests(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  }

  async function generate() {
    if (interests.length === 0) { setError('Select at least one interest'); return; }
    setError('');
    setLoading(true);
    try {
      const result = await api.itinerary.generate({
        budget,
        days,
        interests,
        starting_from: from,
      });
      setPlan(result);
      setStep(3);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="cat-adventure px-5 pt-12 pb-6">
        <div className="flex items-center gap-3 mb-2">
          {step > 1 && step < 3 && (
            <button onClick={() => setStep(s => s - 1)} className="text-white/70 text-lg">←</button>
          )}
          {step === 3 && (
            <button onClick={() => { setStep(1); setPlan(null); }} className="text-white/70 text-lg">←</button>
          )}
          <h1 className="text-white text-xl font-extrabold">✨ AI Itinerary</h1>
        </div>
        <p className="text-green-100 text-sm">Tell us your budget and interests — we'll plan the perfect Kenya trip.</p>

        {/* Progress */}
        <div className="flex gap-1.5 mt-4">
          {[1, 2, 3].map(n => (
            <div key={n} className={`h-1 flex-1 rounded-full transition-colors ${n <= step ? 'bg-white' : 'bg-white/30'}`} />
          ))}
        </div>
      </div>

      <div className="px-5 pt-5">

        {/* ── Step 1: Budget & details ──────────────────────────── */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <div className="flex justify-between items-baseline mb-1">
                <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Total Budget</span>
                <span className="text-lg font-extrabold text-amber-600">{fmt(budget)}</span>
              </div>
              <input
                type="range"
                min="5000" max="200000" step="1000"
                value={budget}
                onChange={e => setBudget(+e.target.value)}
                className="w-full accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                <span>KES 5,000</span><span>KES 200,000</span>
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide block mb-2">Trip Duration</span>
              <div className="flex items-center gap-4">
                <button onClick={() => setDays(d => Math.max(1, d - 1))}
                  className="w-10 h-10 rounded-full bg-gray-100 text-gray-700 font-bold text-xl flex items-center justify-center">−</button>
                <div className="text-center">
                  <p className="text-3xl font-extrabold text-gray-900">{days}</p>
                  <p className="text-xs text-gray-400">{days === 1 ? 'day' : 'days'}</p>
                </div>
                <button onClick={() => setDays(d => Math.min(14, d + 1))}
                  className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 font-bold text-xl flex items-center justify-center">+</button>
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide block mb-2">Travelling from</span>
              <div className="flex flex-wrap gap-2">
                {CITIES.map(city => (
                  <button
                    key={city}
                    onClick={() => setFrom(city)}
                    className={`px-4 py-2 rounded-2xl text-sm font-semibold transition-colors ${
                      from === city ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-amber-50 rounded-2xl p-3 border border-amber-100">
              <p className="text-xs text-amber-700">
                <strong>Budget breakdown:</strong> ~{fmt(budget * 0.18)} transport · ~{fmt(budget * 0.37)} accommodation · ~{fmt(budget * 0.45)} activities & food
              </p>
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full bg-amber-500 text-white font-bold py-3.5 rounded-2xl"
            >
              Next: Choose Interests →
            </button>
          </div>
        )}

        {/* ── Step 2: Interests ─────────────────────────────────── */}
        {step === 2 && (
          <div className="space-y-3">
            <p className="text-sm text-gray-500 mb-4">Pick your travel interests (select all that apply)</p>

            {INTERESTS.map(({ key, label, emoji, desc }) => (
              <button
                key={key}
                onClick={() => toggleInterest(key)}
                className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-colors ${
                  interests.includes(key)
                    ? 'border-amber-500 bg-amber-50'
                    : 'border-gray-100 bg-white'
                }`}
              >
                <span className="text-3xl flex-shrink-0">{emoji}</span>
                <div className="flex-1">
                  <p className="font-semibold text-sm text-gray-900">{label}</p>
                  <p className="text-xs text-gray-400">{desc}</p>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                  interests.includes(key) ? 'border-amber-500 bg-amber-500' : 'border-gray-300'
                }`}>
                  {interests.includes(key) && <span className="text-white text-xs font-bold">✓</span>}
                </div>
              </button>
            ))}

            {error && <p className="text-red-500 text-sm text-center">{error}</p>}

            <button
              onClick={generate}
              disabled={loading || interests.length === 0}
              className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-3.5 rounded-2xl disabled:opacity-50 mt-4"
            >
              {loading ? 'Generating your trip…' : '✨ Generate My Itinerary'}
            </button>
          </div>
        )}

        {/* ── Step 3: Generated itinerary ───────────────────────── */}
        {step === 3 && plan && (
          <div>
            {/* Trip header */}
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm mb-4">
              <h2 className="font-extrabold text-gray-900 text-lg">{plan.title}</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {CAT_EMOJI[plan.destination?.category]} {plan.destination?.name}, {plan.destination?.county}
              </p>

              {/* Budget summary */}
              <div className="grid grid-cols-3 gap-2 mt-3">
                {[
                  { label: 'Transport',      value: fmt(plan.breakdown.transport) },
                  { label: 'Accommodation',  value: fmt(plan.breakdown.accommodation) },
                  { label: 'Activities',     value: fmt(plan.breakdown.activities) },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-gray-50 rounded-xl p-2 text-center">
                    <p className="text-[10px] text-gray-400">{label}</p>
                    <p className="text-xs font-bold text-gray-700">{value}</p>
                  </div>
                ))}
              </div>

              <div className={`mt-3 text-xs rounded-xl px-3 py-2 ${
                plan.estimatedTotal > plan.totalBudget
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-green-50 text-green-700'
              }`}>
                {plan.budgetNote}
              </div>
            </div>

            {/* Transport & Accommodation picks */}
            {(plan.transport || plan.accommodation) && (
              <div className="grid grid-cols-2 gap-2 mb-4">
                {plan.transport && (
                  <div className="bg-blue-50 rounded-2xl p-3 border border-blue-100">
                    <p className="text-[10px] font-semibold text-blue-600 mb-1">SUGGESTED TRANSPORT</p>
                    <p className="text-xs font-bold text-gray-900">{plan.transport.provider}</p>
                    <p className="text-[10px] text-gray-500">{plan.transport.type} · {plan.transport.departure_time}</p>
                    <p className="text-xs font-bold text-blue-600 mt-1">{fmt(plan.transport.price_kes)}</p>
                  </div>
                )}
                {plan.accommodation && (
                  <div className="bg-amber-50 rounded-2xl p-3 border border-amber-100">
                    <p className="text-[10px] font-semibold text-amber-600 mb-1">SUGGESTED STAY</p>
                    <p className="text-xs font-bold text-gray-900">{plan.accommodation.name}</p>
                    <p className="text-[10px] text-gray-500">{plan.accommodation.type}</p>
                    <p className="text-xs font-bold text-amber-600 mt-1">{fmt(plan.accommodation.price_per_night)}/night</p>
                  </div>
                )}
              </div>
            )}

            {/* Day cards */}
            <h3 className="font-bold text-gray-900 mb-3">Day-by-Day Plan</h3>
            <div className="space-y-3 mb-5">
              {plan.days.map(day => (
                <div key={day.day} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                  <div className="bg-gray-50 px-4 py-2 flex justify-between items-center border-b border-gray-100">
                    <span className="text-xs font-bold text-gray-600">DAY {day.day}</span>
                    <span className="text-xs font-semibold text-amber-600">{fmt(day.estimated_cost)}</span>
                  </div>
                  <div className="px-4 py-3">
                    <p className="text-sm font-bold text-gray-900 mb-2">{day.title}</p>
                    <ul className="space-y-1.5">
                      {day.activities.map((act, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
                          <span className="text-amber-400 font-bold mt-0.5 flex-shrink-0">·</span>
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>

            {/* Tips */}
            {plan.tips?.length > 0 && (
              <div className="bg-teal-50 rounded-2xl p-4 border border-teal-100 mb-5">
                <h4 className="text-sm font-bold text-teal-700 mb-2">💡 Travel Tips</h4>
                <ul className="space-y-2">
                  {plan.tips.map((tip, i) => (
                    <li key={i} className="text-xs text-teal-600 flex items-start gap-2">
                      <span className="flex-shrink-0 mt-0.5">→</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* CTAs */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <button
                onClick={() => navigate(`/destinations/${plan.destination?.id}`)}
                className="py-3 border-2 border-amber-500 text-amber-600 font-bold text-sm rounded-2xl"
              >
                View Destination
              </button>
              <button
                onClick={() => navigate('/transport')}
                className="py-3 bg-amber-500 text-white font-bold text-sm rounded-2xl"
              >
                Book Transport
              </button>
            </div>
            <button
              onClick={() => { setStep(1); setPlan(null); setInterests([]); }}
              className="w-full py-2.5 text-sm text-gray-400 font-medium"
            >
              ↺ Plan a different trip
            </button>
          </div>
        )}
      </div>

      <Navbar />
    </div>
  );
}
