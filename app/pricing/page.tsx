import { pageMetadata } from '../../lib/seo';
import { CoffeeSupport } from '../../components/coffee-support';
import { PublicPage, StartButton } from '../../components/site';

export const metadata = pageMetadata('/pricing');

export default async function Page({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const notice = (await searchParams).notice;
  return <PublicPage><div className="section-heading"><h1>Clear, simple pricing</h1><p>Start with the free practice assessment.</p></div>
    {notice === 'success' && <p role="status">You returned from test checkout. Subscription status updates after Stripe confirms the session.</p>}
    {notice === 'checkout' && <p role="alert" className="error">Could not open the billing page. Check the current plan and try again.</p>}
    <div className="cards pricing-cards">
      <article className="card stack"><h3>Guest practice</h3><h2>Free</h2><p>Practice assessment, category results, and a personal completion record saved on this device.</p><StartButton /></article>
      <CoffeeSupport />
    </div>
  </PublicPage>;
}
