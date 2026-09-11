import { useEffect, useRef, useState, type FormEvent } from 'react';
import { request, type User } from './api';

export function Login({ onLogin }: { onLogin: (user: User) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const result = await request<{ user: User }>('login', {
        email: form.get('email'),
        password: form.get('password'),
      });
      onLogin(result.user);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="portal-login wrap">
      <div className="portal-welcome">
        <p className="eyebrow">Big Belly BBQ / Staff access</p>
        <h1>
          Good events
          <br />
          start <span>here.</span>
        </h1>
        <p>
          A little planning before the fire starts. Keep every catering conversation in one place.
        </p>
        <div className="portal-promise">
          <span>01</span>
          <p>Review the request.</p>
          <span>02</span>
          <p>Make a plan.</p>
          <span>03</span>
          <p>Bring the BBQ.</p>
        </div>
      </div>
      <section className="portal-signin" aria-labelledby="signin-title">
        <p className="eyebrow">Welcome back</p>
        <h2 id="signin-title">Staff sign in.</h2>
        <p className="small">For authorized Big Belly BBQ staff.</p>
        <form onSubmit={submit} aria-busy={busy}>
          <label htmlFor="staff-email">Email address</label>
          <input
            id="staff-email"
            name="email"
            type="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            readOnly={busy}
            required
            maxLength={254}
          />
          <label htmlFor="staff-password">Password</label>
          <div className="password-control">
            <input
              id="staff-password"
              name="password"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              readOnly={busy}
              required
              maxLength={256}
            />
            <button
              type="button"
              onClick={() => setShow(!show)}
              aria-label={show ? 'Hide password' : 'Show password'}
              aria-pressed={show}
            >
              {show ? 'Hide' : 'Show'}
            </button>
          </div>
          {error && (
            <p className="portal-alert" role="alert" ref={errorRef} tabIndex={-1}>
              {error}
            </p>
          )}
          <button className="button" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
            <span aria-hidden="true">↗</span>
          </button>
        </form>
        <p className="small portal-help">
          Need access or a password reset? Contact the person who manages your website.
        </p>
        <a className="text-link" href="contact.html">
          Planning an event? Start here ↗
        </a>
      </section>
    </section>
  );
}
