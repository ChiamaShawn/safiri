import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api }     from '../services/api';
import Navbar      from '../components/Navbar';

const STATUS_STYLE = {
  confirmed: 'bg-green-100 text-green-700',
  pending:   'bg-amber-100 text-amber-700',
  cancelled: 'bg-gray-100 text-gray-500',
};
const TYPE_ICON = { bus: '🚌', flight: '✈️', train: '🚂', ride: '🚗', hotel: '🏨', hostel: '🛏️', lodge: '🏕️', camp: '⛺' };

export default function MyBookings() {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState('all'); // all | transport | accommodation

  useEffect(() => {
    api.bookings.list().then(setBookings).finally(() => setLoading(false));
  }, []);

  async function handleCancel(id) {
    if (!confirm('Cancel this booking?')) return;
    await api.bookings.cancel(id);
    setBookings(bs => bs.map(b => b.id === id ? { ...b, status: 'cancelled' } : b));
  }

  const filtered = bookings.filter(b => filter === 'all' || b.booking_type === filter);

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="bg-white px-5 pt-12 pb-4 shadow-sm">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-lg font-bold text-gray-900">My Trips</h1>
          <button onClick={() => { logout(); navigate('/login'); }}
            className="text-xs text-gray-400 font-medium">
            Sign out
          </button>
        </div>
        <p className="text-sm text-gray-400">{user?.name} · {user?.email}</p>
      </div>

      {/* Filter tabs */}
      <div className="px-5 pt-4 pb-2 flex gap-2">
        {[
          { key: 'all',           label: 'All Bookings' },
          { key: 'transport',     label: '🚌 Transport' },
          { key: 'accommodation', label: '🏨 Stays' },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
              filter === f.key ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-500'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="px-5 mt-2">
        {loading ? (
          <div className="space-y-3 mt-4">
            {[1,2,3].map(i => <div key={i} className="h-32 bg-gray-100 rounded-2xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-5xl mb-3">🎫</p>
            <p className="font-semibold text-gray-600">No bookings yet</p>
            <p className="text-sm text-gray-400 mt-1 mb-6">Start exploring Kenya!</p>
            <button onClick={() => navigate('/home')}
              className="bg-amber-500 text-white font-bold px-6 py-3 rounded-2xl text-sm">
              Discover Destinations
            </button>
          </div>
        ) : (
          <div className="space-y-3 mt-2">
            {filtered.map(b => {
              const item = b.item;
              const isTransport = b.booking_type === 'transport';
              const icon = isTransport ? (TYPE_ICON[item?.type] || '🚌') : (TYPE_ICON[item?.type] || '🏨');

              return (
                <div key={b.id} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{icon}</span>
                      <div>
                        <p className="font-semibold text-sm text-gray-900">
                          {isTransport ? `${item?.origin} → ${item?.destination}` : item?.name}
                        </p>
                        <p className="text-xs text-gray-400">
                          {isTransport ? item?.provider : item?.destination_name}
                        </p>
                      </div>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${STATUS_STYLE[b.status]}`}>
                      {b.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="flex gap-4 text-xs text-gray-500 mb-2">
                    <span>📅 {b.travel_date}</span>
                    <span>👥 {b.passengers} {isTransport ? 'passenger(s)' : 'night(s)'}</span>
                    <span>📱 {b.payment_method}</span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                    <div>
                      <p className="text-[10px] text-gray-400">Booking ref</p>
                      <p className="text-xs font-bold text-amber-600 tracking-wider">{b.booking_ref}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-900">
                        KES {b.total_amount.toLocaleString()}
                      </p>
                      {b.status === 'confirmed' && (
                        <button
                          onClick={() => handleCancel(b.id)}
                          className="text-[10px] text-red-400 font-medium mt-0.5"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Navbar />
    </div>
  );
}
