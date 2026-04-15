import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api }              from '../services/api';
import Navbar               from '../components/Navbar';
import AccommodationCard    from '../components/AccommodationCard';
import BookingModal         from '../components/BookingModal';

const TYPES = [
  { key: '',       label: 'All'    },
  { key: 'hotel',  label: '🏨 Hotel'  },
  { key: 'hostel', label: '🛏️ Hostel' },
  { key: 'lodge',  label: '🏕️ Lodge'  },
  { key: 'camp',   label: '⛺ Camp'   },
];
const PRICE_OPTS = [
  { label: 'Any',     max: '' },
  { label: '< 2k',    max: '2000' },
  { label: '< 5k',    max: '5000' },
  { label: '< 10k',   max: '10000' },
  { label: '< 20k',   max: '20000' },
];

export default function Accommodations() {
  const navigate            = useNavigate();
  const [results, setResults]   = useState([]);
  const [destinations, setDests] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [type,     setType]     = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [destId,   setDestId]   = useState('');
  const [bookingItem, setBookingItem] = useState(null);

  useEffect(() => {
    api.destinations.list().then(setDests);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (type)     params.type        = type;
    if (maxPrice) params.max_price   = maxPrice;
    if (destId)   params.destination_id = destId;
    api.accommodations.list(params).then(setResults).finally(() => setLoading(false));
  }, [type, maxPrice, destId]);

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="bg-white px-5 pt-12 pb-5 shadow-sm sticky top-0 z-30">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => navigate(-1)} className="text-gray-400 text-lg">←</button>
          <h1 className="text-lg font-bold text-gray-900">Find a Stay</h1>
        </div>

        {/* Destination filter */}
        <select
          value={destId}
          onChange={e => setDestId(e.target.value)}
          className="w-full border border-gray-200 rounded-2xl px-3 py-2.5 text-sm text-gray-700 outline-none mb-3 bg-white"
        >
          <option value="">All destinations</option>
          {destinations.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>

        {/* Type filter */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar mb-2">
          {TYPES.map(t => (
            <button
              key={t.key}
              onClick={() => setType(t.key)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold ${
                type === t.key ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-500'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Price filter */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {PRICE_OPTS.map(p => (
            <button
              key={p.label}
              onClick={() => setMaxPrice(p.max)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold ${
                maxPrice === p.max ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-500'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 mt-4">
        {loading ? (
          <div className="space-y-3">
            {[1,2,3,4].map(i => <div key={i} className="h-28 bg-gray-100 rounded-2xl animate-pulse" />)}
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">🏨</p>
            <p className="font-semibold text-gray-600">No properties found</p>
            <p className="text-sm text-gray-400 mt-1">Adjust your filters</p>
          </div>
        ) : (
          <>
            <p className="text-xs text-gray-400 mb-3">{results.length} properties</p>
            {results.map(a => (
              <AccommodationCard key={a.id} accom={a} onBook={item => setBookingItem(item)} />
            ))}
          </>
        )}
      </div>

      <BookingModal
        isOpen={!!bookingItem}
        onClose={() => setBookingItem(null)}
        type="accommodation"
        item={bookingItem}
      />
      <Navbar />
    </div>
  );
}
