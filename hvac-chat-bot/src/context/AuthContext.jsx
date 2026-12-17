import { useEffect, useState } from 'react';
import { AuthContext } from './useAuth';
import { hasVerifiedEmail, supabase } from '../services/auth';

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(undefined);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) return;
    localStorage.removeItem('access_token');
    let revision = 0;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, current) => {
      const version = ++revision;
      setError('');
      if (!current || !hasVerifiedEmail(current.user)) {
        setSession(null);
        return;
      }
      if (event !== 'INITIAL_SESSION') {
        setSession(current);
        return;
      }
      // Recheck saved browser state against Auth before mounting protected routes.
      supabase.auth.getUser(current.access_token).then(({ data, error }) => {
        if (version !== revision) return;
        const verified = !error && data.user?.id === current.user.id && hasVerifiedEmail(data.user);
        setSession(verified ? { ...current, user: data.user } : null);
      }).catch(() => {
        if (version === revision) setSession(null);
      });
    });
    return () => {
      revision++;
      subscription.unsubscribe();
    };
  }, []);

  const logout = async () => {
    // Local SIGNED_OUT fires before Supabase finishes revoking the server session.
    setSigningOut(true);
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) throw error;
    } catch {
      setError('Could not confirm server logout. Your session may still be active.');
    } finally {
      setSigningOut(false);
    }
  };

  if (!supabase) return <main className="p-8">Supabase configuration is missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.</main>;
  if (signingOut) return <main role="status" className="p-8">Signing out…</main>;
  if (session === undefined) return <main role="status" className="p-8">Restoring session…</main>;

  return (
    <AuthContext.Provider value={{ user: session?.user, isAuthenticated: !!session, logout }}>
      {error && <p role="alert" className="bg-red-50 p-3 text-red-800">{error}</p>}
      {children}
    </AuthContext.Provider>
  );
};
