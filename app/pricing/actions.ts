'use server';

import { redirect } from 'next/navigation';
import { billing, testPlan } from '../../lib/billing';
import { supabase } from '../../lib/supabase';

export async function checkout(form: FormData) {
  const config = billing();
  if (!config || form.get('consent') !== 'on') redirect('/pricing?notice=checkout');
  const client = await supabase();
  const user = client ? (await client.auth.getUser()).data.user : null;
  if (!user || !client) redirect('/sign-in');
  let url: string | null = null;
  try {
    const plan = await testPlan();
    if (plan && plan.id === form.get('price')) {
      const { data, error } = await client.from('billing_subscriptions').select('stripe_customer').not('status', 'in', '("canceled","incomplete_expired")').limit(1).maybeSingle();
      if (error) throw error;
      if (data) {
        url = (await config.stripe.billingPortal.sessions.create({ customer: data.stripe_customer, return_url: new URL('/pricing', config.site).href })).url;
      } else {
        const session = await config.stripe.checkout.sessions.create({
          mode: 'subscription',
          line_items: [{ price: plan.id, quantity: 1 }],
          customer_email: user.email,
          client_reference_id: user.id,
          subscription_data: { metadata: { cogniva_user: user.id } },
          success_url: new URL('/pricing?notice=success', config.site).href,
          cancel_url: new URL('/pricing', config.site).href,
        }, { idempotencyKey: 'cogniva:' + user.id + ':' + plan.id + ':' + Math.floor(Date.now() / 300000) });
        url = session.url;
      }
    }
  } catch {
    redirect('/pricing?notice=checkout');
  }
  redirect(url ?? '/pricing?notice=checkout');
}

export async function manageMembership() {
  const config = billing();
  const client = await supabase();
  if (!config || !client || !(await client.auth.getUser()).data.user) redirect('/sign-in');
  let url: string | undefined;
  try {
    const { data } = await client.from('billing_subscriptions').select('stripe_customer').order('updated_at', { ascending: false }).limit(1).maybeSingle();
    if (data) url = (await config.stripe.billingPortal.sessions.create({ customer: data.stripe_customer, return_url: new URL('/pricing', config.site).href })).url;
  } catch {
    redirect('/pricing?notice=checkout');
  }
  redirect(url ?? '/pricing?notice=checkout');
}
