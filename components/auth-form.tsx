'use client';
import { useActionState, useState } from 'react';
import Link from 'next/link';
import { authenticate, type AuthMode, type AuthState } from '../app/auth/actions';

export function AuthForm({ mode }: { mode: AuthMode }) {
  const [show, setShow] = useState(false);
  const [state, action, pending] = useActionState(authenticate.bind(null, mode), { message: '' } as AuthState);
  const labels = { 'sign-in': 'Sign in', 'create-account': 'Create account', 'forgot-password': 'Send reset link', 'reset-password': 'Update password' };
  return <form action={action} className="card stack">
    {mode !== 'reset-password' && <label className="field">Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>}
    {mode !== 'forgot-password' && <><label className="field">Password<input name="password" type={show ? 'text' : 'password'} autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'} minLength={mode === 'sign-in' ? undefined : 12} maxLength={128} required /></label><label className="check-row"><input type="checkbox" checked={show} onChange={event => setShow(event.target.checked)} />Show password</label></>}
    <button className="button primary" disabled={pending}>{pending ? 'Please wait…' : labels[mode]}</button>
    {state.message && <p role={state.error ? 'alert' : 'status'} className={state.error ? 'error' : ''}>{state.message}</p>}
    {mode === 'sign-in' && <div className="actions"><Link className="text-link" href="/forgot-password">Forgot password?</Link><Link className="text-link" href="/create-account">Create an account</Link></div>}
  </form>;
}
