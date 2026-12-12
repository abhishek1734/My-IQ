import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const stage = mkdtempSync(join(root, '.pages-build-'));
const basePath = process.env.PAGES_BASE_PATH ?? '/My-IQ';
const origin = process.env.PAGES_ORIGIN ?? 'https://abhishek1734.github.io';
const output = resolve(root, 'out');
const pages = ['[topic]', 'assessment', 'dashboard', 'report', 'sample-report'];
const publicComponents = ['assessment', 'assessment-visuals', 'coffee-support', 'faq', 'mobile-navigation', 'motion-entrance', 'report-preview', 'results', 'scroll-header', 'site', 'training'];

function write(path, content) {
  const target = join(stage, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
}

try {
  for (const path of [
    'package.json', 'tsconfig.json', 'postcss.config.mjs',
    'app/layout.tsx', 'app/page.tsx', 'app/style.css', 'app/robots.ts', 'app/sitemap.ts',
    'lib/assessment.ts', 'lib/brand.ts', 'lib/seo.ts',
    ...pages.map(page => 'app/' + page),
    ...publicComponents.map(component => 'components/' + component + '.tsx'),
  ]) {
    cpSync(join(root, path), join(stage, path), { recursive: true });
  }

  if (existsSync(join(root, 'public'))) cpSync(join(root, 'public'), join(stage, 'public'), { recursive: true });

  write('next.config.mjs', 'export default ' + JSON.stringify({ output: 'export', basePath, trailingSlash: true }));
  const unavailable = {
    'sign-in': ['Sign in', 'This website hosts the guest edition. Take the assessment and see your results in this browser.'],
    pricing: ['Pricing', 'Guest practice is free and includes the assessment, results breakdown, and printable completion record. Membership checkout is unavailable on this website.'],
    settings: ['Account settings', 'Manage guest results and browser data from your dashboard.'],
  };
  for (const [route, [title, description]] of Object.entries(unavailable)) {
    write('app/' + route + '/page.tsx', `
import Link from 'next/link';
import { PublicPage, StartButton } from '../../components/site';
import { pageMetadata } from '../../lib/seo';
${route === 'pricing' ? "import { CoffeeSupport } from '../../components/coffee-support';" : ''}
export const metadata = pageMetadata(${JSON.stringify('/' + route)}, ${JSON.stringify(title)});
export default function Page() {
  return <PublicPage><h1>{${JSON.stringify(title)}}</h1><div className="card stack reading">
    <p>{${JSON.stringify(description)}}</p><StartButton />
    <Link className="text-link" href="/dashboard">Open guest dashboard</Link>
  </div>
  ${route === 'pricing' ? '<div className="reading section"><CoffeeSupport /></div>' : ''}
  </PublicPage>;
}
`);
  }

  symlinkSync(join(root, 'node_modules'), join(stage, 'node_modules'), 'dir');
  const build = spawnSync(process.execPath, [join(root, 'node_modules/next/dist/bin/next'), 'build', '--webpack'], {
    cwd: stage,
    env: { ...process.env, NEXT_PUBLIC_SITE_URL: new URL(basePath + '/', origin).href },
    stdio: 'inherit',
  });
  if (build.error) throw build.error;
  if (build.status !== 0) throw new Error('GitHub Pages export failed (exit ' + build.status + ')');
  write('out/.nojekyll', '');
  rmSync(output, { recursive: true, force: true });
  renameSync(join(stage, 'out'), output);
} finally {
  rmSync(stage, { recursive: true, force: true });
}
