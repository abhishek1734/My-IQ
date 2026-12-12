import { pageMetadata } from '../../lib/seo';
import { PublicPage, StartButton } from '../../components/site';
import { ReportPreview } from '../../components/report-preview';
export const metadata = pageMetadata('/sample-report');
export default function Page() { return <PublicPage><div className="split-section">
  <div className="stack"><span className="eyebrow">Illustrative sample</span><h1>Explore a sample cognitive report</h1><p>This example shows 24 correct answers out of 30 cognitive questions, with sample results for three abilities.</p><p>Your complete report covers all six abilities and includes a personality snapshot based on your self-reported preferences.</p><StartButton /></div>
  <ReportPreview />
</div></PublicPage>; }
