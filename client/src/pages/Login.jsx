import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api }    from '../services/api';

export default function Login() {
  const { login }    = useAuth();
  const navigate     = useNavigate();
  const [email, setEmail]       = useState('demo@safiri.co.ke');
  const [password, setPassword] = useState('demo1234');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { token, user } = await api.auth.login(email, password);
      login(token, user);
      navigate('/home');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <div className="cat-safari flex-shrink-0 h-52 flex flex-col items-center justify-center">
        <p className="text-5xl mb-2">🌍</p>
        <h1 className="text-white text-2xl font-extrabold tracking-tight">Safiri</h1>
        <p className="text-amber-100 text-sm">Kenya's Travel, Made Easy</p>
      </div>

      {/* Form card */}
      <div className="flex-1 bg-[#fafaf7] rounded-t-3xl -mt-4 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-1">Welcome back</h2>
        <p className="text-sm text-gray-400 mb-6">Sign in to manage your trips</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Email</span>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="mt-1 w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-amber-400 bg-white"
              required
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Password</span>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="mt-1 w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-amber-400 bg-white"
              required
            />
          </label>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-3.5 rounded-2xl transition-colors disabled:opacity-60"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-6">
          No account?{' '}
          <Link to="/signup" className="text-amber-600 font-semibold">Create one</Link>
        </p>

        <button
          onClick={() => navigate('/home')}
          className="w-full mt-3 py-3 text-sm text-gray-400 font-medium"
        >
          Continue browsing without account →
        </button>

        <div className="mt-6 p-3 bg-amber-50 rounded-2xl border border-amber-100 text-center">
          <p className="text-xs text-amber-700 font-medium">Demo credentials</p>
          <p className="text-xs text-amber-600">demo@safiri.co.ke · demo1234</p>
        </div>
      </div>
    </div>
  );
}
