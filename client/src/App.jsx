import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login            from './pages/Login';
import Signup           from './pages/Signup';
import Home             from './pages/Home';
import Destinations     from './pages/Destinations';
import DestinationDetail from './pages/DestinationDetail';
import Transport        from './pages/Transport';
import Accommodations   from './pages/Accommodations';
import Itinerary        from './pages/Itinerary';
import MyBookings       from './pages/MyBookings';

function Spinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-amber-50">
      <div className="w-10 h-10 rounded-full border-4 border-amber-200 border-t-amber-500 animate-spin" />
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user)   return <Navigate to="/login" replace />;
  return children;
}

function AppRoutes() {
  const { loading } = useAuth();
  if (loading) return <Spinner />;

  return (
    <Routes>
      <Route path="/login"           element={<Login />} />
      <Route path="/signup"          element={<Signup />} />
      <Route path="/home"            element={<Home />} />
      <Route path="/destinations"    element={<Destinations />} />
      <Route path="/destinations/:id" element={<DestinationDetail />} />
      <Route path="/transport"       element={<Transport />} />
      <Route path="/accommodations"  element={<Accommodations />} />
      <Route path="/itinerary"       element={<Itinerary />} />
      <Route path="/bookings"        element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
      <Route path="*"                element={<Navigate to="/home" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen max-w-md mx-auto relative bg-[#fafaf7]">
          <AppRoutes />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
