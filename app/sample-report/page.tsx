import { pageMetadata } from '../../lib/seo';
import { PublicPage, StartButton } from '../../components/site';
import { ReportPreview } from '../../components/report-preview';
export const metadata = pageMetadata('/sample-report');
export default function Page() { return <PublicPage><div className="split-section">
  <div className="stack"><span className="eyebrow">Illustrative sample</span><h1>Explore a sample cognitive report</h1><p>This demonstration uses an illustrative score of 120 and example category values. The score curve is for interpretation practice and does not represent a population comparison.</p><p>Your practice report shows correct answers across six abilities.</p><StartButton /></div>
  <ReportPreview />
</div></PublicPage>; }
