import { createClient } from '@supabase/supabase-js';
import type Stripe from 'stripe';
import { billing } from '../../../../lib/billing';

export async function POST(request: Request) {
  const config = billing();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!config || !url || !key) return new Response('Not configured', { status: 503 });
  const signature = request.headers.get('stripe-signature');
  if (!signature) return new Response('Signature required', { status: 400 });
  let event: Stripe.Event;
  try {
    event = config.stripe.webhooks.constructEvent(await request.text(), signature, config.secret);
  } catch {
    return new Response('Invalid signature', { status: 400 });
  }
  if (event.livemode) return new Response('Test events only', { status: 400 });
  if (event.type !== 'customer.subscription.created' && event.type !== 'customer.subscription.updated' &&
      event.type !== 'customer.subscription.deleted') return Response.json({ received: true });

  try {
    const subscription = await config.stripe.subscriptions.retrieve(event.data.object.id);
    const userId = subscription.metadata.cogniva_user;
    if (!userId || !subscription.items.data.some(item => item.price.id === config.price)) return Response.json({ received: true });
    const database = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { error } = await database.from('billing_subscriptions').upsert({
      stripe_subscription: subscription.id,
      stripe_customer: typeof subscription.customer === 'string' ? subscription.customer : subscription.customer.id,
      user_id: userId,
      status: subscription.status,
      updated_at: new Date().toISOString(),
    });
    if (error) throw error;
  } catch {
    return new Response('Could not update subscription', { status: 500 });
  }
  return Response.json({ received: true });
}
