import { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('shopsphere_user');
    return stored ? JSON.parse(stored) : null;
  });

  const persist = (profile) => {
    localStorage.setItem('shopsphere_user', JSON.stringify(profile));
    setUser(profile);
  };

  const login = (credentials) => {
    const saved = JSON.parse(localStorage.getItem('shopsphere_demo_user') || 'null');
    if (!saved || saved.email !== credentials.email || saved.password !== credentials.password) throw new Error('Invalid email or password');
    persist(saved); return saved;
  };

  const register = (details) => { localStorage.setItem('shopsphere_demo_user', JSON.stringify(details)); persist(details); return details; };

  const logout = useCallback(() => {
    localStorage.removeItem('shopsphere_user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
