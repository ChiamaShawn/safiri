const TYPE_ICON = {
  hotel:  '🏨',
  hostel: '🛏️',
  airbnb: '🏡',
  lodge:  '🏕️',
  camp:   '⛺',
};
const TYPE_COLOR = {
  hotel:  'bg-blue-100 text-blue-700',
  hostel: 'bg-green-100 text-green-700',
  airbnb: 'bg-red-100 text-red-700',
  lodge:  'bg-amber-100 text-amber-700',
  camp:   'bg-teal-100 text-teal-700',
};

export default function AccommodationCard({ accom: a, onBook }) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-3">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{TYPE_ICON[a.type] || '🏨'}</span>
          <div>
            <p className="font-semibold text-sm text-gray-900">{a.name}</p>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${TYPE_COLOR[a.type] || 'bg-gray-100 text-gray-600'}`}>
              {a.type.toUpperCase()}
            </span>
          </div>
        </div>
        <div className="text-right">
          <p className="font-bold text-amber-600 text-sm">KES {a.price_per_night.toLocaleString()}</p>
          <p className="text-[10px] text-gray-400">per night</p>
        </div>
      </div>

      <p className="text-xs text-gray-500 mb-2 line-clamp-2">{a.description}</p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-xs">
            <span className="text-amber-400">★</span>
            <span className="font-semibold text-gray-700">{a.rating}</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {(a.amenities || '').split(',').slice(0, 3).map(am => (
              <span key={am} className="text-[10px] bg-gray-50 text-gray-500 px-1.5 py-0.5 rounded-full border border-gray-100">
                {am.trim()}
              </span>
            ))}
          </div>
        </div>
        <button
          onClick={() => onBook && onBook(a)}
          className="text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-xl transition-colors"
        >
          Book
        </button>
      </div>

      <p className="text-[10px] text-gray-400 mt-1.5">Up to {a.max_guests} guests</p>
    </div>
  );
}
