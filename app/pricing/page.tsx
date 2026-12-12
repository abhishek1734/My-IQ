import { pageMetadata } from '../../lib/seo';
import Link from 'next/link';
import { CoffeeSupport } from '../../components/coffee-support';
import { PublicPage, StartButton } from '../../components/site';
import { testPlan } from '../../lib/billing';
import { checkout, manageMembership } from './actions';
import { supabase } from '../../lib/supabase';

export const metadata = pageMetadata('/pricing');
export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const plan = await testPlan().catch(() => null);
  const notice = (await searchParams).notice;
  const client = await supabase();
  const user = plan && client ? (await client.auth.getUser()).data.user : null;
  return <PublicPage><div className="section-heading"><h1>Clear, simple pricing</h1><p>Start with the free practice assessment.</p></div>
    {notice === 'success' && <p role="status">You returned from test checkout. Subscription status updates after Stripe confirms the session.</p>}
    {notice === 'checkout' && <p role="alert" className="error">Could not open the billing page. Check the current plan and try again.</p>}
    <div className="cards three">
      <article className="card stack"><h3>Guest practice</h3><h2>Free</h2><p>Practice assessment, category results, and a personal completion record saved on this device.</p><StartButton /></article>
      <article className="card stack"><h3>Membership</h3>{plan ? <><span className="eyebrow">Development test mode</span><h2>{plan.amount}</h2><p>Billed every {plan.period}. The first and recurring test payments are {plan.amount}. No trial. Cancel future renewals through membership management.</p><p>Test the subscription checkout and billing portal. This plan does not unlock additional content in this build.</p>
        {user ? <><form action={checkout} className="stack"><input type="hidden" name="price" value={plan.id} /><label className="check-row"><input type="checkbox" name="consent" required />I consent to recurring test billing of {plan.amount} every {plan.period}.</label><button className="button primary">Continue to test checkout</button></form><form action={manageMembership}><button className="button secondary">Manage test membership</button></form></> :
          <Link className="button secondary" href="/sign-in">Sign in to test checkout</Link>}
      </> : <p>Membership checkout is currently unavailable. Pricing and membership benefits will be published before subscriptions open.</p>}</article>
      <CoffeeSupport />
    </div>
  </PublicPage>;
}
