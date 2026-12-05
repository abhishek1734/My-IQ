import { PublicPage } from '../../components/site';
import { Results } from '../../components/results';
export const metadata = { title: 'Practice report', robots: { index: false, follow: false } };
export default function Page() { return <PublicPage><div className="report-page-heading"><h1>Your practice report</h1></div><Results /></PublicPage>; }
