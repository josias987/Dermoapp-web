import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { missingSupabaseMessage, supabase } from '../lib/supabase';

type AuthState = {
  loading: boolean;
  authenticated: boolean;
  email: string;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

const notAdminMessage = 'La cuenta inició sesión, pero no está autorizada como administradora de esta web.';

async function isSiteAdmin(userId: string): Promise<boolean> {
  if (!supabase) return false;
  const { data, error } = await supabase.from('site_admins').select('user_id').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [email, setEmail] = useState('');

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setLoading(false);
      return;
    }

    let active = true;
    const applySession = async (session: Session | null) => {
      if (!active) return;
      if (!session) {
        setAuthenticated(false);
        setEmail('');
        setLoading(false);
        return;
      }
      try {
        const allowed = await isSiteAdmin(session.user.id);
        if (!active) return;
        if (!allowed) {
          await client.auth.signOut();
          setAuthenticated(false);
          setEmail('');
        } else {
          setAuthenticated(true);
          setEmail(session.user.email ?? '');
        }
      } catch {
        if (active) {
          setAuthenticated(false);
          setEmail('');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void client.auth.getSession().then(({ data, error }) => {
      if (error) throw error;
      return applySession(data.session);
    }).catch(() => { if (active) setLoading(false); });

    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      window.setTimeout(() => { void applySession(session); }, 0);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthState>(() => ({
    loading,
    authenticated,
    email,
    async login(emailInput, password) {
      if (!supabase) throw new Error(missingSupabaseMessage);
      const { data, error } = await supabase.auth.signInWithPassword({ email: emailInput.trim(), password });
      if (error) throw error;
      let allowed = false;
      try {
        allowed = Boolean(data.user && await isSiteAdmin(data.user.id));
      } catch (cause) {
        await supabase.auth.signOut();
        throw cause;
      }
      if (!allowed || !data.user) {
        await supabase.auth.signOut();
        throw new Error(notAdminMessage);
      }
      setAuthenticated(true);
      setEmail(data.user.email ?? emailInput.trim());
    },
    async logout() {
      if (!supabase) return;
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setAuthenticated(false);
      setEmail('');
    },
  }), [loading, authenticated, email]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider.');
  return context;
}
