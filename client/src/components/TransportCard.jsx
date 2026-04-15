const TYPE_ICON  = { bus: '🚌', flight: '✈️', train: '🚂', ride: '🚗' };
const TYPE_COLOR = {
  bus:    'bg-green-100 text-green-700',
  flight: 'bg-blue-100 text-blue-700',
  train:  'bg-purple-100 text-purple-700',
  ride:   'bg-orange-100 text-orange-700',
};

export default function TransportCard({ transport: t, onBook }) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-3">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">{TYPE_ICON[t.type]}</span>
          <div>
            <p className="font-semibold text-sm text-gray-900">{t.provider}</p>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${TYPE_COLOR[t.type]}`}>
              {t.type.toUpperCase()}
            </span>
          </div>
        </div>
        <div className="text-right">
          <p className="font-bold text-amber-600 text-sm">KES {t.price_kes.toLocaleString()}</p>
          <p className="text-[10px] text-gray-400">per person</p>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
        <span className="font-semibold">{t.origin}</span>
        <span className="flex-1 border-t border-dashed border-gray-300" />
        <span className="text-gray-400 text-[10px]">{t.departure_time} → {t.arrival_time}</span>
        <span className="flex-1 border-t border-dashed border-gray-300" />
        <span className="font-semibold">{t.destination}</span>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex flex-wrap gap-1">
          {(t.amenities || '').split(',').slice(0, 3).map(a => (
            <span key={a} className="text-[10px] bg-gray-50 text-gray-500 px-1.5 py-0.5 rounded-full border border-gray-100">
              {a.trim()}
            </span>
          ))}
        </div>
        <button
          onClick={() => onBook && onBook(t)}
          className="text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-xl transition-colors"
        >
          Book
        </button>
      </div>

      <p className="text-[10px] text-gray-400 mt-1.5">
        {t.available_seats} seats available · {t.days_of_week}
      </p>
    </div>
  );
}
