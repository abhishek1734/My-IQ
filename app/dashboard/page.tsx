import { PublicPage } from '../../components/site';
import { Results } from '../../components/results';
export const metadata = { title: 'Dashboard', robots: { index: false, follow: false } };
export default function Page() { return <PublicPage><h1>Your dashboard</h1><Results dashboard /></PublicPage>; }
