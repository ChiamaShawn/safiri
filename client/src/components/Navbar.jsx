import { NavLink } from 'react-router-dom';

const tabs = [
  { to: '/home',           icon: '🏠', label: 'Discover'  },
  { to: '/transport',      icon: '🚌', label: 'Transport' },
  { to: '/accommodations', icon: '🏨', label: 'Stays'     },
  { to: '/itinerary',      icon: '🗺️', label: 'Itinerary' },
  { to: '/bookings',       icon: '🎫', label: 'My Trips'  },
];

export default function Navbar() {
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-100 z-40">
      <div className="flex">
        {tabs.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center justify-center py-2 gap-0.5 text-[10px] font-medium transition-colors ${
                isActive ? 'text-amber-500' : 'text-gray-400'
              }`
            }
          >
            <span className="text-lg leading-none">{icon}</span>
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
