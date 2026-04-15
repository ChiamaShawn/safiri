import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api }         from '../services/api';
import Navbar          from '../components/Navbar';
import DestinationCard from '../components/DestinationCard';

const CATEGORIES = ['All', 'Safari', 'Beach', 'Culture', 'Adventure', 'Lakeside'];
const BUDGET_OPTS = [
  { label: 'Any',      max: '' },
  { label: '< 3k',     max: '3000' },
  { label: '< 5k',     max: '5000' },
  { label: '< 8k',     max: '8000' },
  { label: '< 10k',    max: '10000' },
];

export default function Destinations() {
  const navigate           = useNavigate();
  const [searchParams]     = useSearchParams();
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,    setSearch]    = useState(searchParams.get('search') || '');
  const [category,  setCategory]  = useState(searchParams.get('category') || 'All');
  const [maxCost,   setMaxCost]   = useState(searchParams.get('max_cost') || '');

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (category !== 'All') params.category = category;
    if (maxCost)            params.max_cost  = maxCost;
    if (search)             params.search    = search;
    api.destinations.list(params).then(setDestinations).finally(() => setLoading(false));
  }, [category, maxCost, search]);

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="bg-white px-5 pt-12 pb-4 shadow-sm sticky top-0 z-30">
        <div className="flex items-center gap-3 mb-3">
          <button onClick={() => navigate(-1)} className="text-gray-400 text-lg">←</button>
          <h1 className="text-lg font-bold text-gray-900 flex-1">Explore Kenya</h1>
        </div>
        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-2xl px-3 py-2">
          <span className="text-gray-400 text-sm">🔍</span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search destinations…"
            className="flex-1 text-sm text-gray-700 outline-none bg-transparent placeholder-gray-300"
          />
          {search && <button onClick={() => setSearch('')} className="text-gray-300 text-sm">✕</button>}
        </div>
      </div>

      <div className="px-5 pt-4">
        {/* Category filter */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 mb-3">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                category === cat ? 'bg-amber-500 text-white' : 'bg-white text-gray-500 border border-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Budget filter */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-4">
          {BUDGET_OPTS.map(opt => (
            <button
              key={opt.label}
              onClick={() => setMaxCost(opt.max)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                maxCost === opt.max ? 'bg-gray-800 text-white' : 'bg-white text-gray-500 border border-gray-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-2 gap-3">
            {[1,2,3,4,5,6].map(i => <div key={i} className="h-52 bg-gray-100 rounded-2xl animate-pulse" />)}
          </div>
        ) : destinations.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">🔭</p>
            <p className="font-semibold text-gray-600">No destinations found</p>
            <p className="text-sm text-gray-400 mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          <>
            <p className="text-xs text-gray-400 mb-3">{destinations.length} destinations</p>
            <div className="grid grid-cols-2 gap-3">
              {destinations.map(d => <DestinationCard key={d.id} dest={d} />)}
            </div>
          </>
        )}
      </div>

      <Navbar />
    </div>
  );
}
