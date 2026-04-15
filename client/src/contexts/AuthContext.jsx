import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const u = localStorage.getItem('safiri_user');
      if (u) setUser(JSON.parse(u));
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  const login = (token, userData) => {
    setUser(userData);
    localStorage.setItem('safiri_token', token);
    localStorage.setItem('safiri_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('safiri_token');
    localStorage.removeItem('safiri_user');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
