import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api }          from '../services/api';
import Navbar           from '../components/Navbar';
import TransportCard    from '../components/TransportCard';
import BookingModal     from '../components/BookingModal';

const ORIGINS = ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru'];
const TYPES   = [
  { key: '',       label: 'All'     },
  { key: 'bus',    label: '🚌 Bus'   },
  { key: 'flight', label: '✈️ Flight' },
  { key: 'train',  label: '🚂 Train'  },
  { key: 'ride',   label: '🚗 Ride'   },
];

export default function Transport() {
  const navigate           = useNavigate();
  const [searchParams]     = useSearchParams();
  const [results, setResults]     = useState([]);
  const [loading, setLoading]     = useState(false);
  const [origin,  setOrigin]      = useState('Nairobi');
  const [dest,    setDest]        = useState('');
  const [type,    setType]        = useState(searchParams.get('type') || '');
  const [searched, setSearched]   = useState(false);
  const [bookingItem, setBookingItem] = useState(null);

  useEffect(() => {
    if (searchParams.get('type')) {
      doSearch(searchParams.get('type'));
    }
  }, []);

  async function doSearch(typeOverride) {
    setLoading(true);
    setSearched(true);
    try {
      const params = {};
      if (origin)              params.origin      = origin;
      if (dest)                params.destination = dest;
      if (typeOverride || type) params.type       = typeOverride || type;
      const data = await api.transport.list(params);
      setResults(data);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="bg-white px-5 pt-12 pb-5 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => navigate(-1)} className="text-gray-400 text-lg">←</button>
          <h1 className="text-lg font-bold text-gray-900">Book Transport</h1>
        </div>

        {/* From / To */}
        <div className="bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden mb-3">
          <div className="flex items-center px-4 py-3 border-b border-gray-100">
            <span className="text-xs text-gray-400 w-12">FROM</span>
            <select
              value={origin}
              onChange={e => setOrigin(e.target.value)}
              className="flex-1 text-sm font-semibold text-gray-800 bg-transparent outline-none"
            >
              {ORIGINS.map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div className="flex items-center px-4 py-3">
            <span className="text-xs text-gray-400 w-12">TO</span>
            <input
              value={dest}
              onChange={e => setDest(e.target.value)}
              placeholder="Any destination"
              className="flex-1 text-sm text-gray-800 bg-transparent outline-none placeholder-gray-300"
            />
          </div>
        </div>

        {/* Type filter */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar mb-3">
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

        <button
          onClick={() => doSearch()}
          className="w-full bg-amber-500 text-white font-bold py-3 rounded-2xl text-sm"
        >
          Search Routes
        </button>
      </div>

      {/* Results */}
      <div className="px-5 mt-4">
        {loading && (
          <div className="space-y-3">
            {[1,2,3].map(i => <div key={i} className="h-28 bg-gray-100 rounded-2xl animate-pulse" />)}
          </div>
        )}
        {!loading && searched && results.length === 0 && (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">🚏</p>
            <p className="font-semibold text-gray-600">No routes found</p>
            <p className="text-sm text-gray-400 mt-1">Try a different origin or destination</p>
          </div>
        )}
        {!loading && !searched && (
          <div className="text-center py-16">
            <p className="text-5xl mb-3">🗺️</p>
            <p className="font-semibold text-gray-600">Search for a route above</p>
            <p className="text-sm text-gray-400 mt-1">Bus, flight, train, and ride options</p>
          </div>
        )}
        {!loading && results.map(t => (
          <TransportCard key={t.id} transport={t} onBook={item => setBookingItem(item)} />
        ))}
      </div>

      <BookingModal
        isOpen={!!bookingItem}
        onClose={() => setBookingItem(null)}
        type="transport"
        item={bookingItem}
      />
      <Navbar />
    </div>
  );
}
