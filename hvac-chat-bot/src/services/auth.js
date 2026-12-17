import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const supabase = url && key ? createClient(url, key, {
  auth: { flowType: 'pkce', detectSessionInUrl: false },
}) : null;

export const redirectTo = path => new URL(path, window.location.origin).href;

// Consume a single-use callback once, including under React StrictMode.
const callback = new URL(window.location.href);
const code = callback.searchParams.get('code');
// The first of two email-change approvals redirects without a PKCE code.
export const awaitingSecondEmail = callback.pathname === '/verified' && !code &&
  callback.searchParams.get('message')?.startsWith('Confirmation link accepted.');
const isCallback = ['/verified', '/reset-password'].includes(callback.pathname);
export const callbackSession = supabase && isCallback && code
  ? supabase.auth.exchangeCodeForSession(code).then(({ data, error }) =>
    error ? null : data.session
  ).catch(() => null)
  : Promise.resolve(null);
if (isCallback) window.history.replaceState(null, '', callback.pathname);

export const hasVerifiedEmail = user => Boolean(user?.email && user.email_confirmed_at);

// A failed sign-in or pending registration must not leave an older account active.
export async function clearPreviousSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (data.session) {
    const result = await supabase.auth.signOut({ scope: 'local' });
    if (result.error) throw result.error;
  }
}
