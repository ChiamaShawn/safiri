import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api }    from '../services/api';

export default function Signup() {
  const { login }  = useAuth();
  const navigate   = useNavigate();
  const [form, setForm]     = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setError('');
    setLoading(true);
    try {
      const { token, user } = await api.auth.signup(form.name, form.email, form.password, form.phone);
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
      <div className="cat-beach flex-shrink-0 h-44 flex flex-col items-center justify-center">
        <p className="text-5xl mb-2">🌍</p>
        <h1 className="text-white text-2xl font-extrabold">Join Safiri</h1>
        <p className="text-blue-100 text-sm">Start your journey today</p>
      </div>

      <div className="flex-1 bg-[#fafaf7] rounded-t-3xl -mt-4 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-1">Create account</h2>
        <p className="text-sm text-gray-400 mb-6">Plan, book, and explore Kenya</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { key: 'name',     label: 'Full Name',    type: 'text',     placeholder: 'Amara Wanjiku' },
            { key: 'email',    label: 'Email',         type: 'email',    placeholder: 'you@example.com' },
            { key: 'phone',    label: 'Phone (M-Pesa)',type: 'tel',      placeholder: '0712 345 678' },
            { key: 'password', label: 'Password',      type: 'password', placeholder: 'min. 6 characters' },
          ].map(({ key, label, type, placeholder }) => (
            <label key={key} className="block">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</span>
              <input
                type={type}
                value={form[key]}
                onChange={set(key)}
                placeholder={placeholder}
                required={key !== 'phone'}
                className="mt-1 w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-amber-400 bg-white"
              />
            </label>
          ))}

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-3.5 rounded-2xl transition-colors disabled:opacity-60"
          >
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-amber-600 font-semibold">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
