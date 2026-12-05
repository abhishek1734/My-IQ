import Stripe from 'stripe';
import { brand } from './brand';

export function billing() {
  const key = process.env.STRIPE_SECRET_KEY;
  const price = process.env.STRIPE_TEST_PRICE_ID;
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!key?.startsWith('sk_test_') || !price || !secret || !brand.siteUrl ||
      !process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  return { stripe: new Stripe(key), price, site: brand.siteUrl, secret };
}

export async function testPlan() {
  const config = billing();
  if (!config) return null;
  const price = await config.stripe.prices.retrieve(config.price);
  if (!price.active || price.livemode || price.type !== 'recurring' ||
      !price.recurring || price.recurring.usage_type !== 'licensed' || price.unit_amount === null ||
      price.billing_scheme !== 'per_unit' || price.custom_unit_amount) return null;
  const amount = new Intl.NumberFormat('en', { style: 'currency', currency: price.currency });
  const { interval, interval_count: count } = price.recurring;
  const period = count === 1 ? interval : count + ' ' + interval + 's';
  return { id: price.id, amount: amount.format(price.unit_amount / 10 ** (amount.resolvedOptions().maximumFractionDigits ?? 2)), period };
}
