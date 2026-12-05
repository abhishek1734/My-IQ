import { PublicPage, StartButton } from './site';
import { AuthForm } from './auth-form';
import { authConfig } from '../lib/supabase';
import type { AuthMode } from '../app/auth/actions';

export function AuthPage({ title, mode, invalidLink = false }: { title: string; mode: AuthMode; invalidLink?: boolean }) {
  return <PublicPage><div className="reading"><h1>{title}</h1>{invalidLink && <p role="alert" className="error">This email link is invalid or expired.</p>}
    {authConfig() ? <AuthForm mode={mode} /> : <div className="card stack"><p>Account access is unavailable in this environment. You can take the practice assessment as a guest.</p><StartButton /></div>}
  </div></PublicPage>;
}
