import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api, { setAuthToken } from '../api/client.js';

const AuthContext = createContext(null);

function readStoredSession() {
  try {
    const stored = JSON.parse(localStorage.getItem('swiftparcel-session') || 'null');
    return stored?.token && stored?.customer ? stored : null;
  } catch {
    localStorage.removeItem('swiftparcel-session');
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession);

  useEffect(() => {
    setAuthToken(session?.token);
  }, [session]);

  async function login(credentials) {
    const response = await api.post('/auth/login', credentials);
    const nextSession = response.data.data;
    localStorage.setItem('swiftparcel-session', JSON.stringify(nextSession));
    setSession(nextSession);
    return nextSession.customer;
  }

  async function register(details) {
    await api.post('/auth/register', details);
    return login({ email: details.email, password: details.password });
  }

  function logout() {
    localStorage.removeItem('swiftparcel-session');
    setSession(null);
    setAuthToken(null);
  }

  const value = useMemo(() => ({
    customer: session?.customer || null,
    token: session?.token || null,
    login,
    register,
    logout
  }), [session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
