import { useNavigate } from 'react-router-dom';

const CAT_CLASS = {
  Safari:    'cat-safari',
  Beach:     'cat-beach',
  Culture:   'cat-culture',
  Adventure: 'cat-adventure',
  Lakeside:  'cat-lakeside',
};

const CAT_EMOJI = {
  Safari:    '🦁',
  Beach:     '🏖️',
  Culture:   '🏛️',
  Adventure: '🏔️',
  Lakeside:  '🌊',
};

export default function DestinationCard({ dest, compact = false }) {
  const navigate = useNavigate();

  if (compact) {
    return (
      <button
        onClick={() => navigate(`/destinations/${dest.id}`)}
        className="flex-shrink-0 w-40 bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 text-left"
      >
        <div className={`h-24 ${CAT_CLASS[dest.category]} flex items-center justify-center text-3xl`}>
          {CAT_EMOJI[dest.category]}
        </div>
        <div className="p-2.5">
          <p className="font-semibold text-xs text-gray-900 truncate">{dest.name}</p>
          <p className="text-[10px] text-gray-400">{dest.county}</p>
          <p className="text-[10px] font-semibold text-amber-600 mt-1">
            KES {dest.avg_cost_per_day.toLocaleString()}/day
          </p>
        </div>
      </button>
    );
  }

  return (
    <button
      onClick={() => navigate(`/destinations/${dest.id}`)}
      className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 text-left w-full"
    >
      <div className={`h-36 ${CAT_CLASS[dest.category]} relative flex items-center justify-center text-5xl`}>
        {CAT_EMOJI[dest.category]}
        {dest.is_hidden_gem ? (
          <span className="absolute top-2 right-2 bg-white/20 backdrop-blur text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
            💎 Hidden Gem
          </span>
        ) : null}
        <span className="absolute bottom-2 left-2 bg-black/30 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
          {dest.category}
        </span>
      </div>
      <div className="p-3">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-bold text-sm text-gray-900">{dest.name}</h3>
            <p className="text-xs text-gray-400">{dest.county} County</p>
          </div>
          <div className="flex items-center gap-0.5 text-xs">
            <span className="text-amber-400">★</span>
            <span className="font-semibold text-gray-700">{dest.rating}</span>
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-1.5 line-clamp-2">{dest.description}</p>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-xs font-bold text-amber-600">
            From KES {dest.avg_cost_per_day.toLocaleString()}<span className="font-normal text-gray-400">/day</span>
          </span>
          <span className="text-xs text-amber-500 font-semibold">Explore →</span>
        </div>
      </div>
    </button>
  );
}
