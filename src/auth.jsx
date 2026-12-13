import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { clearSession, loadSession, saveSession } from './api.js';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession());

  const login = useCallback((data) => {
    const s = { token: data.token, email: data.email, role: data.role };
    saveSession(s);
    setSession(s);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  // Dipanggil otomatis saat backend membalas 401 (token habis/tidak valid)
  useEffect(() => {
    window.addEventListener('auth:expired', logout);
    return () => window.removeEventListener('auth:expired', logout);
  }, [logout]);

  return (
    <AuthCtx.Provider value={{ session, login, logout, isAdmin: session?.role === 'ADMIN' }}>
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);
