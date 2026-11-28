import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

type AuthState = {
  loading: boolean;
  authenticated: boolean;
  email: string;
  csrf: string;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

async function readResponse(response: Response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message ?? data.error ?? 'No se pudo completar la solicitud.');
  return data;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [email, setEmail] = useState('');
  const [csrf, setCsrf] = useState('');

  useEffect(() => {
    fetch('/api/auth/session', { credentials: 'include', cache: 'no-store' })
      .then(readResponse)
      .then((session) => {
        setAuthenticated(true);
        setEmail(session.email);
        setCsrf(session.csrf);
      })
      .catch(() => setAuthenticated(false))
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo<AuthState>(() => ({
    loading,
    authenticated,
    email,
    csrf,
    async login(emailInput, password) {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput, password }),
      });
      const session = await readResponse(response);
      setAuthenticated(true);
      setEmail(session.email);
      setCsrf(session.csrf);
    },
    async logout() {
      await readResponse(await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-CSRF-Token': csrf },
      }));
      setAuthenticated(false);
      setEmail('');
      setCsrf('');
    },
  }), [loading, authenticated, email, csrf]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider.');
  return context;
}
