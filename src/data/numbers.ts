// Numbers page analytics adapter — integration point for final launch.
//
// FINAL LAUNCH (Vercel) STEPS:
// 1. Deploy blog to Vercel; enable Vercel Web Analytics on the project
//    (and on the main-site project for wkazisan.pro.bd numbers).
// 2. Add the Vercel Analytics script to Base.astro (or @vercel/analytics).
// 3. Create a small serverless endpoint (e.g. /api/numbers) that reads
//    page-view/visitor aggregates from the analytics source with a
//    server-side token (never expose tokens in client code) and returns
//    JSON: { sites: [{ site, visitors, pageViews, since }] }.
// 4. Set ANALYTICS_CONNECTED = true and NUMBERS_ENDPOINT to that URL.
// Until then the page honestly shows "not connected" — no invented counts.
export const ANALYTICS_CONNECTED = true;
export const NUMBERS_ENDPOINT = "/api/numbers"; // e.g. "/api/numbers" on Vercel

export interface SiteNumbers {
  site: string;
  visitors: number | null;
  pageViews: number | null;
  since: string | null;
}
