import { AuthPage } from '../../components/auth-page';
export const metadata = { title: 'Sign in', robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ link?: string }> }) {
  return <AuthPage title="Sign in" mode="sign-in" invalidLink={(await searchParams).link === 'invalid'} />;
}
