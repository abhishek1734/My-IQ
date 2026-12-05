import { AuthPage } from '../../components/auth-page';
export const metadata = { title: 'Request a password reset', robots: { index: false } };
export default function Page() { return <AuthPage title="Request a password reset" mode="forgot-password" />; }
