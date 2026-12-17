import { useEffect, useState } from 'react';
import { redirectTo, supabase } from '../../services/auth';

export default function ResendVerification({ email }) {
  const [busy, setBusy] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!remaining) return;
    const timer = setTimeout(() => setRemaining(remaining - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  async function resend(event) {
    event.preventDefault();
    if (busy || remaining) return;
    const address = email || new FormData(event.currentTarget).get('email');
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: address.trim(),
        options: { emailRedirectTo: redirectTo('/verified') },
      });
      if (error?.status === 429) {
        setRemaining(60);
        setError('Too many requests. Check your inbox or try again later.');
      } else if (error) {
        setError('Unable to send a verification email. Please try again.');
      } else {
        setRemaining(60);
        setNotice('If verification is pending, open the newest link in this browser.');
      }
    } catch {
      setError('Unable to send a verification email. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="mb-4 space-y-2 text-sm" onSubmit={resend}>
      {!email && <label className="block font-medium">Email address
        <input required type="email" name="email" autoComplete="email"
          className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2" />
      </label>}
      <button type="submit" disabled={busy || remaining > 0}
        className="rounded-lg border border-blue-600 px-4 py-2 font-medium text-blue-700 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60">
        {busy ? 'Sending…' : remaining ? `Resend in ${remaining}s` : 'Resend verification email'}
      </button>
      {notice && <p role="status" className="text-green-800">{notice}</p>}
      {error && <p role="alert" className="text-red-700">{error}</p>}
    </form>
  );
}
