import Link from 'next/link';
import { PublicPage } from '../../components/site';
import { supabase } from '../../lib/supabase';
import { signOut } from '../auth/actions';
import { deleteAccount } from './actions';
export const metadata = { title: 'Account settings', robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const { notice } = await searchParams;
  const client = await supabase();
  const user = client ? (await client.auth.getUser()).data.user : null;
  return <PublicPage><h1>Account settings</h1><div className="card stack reading">
    {user ? <><p>Signed in as {user.email}</p><div className="actions"><Link className="button primary" href="/member">Open member dashboard</Link><Link className="button secondary" href="/pricing">Manage membership</Link><form action={signOut}><button className="button secondary">Sign out</button></form></div></> :
      <><p>{client ? 'Sign in to manage your account.' : 'Account access is unavailable in this environment.'}</p>{client && <Link className="button primary" href="/sign-in">Sign in</Link>}</>}
    <Link className="text-link" href="/dashboard">Manage guest data on this device</Link>
    {notice && <p role="alert" className="error">{notice === 'billing' ? 'Cancel any active test subscription before deleting your account.' : 'Account deletion is currently unavailable.'}</p>}
    {user && process.env.SUPABASE_SERVICE_ROLE_KEY && <details><summary>Delete account</summary><form action={deleteAccount} className="stack"><label className="check-row"><input name="confirm" type="checkbox" required />I want to permanently delete my account and saved assessment history.</label><button className="button secondary">Permanently delete account</button></form></details>}
  </div></PublicPage>;
}
