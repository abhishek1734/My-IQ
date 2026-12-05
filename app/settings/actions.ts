'use server';

import { createClient } from '@supabase/supabase-js';
import { redirect } from 'next/navigation';
import { supabase } from '../../lib/supabase';

export async function deleteAccount(form: FormData) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const client = await supabase();
  const user = client ? (await client.auth.getUser()).data.user : null;
  if (!user || !client) redirect('/sign-in');
  if (!url || !key || form.get('confirm') !== 'on') redirect('/settings?notice=unavailable');
  const { data, error } = await client.from('billing_subscriptions')
    .select('stripe_subscription').not('status', 'in', '("canceled","incomplete_expired")').limit(1);
  if (error) redirect('/settings?notice=unavailable');
  if (data.length) redirect('/settings?notice=billing');
  const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const deleted = await admin.auth.admin.deleteUser(user.id);
  if (deleted.error) redirect('/settings?notice=unavailable');
  await client.auth.signOut({ scope: 'local' });
  redirect('/');
}
