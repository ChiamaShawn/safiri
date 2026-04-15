import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api }               from '../services/api';
import Navbar                from '../components/Navbar';
import TransportCard         from '../components/TransportCard';
import AccommodationCard     from '../components/AccommodationCard';
import BookingModal          from '../components/BookingModal';

const CAT_CLASS = {
  Safari: 'cat-safari', Beach: 'cat-beach', Culture: 'cat-culture',
  Adventure: 'cat-adventure', Lakeside: 'cat-lakeside',
};
const CAT_EMOJI = {
  Safari: '🦁', Beach: '🏖️', Culture: '🏛️', Adventure: '🏔️', Lakeside: '🌊',
};

export default function DestinationDetail() {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const [dest,    setDest]    = useState(null);
  const [transport, setTransport] = useState([]);
  const [accoms,  setAccoms]  = useState([]);
  const [activeTab, setTab]   = useState('overview');
  const [bookingItem, setBookingItem] = useState(null);
  const [bookingType, setBookingType] = useState(null);

  useEffect(() => {
    api.destinations.get(id).then(({ destination, transport, accommodations }) => {
      setDest(destination);
      setTransport(transport);
      setAccoms(accommodations);
    });
  }, [id]);

  if (!dest) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-4 border-amber-200 border-t-amber-500 animate-spin" />
      </div>
    );
  }

  const highlights = (dest.highlights || '').split(',').filter(Boolean);
  const tags       = (dest.tags       || '').split(',').filter(Boolean);

  function openBooking(item, type) {
    setBookingItem(item);
    setBookingType(type);
  }

  return (
    <div className="pb-24">
      {/* Hero */}
      <div className={`${CAT_CLASS[dest.category]} relative`} style={{ height: '220px' }}>
        <button
          onClick={() => navigate(-1)}
          className="absolute top-12 left-4 w-9 h-9 rounded-full bg-black/20 text-white flex items-center justify-center text-lg z-10"
        >
          ←
        </button>
        <div className="absolute inset-0 flex items-center justify-center text-7xl">
          {CAT_EMOJI[dest.category]}
        </div>
        {dest.is_hidden_gem ? (
          <div className="absolute top-12 right-4 bg-white/25 text-white text-xs font-bold px-2.5 py-1 rounded-full">
            💎 Hidden Gem
          </div>
        ) : null}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-[#fafaf7]" />
      </div>

      {/* Content */}
      <div className="px-5 -mt-2">
        {/* Name + rating */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">{dest.name}</h1>
            <p className="text-sm text-gray-400">{dest.county} County · {dest.region}</p>
          </div>
          <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-xl">
            <span className="text-amber-400 text-sm">★</span>
            <span className="text-sm font-bold text-amber-600">{dest.rating}</span>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-2 my-4">
          {[
            { label: 'From/day',  value: `KES ${dest.avg_cost_per_day.toLocaleString()}` },
            { label: 'Category',  value: dest.category },
            { label: 'Transport', value: `${transport.length} options` },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white rounded-2xl p-3 text-center border border-gray-100">
              <p className="text-xs text-gray-400">{label}</p>
              <p className="text-xs font-bold text-gray-800 mt-0.5">{value}</p>
            </div>
          ))}
        </div>

        {/* Description */}
        <p className="text-sm text-gray-600 leading-relaxed mb-4">{dest.description}</p>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-5">
            {tags.map(t => (
              <span key={t} className="bg-amber-50 text-amber-700 text-xs px-2.5 py-1 rounded-full border border-amber-100">
                {t.trim()}
              </span>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-100 mb-4">
          {[
            { key: 'overview',      label: 'Highlights' },
            { key: 'transport',     label: `Transport (${transport.length})` },
            { key: 'accommodation', label: `Stays (${accoms.length})` },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setTab(tab.key)}
              className={`pb-2 text-xs font-semibold border-b-2 transition-colors mr-1 ${
                activeTab === tab.key
                  ? 'border-amber-500 text-amber-600'
                  : 'border-transparent text-gray-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab: highlights */}
        {activeTab === 'overview' && (
          <div className="space-y-2 mb-6">
            {highlights.map((h, i) => (
              <div key={i} className="flex items-start gap-3 bg-white rounded-xl p-3 border border-gray-100">
                <span className="text-amber-500 font-bold text-sm mt-0.5">✓</span>
                <p className="text-sm text-gray-700">{h.trim()}</p>
              </div>
            ))}
          </div>
        )}

        {/* Tab: transport */}
        {activeTab === 'transport' && (
          transport.length === 0 ? (
            <p className="text-sm text-gray-400 py-6 text-center">No transport routes found from Nairobi</p>
          ) : (
            transport.map(t => (
              <TransportCard key={t.id} transport={t} onBook={item => openBooking(item, 'transport')} />
            ))
          )
        )}

        {/* Tab: accommodation */}
        {activeTab === 'accommodation' && (
          accoms.length === 0 ? (
            <p className="text-sm text-gray-400 py-6 text-center">No accommodation listed yet</p>
          ) : (
            accoms.map(a => (
              <AccommodationCard key={a.id} accom={a} onBook={item => openBooking(item, 'accommodation')} />
            ))
          )
        )}
      </div>

      {/* Itinerary CTA */}
      <div className="px-5 mt-4">
        <button
          onClick={() => navigate('/itinerary')}
          className="w-full cat-adventure text-white font-bold py-3.5 rounded-2xl text-sm"
        >
          ✨ Generate AI Itinerary for {dest.name}
        </button>
      </div>

      <BookingModal
        isOpen={!!bookingItem}
        onClose={() => { setBookingItem(null); setBookingType(null); }}
        type={bookingType}
        item={bookingItem}
      />
      <Navbar />
    </div>
  );
}
