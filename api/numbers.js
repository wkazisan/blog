const SITES = [
  ['wkazisan.pro.bd', 'PORTFOLIO_PROJECT_ID'],
  ['wkazisan.ami.bd', 'BLOG_PROJECT_ID'],
  ['wattwise.asf.sale', 'WATTWISE_PROJECT_ID'],
];

async function query(projectId, kind, since, until, extra) {
  const params = new URLSearchParams({
    projectId,
    slug: process.env.VERCEL_TEAM_SLUG,
    since,
    until,
    ...(extra || {}),
  });
  const res = await fetch(
    'https://api.vercel.com/v1/query/web-analytics/visits/' + kind + '?' + params,
    { headers: { Authorization: 'Bearer ' + process.env.VERCEL_ANALYTICS_TOKEN } }
  );
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(kind + ' ' + res.status + ' ' + JSON.stringify(body).slice(0, 200));
  return body;
}

function num(v) { return typeof v === 'number' ? v : 0; }

async function siteStats(site, envName, since, until) {
  const projectId = process.env[envName];
  if (!projectId || !process.env.VERCEL_ANALYTICS_TOKEN) {
    return { site, connected: false, visitors: 0, pageViews: 0, days: [] };
  }
  try {
    const count = await query(projectId, 'count', since, until);
    const c = count.data || count;
    let days = [];
    try {
      const ts = await query(projectId, 'timeseries', since, until, { interval: 'day' });
      const rows = Array.isArray(ts) ? ts : ts.data || ts.timeseries || [];
      days = rows.map((r) => ({
        date: r.timestamp || r.date || r.day || '',
        visitors: num(r.visitors),
        pageViews: num(r.pageViews != null ? r.pageViews : r.views),
      }));
    } catch (e) { days = []; }
    return {
      site,
      connected: true,
      visitors: num(c.visitors),
      pageViews: num(c.pageViews != null ? c.pageViews : c.views),
      days,
    };
  } catch (e) {
    return { site, connected: false, visitors: 0, pageViews: 0, days: [], error: String(e.message || e) };
  }
}

export default async function handler(req, res) {
  const until = new Date();
  const since = new Date(until.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sites = await Promise.all(
    SITES.map(([site, envName]) => siteStats(site, envName, since.toISOString(), until.toISOString()))
  );
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
  res.status(200).json({ since: since.toISOString(), until: until.toISOString(), sites });
}
