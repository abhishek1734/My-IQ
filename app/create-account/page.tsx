import { AuthPage } from '../../components/auth-page';
export const metadata = { title: 'Create an account', robots: { index: false } };
export default function Page() { return <AuthPage title="Create an account" mode="create-account" />; }
