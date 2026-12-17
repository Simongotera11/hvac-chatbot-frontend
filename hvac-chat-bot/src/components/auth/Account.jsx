import { useEffect, useState } from 'react';
import ResendVerification from './ResendVerification';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { supabase, redirectTo, awaitingSecondEmail, callbackSession } from '../../services/auth';

const titles = {
  settings: 'Account settings', forgot: 'Forgot password?', reset: 'Reset password',
  verified: 'Email verification', check: 'Check your inbox',
};

function Field({ name, label, type = 'password', ...props }) {
  return <label className="block text-sm font-medium">{label}
    <input name={name} type={type} required className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2" {...props} />
  </label>;
}

export default function Account({ mode }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [callback, setCallback] = useState(undefined);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [logoutPending, setLogoutPending] = useState(false);
  const settings = mode === 'settings';

  useEffect(() => { callbackSession.then(setCallback); }, []);
  const verified = !!callback && callback.user.id === user?.id;
  const callbackPage = mode === 'verified' || mode === 'reset';

  async function finishPasswordUpdate() {
    setLogoutPending(true);
    setBusy(true);
    setError('');
    try {
      const { error } = await supabase.auth.signOut({ scope: 'global' });
      if (error) throw error;
      navigate('/login', { replace: true, state: { passwordUpdated: true } });
    } catch {
      setError('Your password changed, but we could not confirm sign-out on all devices. Retry when connected.');
    } finally {
      setBusy(false);
    }
  }

  const submit = action => async event => {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (action === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
          redirectTo: redirectTo('/reset-password'),
        });
        if (error && (!error.status || error.status >= 500)) throw error;
        setNotice('If an account exists, look for a reset link. Open it in this browser.');
      } else if (action === 'delete') {
        const { error } = await supabase.functions.invoke('delete-account', { body: values });
        if (error) throw new Error('Deletion could not be confirmed. Check your password and sign-in status.');
        await supabase.auth.signOut({ scope: 'local' });
        navigate('/login', { replace: true });
      } else {
        if (action === 'reset' && !verified) throw new Error('Request a new reset link.');
        const { error } = await supabase.auth.updateUser(values, { emailRedirectTo: redirectTo('/verified') });
        if (error) throw error;
        if (action === 'password' || action === 'reset') {
          form.reset();
          await finishPasswordUpdate();
          return;
        }
        setNotice('Confirm the change in both your old and new inboxes.');
      }
      form.reset();
    } catch (err) {
      setError(err.message || 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const button = 'rounded-lg bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50';
  if (logoutPending) return <main className="mx-auto max-w-md space-y-4 p-8">
    {error ? <>
      <p role="alert">{error}</p>
      <button className={button} disabled={busy} onClick={finishPasswordUpdate}>Retry sign-out</button>
    </> : <p role="status">Signing out of all devices…</p>}
  </main>;

  return <main className="min-h-screen bg-gray-50 px-4 py-10 text-gray-900">
    <section className="mx-auto max-w-md space-y-5 rounded-xl bg-white p-7 shadow">
      <h1 className="text-2xl font-bold">{titles[mode]}</h1>
      {mode === 'check' && <>
        <p className="break-words">Open the verification link{state?.email && <> sent to <strong>{state.email}</strong></>} in this browser to finish signing up.</p>
        <ResendVerification email={state?.email} />
      </>}
      {mode === 'verified' && awaitingSecondEmail && <p>Open the confirmation link in your other inbox to finish changing your email.</p>}
      {callbackPage && !awaitingSecondEmail && (callback === undefined ? <p>Checking link…</p> : !verified ?
        <p role="alert">This link is invalid, expired, or was opened in another browser.{' '}
          {mode === 'reset' && <Link className="text-blue-700" to="/forgot-password">Request another link</Link>}</p>
        : mode === 'verified' && <p>Your email was verified.</p>)}
      {mode === 'verified' && !awaitingSecondEmail && callback !== undefined && !verified && !user &&
        <ResendVerification />}
      {(settings || mode === 'forgot') && <form className="space-y-3" onSubmit={submit(settings ? 'email' : 'forgot')}>
        {settings && <p className="break-all text-sm">Signed in as {user.email}</p>}
        <Field name="email" type="email" label={settings ? 'New email address' : 'Email address'} autoComplete="email" />
        <button disabled={busy} className={button}>{settings ? 'Change email' : 'Send reset link'}</button>
      </form>}
      {(settings || (mode === 'reset' && verified)) && <form onSubmit={submit(settings ? 'password' : 'reset')} className="space-y-3 border-t border-gray-200 pt-5">
        {settings && <Field name="current_password" label="Current password" autoComplete="current-password" />}
        <Field name="password" label="New password (8 characters minimum)" minLength={8} autoComplete="new-password" />
        <p className="text-sm text-gray-600">Updating your password signs you out on all devices, including this one.</p>
        <button disabled={busy} className={button}>Update password</button>
      </form>}
      {settings && <details className="border-t border-gray-200 pt-4">
        <summary className="cursor-pointer font-medium text-red-700">Delete account</summary>
        <form onSubmit={submit('delete')} className="mt-3 space-y-3">
          <p className="text-sm">This permanently deletes your account, chats and saved citations.</p>
          <Field name="current_password" label="Current password" autoComplete="current-password" />
          <Field name="confirm" type="text" pattern="DELETE" label="Type DELETE to confirm" autoComplete="off" />
          <button disabled={busy} className="rounded-lg bg-red-700 px-4 py-2 text-white disabled:opacity-50">Permanently delete account</button>
        </form>
      </details>}
      {notice && <p role="status" className="text-sm text-green-800">{notice}</p>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <Link to={user ? '/chat' : '/login'} className="block text-sm text-blue-700">{user ? 'Back to chat' : 'Back to sign in'}</Link>
    </section>
  </main>;
}
