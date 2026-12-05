import { AuthPage } from '../../components/auth-page';
export const metadata = { title: 'Set a new password', robots: { index: false } };
export default function Page() { return <AuthPage title="Set a new password" mode="reset-password" />; }
