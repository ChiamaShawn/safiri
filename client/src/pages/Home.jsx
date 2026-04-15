import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth }     from '../contexts/AuthContext';
import { api }         from '../services/api';
import Navbar          from '../components/Navbar';
import DestinationCard from '../components/DestinationCard';

const CATEGORIES = ['All', 'Safari', 'Beach', 'Culture', 'Adventure', 'Lakeside'];

const CAT_EMOJI = {
  Safari: '🦁', Beach: '🏖️', Culture: '🏛️', Adventure: '🏔️', Lakeside: '🌊',
};

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Home() {
  const { user }       = useAuth();
  const navigate       = useNavigate();
  const [destinations, setDestinations] = useState([]);
  const [hiddenGems,   setHiddenGems]   = useState([]);
  const [search,       setSearch]       = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.destinations.list(),
      api.destinations.list({ hidden_gem: '1' }),
    ]).then(([all, gems]) => {
      setDestinations(all);
      setHiddenGems(gems);
    }).finally(() => setLoading(false));
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    navigate(`/destinations?search=${encodeURIComponent(search)}`);
  }

  const filtered = destinations
    .filter(d => activeCategory === 'All' || d.category === activeCategory)
    .slice(0, 6);

  return (
    <div className="pb-24">
      {/* ── Hero header ───────────────────────────────────────── */}
      <div className="cat-safari px-5 pt-12 pb-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-amber-100 text-sm">{greeting()}{user ? `, ${user.name.split(' ')[0]}` : ''} 👋</p>
            <h1 className="text-white text-2xl font-extrabold leading-tight mt-0.5">
              Where to next?<br />Kenya is calling.
            </h1>
          </div>
          {user ? (
            <div
              onClick={() => navigate('/bookings')}
              className="w-10 h-10 rounded-full bg-white/25 flex items-center justify-center text-white font-bold text-lg cursor-pointer"
            >
              {user.name[0]}
            </div>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="text-xs font-bold bg-white/20 text-white px-3 py-2 rounded-xl"
            >
              Sign In
            </button>
          )}
        </div>

        {/* Search */}
        <form onSubmit={handleSearch}>
          <div className="bg-white rounded-2xl flex items-center px-4 py-3 gap-2 shadow-lg">
            <span className="text-gray-400">🔍</span>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search destinations, counties…"
              className="flex-1 text-sm text-gray-700 outline-none placeholder-gray-300"
            />
            <button type="submit" className="bg-amber-500 text-white text-xs font-bold px-3 py-1.5 rounded-xl">
              Search
            </button>
          </div>
        </form>
      </div>

      {/* ── Quick-access tiles ────────────────────────────────── */}
      <div className="px-5 mt-5">
        <div className="grid grid-cols-4 gap-2">
          {[
            { icon: '🚌', label: 'Buses',   to: '/transport?type=bus' },
            { icon: '✈️', label: 'Flights',  to: '/transport?type=flight' },
            { icon: '🚂', label: 'Train',    to: '/transport?type=train' },
            { icon: '🏨', label: 'Stays',    to: '/accommodations' },
          ].map(({ icon, label, to }) => (
            <button
              key={label}
              onClick={() => navigate(to)}
              className="bg-white rounded-2xl p-3 flex flex-col items-center gap-1 shadow-sm border border-gray-100"
            >
              <span className="text-2xl">{icon}</span>
              <span className="text-[10px] font-semibold text-gray-600">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Category filter ───────────────────────────────────── */}
      <div className="px-5 mt-6">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                activeCategory === cat
                  ? 'bg-amber-500 text-white'
                  : 'bg-white text-gray-500 border border-gray-200'
              }`}
            >
              {cat !== 'All' ? CAT_EMOJI[cat] + ' ' : ''}{cat}
            </button>
          ))}
        </div>
      </div>

      {/* ── Featured Destinations ─────────────────────────────── */}
      <div className="px-5 mt-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-gray-900">Featured Destinations</h2>
          <button onClick={() => navigate('/destinations')} className="text-xs text-amber-500 font-semibold">
            See all →
          </button>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 gap-3">
            {[1,2,3,4].map(i => (
              <div key={i} className="h-48 bg-gray-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map(d => <DestinationCard key={d.id} dest={d} />)}
          </div>
        )}
      </div>

      {/* ── Hidden Gems ───────────────────────────────────────── */}
      {hiddenGems.length > 0 && (
        <div className="mt-6">
          <div className="px-5 flex items-center justify-between mb-3">
            <div>
              <h2 className="font-bold text-gray-900">💎 Hidden Gems</h2>
              <p className="text-xs text-gray-400">Off the beaten track, worth every shilling</p>
            </div>
          </div>
          <div className="px-5 flex gap-3 overflow-x-auto no-scrollbar pb-2">
            {hiddenGems.map(d => <DestinationCard key={d.id} dest={d} compact />)}
          </div>
        </div>
      )}

      {/* ── Budget Picks ──────────────────────────────────────── */}
      <div className="mt-6">
        <div className="px-5 flex items-center justify-between mb-3">
          <div>
            <h2 className="font-bold text-gray-900">💰 Budget Friendly</h2>
            <p className="text-xs text-gray-400">Under KES 4,000/day</p>
          </div>
          <button
            onClick={() => navigate('/destinations?max_cost=4000')}
            className="text-xs text-amber-500 font-semibold"
          >
            See all →
          </button>
        </div>
        <div className="px-5 flex gap-3 overflow-x-auto no-scrollbar pb-2">
          {destinations.filter(d => d.avg_cost_per_day <= 4000).map(d => (
            <DestinationCard key={d.id} dest={d} compact />
          ))}
        </div>
      </div>

      {/* ── AI Itinerary CTA ──────────────────────────────────── */}
      <div className="px-5 mt-6">
        <div
          onClick={() => navigate('/itinerary')}
          className="cat-adventure rounded-3xl p-5 cursor-pointer"
        >
          <p className="text-white text-lg font-extrabold">✨ Plan with AI</p>
          <p className="text-green-100 text-sm mt-1">Enter your budget and interests — we'll build your perfect Kenya itinerary</p>
          <button className="mt-3 bg-white text-green-700 text-xs font-bold px-4 py-2 rounded-xl">
            Generate Itinerary →
          </button>
        </div>
      </div>

      <Navbar />
    </div>
  );
}
