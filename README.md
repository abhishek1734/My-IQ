# Cogniva

Cogniva is an educational cognitive practice platform. Guest access, the practice report, printable completion records, exercises, and lessons run without external services.

## Run locally

Use Node.js 22 or 24 and npm.

```sh
npm ci
npm run dev -- --hostname 0.0.0.0
```

Run `npm run build` to verify the production build. Run `npm run start -- --hostname 0.0.0.0` to serve it.

## Assessment

The current question set contains 16 original scored questions and two optional unscored reflections. Saved attempts and reports retain their original question-set version. Reports use raw correct-answer counts. It has no validated IQ conversion or normative comparisons. Demonstration data lives in the sample report component. Guest drafts and results stay in browser storage. The guest dashboard provides a control to clear them.

## Optional account setup

Copy `.env.example` to `.env.local` and configure a Supabase project. Apply `supabase/schema.sql` once to a fresh project. On an existing database, apply `supabase/migrations/002_versioned_attempts.sql` before importing version 2 results. Keep email confirmation enabled and configure redirect URLs and SMTP for the intended site. In the confirmation email, link to `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`. In the recovery email, use the same path with `type=recovery`. Configure the site URL and publishable key in Next.js. Keep the service-role key server-only. Account deletion uses it and removes account-owned rows by cascade. The member dashboard imports the latest local result only when the signed-in user selects the import action.

## Optional Stripe test checkout

Supply a test secret key, a fixed recurring test Price ID, and the webhook signing secret. Enable the Stripe test customer portal and configure cancellation. Send the test subscription created, updated, and deleted events to `/api/stripe/webhook`. Configure the site URL used for checkout redirects and do not use production credentials. The test subscription currently exercises checkout and billing only. Paid entitlements, production prices, and refund policies require a product decision before launch.

## Production decisions

Confirm the public brand, hostname, support contact, and legal policies before deployment. Completion records are printable and have no public verification. A production IQ score requires a validated methodology and appropriate normative data.

## GitHub Pages

The Pages workflow publishes the static guest edition from `main`. In the repository's Pages settings, choose **GitHub Actions** as the source. Then run **Deploy Cogniva to GitHub Pages**. The export includes assessments, local results, completion records, exercises, and lessons. Supabase accounts and Stripe checkout use the Next.js server build.

Run `npm run build:pages` locally to generate the project-site export in `out/`.

## Google Search Console

Cogniva's canonical home is `https://mycogniva.vercel.app/`. The sitemap lists indexable marketing pages, while assessment, account, and personal report pages carry noindex metadata.

1. Add `https://mycogniva.vercel.app/` as a URL-prefix property in Google Search Console.
2. Select **HTML tag** and click **Verify**. The supplied verification tag is built into the production homepage. To replace it, set `GOOGLE_SITE_VERIFICATION` to the new tag’s `content` value in Vercel’s Production environment and redeploy.
3. In **Sitemaps**, submit `https://mycogniva.vercel.app/sitemap.xml`. Use **URL inspection** to request indexing for the homepage and check Google's crawl status.
