'use server';

import { redirect } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import { brand } from '../../lib/brand';

export type AuthMode = 'sign-in' | 'create-account' | 'forgot-password' | 'reset-password';
export type AuthState = { message: string; error?: boolean };

export async function authenticate(mode: AuthMode, _: AuthState, form: FormData): Promise<AuthState> {
  const client = await supabase();
  if (!client) return { message: 'Account access is unavailable in this environment.', error: true };
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const password = String(form.get('password') ?? '');
  if (mode !== 'reset-password' && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return { message: 'Enter a valid email address.', error: true };
  if (mode !== 'forgot-password' && (!password || password.length > 128 || (mode !== 'sign-in' && password.length < 12))) return { message: 'Check your password. New passwords require at least 12 characters.', error: true };

  if (mode === 'sign-in') {
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) return { message: 'Sign-in failed. Check your credentials and verify your email.', error: true };
    redirect('/settings');
  }
  if (mode === 'create-account') {
    if (!brand.siteUrl) return { message: 'Account emails are not configured.', error: true };
    const { error } = await client.auth.signUp({ email, password, options: { emailRedirectTo: new URL('/auth/confirm', brand.siteUrl).href } });
    if (error) return { message: 'Account creation failed. Please try again later.', error: true };
    return { message: 'Check your inbox for an account verification link.' };
  }
  if (mode === 'forgot-password') {
    if (!brand.siteUrl) return { message: 'Account emails are not configured.', error: true };
    await client.auth.resetPasswordForEmail(email, { redirectTo: new URL('/auth/confirm', brand.siteUrl).href });
    return { message: 'If this address has an account, check your inbox for a reset link.' };
  }
  const { error } = await client.auth.updateUser({ password });
  if (error) return { message: 'This reset session could not be used. Request a fresh link.', error: true };
  await client.auth.signOut();
  redirect('/sign-in');
}

export async function signOut() {
  const client = await supabase();
  await client?.auth.signOut();
  redirect('/');
}
