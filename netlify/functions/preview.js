const fs = require('fs');
const path = require('path');

const DEX = 'https://api.dexscreener.com/latest/dex/tokens/';

// Try every possible location for index.html
function loadPage() {
  const candidates = [
    path.join(process.cwd(), 'index.html'),
    path.resolve(__dirname, '../../index.html'),
    path.resolve(__dirname, '../../../index.html'),
    '/var/task/index.html',
    '/opt/build/repo/index.html',
  ];
  for (const p of candidates) {
    try {
      const h = fs.readFileSync(p, 'utf8');
      if (h.length > 100) return h;
    } catch (_) {}
  }
  return null;
}

let cached = null;

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

exports.handler = async (event) => {
  try {
    const q = event.queryStringParameters || {};
    const contract = (q.contract || q.token || '').trim();
    const host = event.headers.host || '';
    const site = process.env.URL || process.env.SITE_URL || `https://${host}`;

    if (!cached) cached = loadPage();

    // No contract = serve page as-is
    if (!contract) {
      if (cached) return ok(cached);
      return { statusCode: 302, headers: { location: '/' }, body: '' };
    }

    // Fetch DexScreener
    let pair = null;
    try {
      const r = await fetch(DEX + encodeURIComponent(contract), { signal: AbortSignal.timeout(5000) });
      if (r.ok) { const j = await r.json(); pair = (j.pairs || [])[0] || null; }
    } catch (_) {}

    const b = pair?.baseToken || {};
    const name    = b.name   || 'Token';
    const symbol  = b.symbol || '';
    const chainId = pair?.chainId || '';
    const addr    = b.address || contract;

    let logo = pair?.info?.imageUrl || '';
    if (!logo && chainId && addr)
      logo = `https://dd.dexscreener.com/ds-data/tokens/${chainId}/${addr.toLowerCase()}.png?size=lg`;

    // OG image from edge function
    const ogP = new URLSearchParams({ name, symbol, contract, chain: chainId });
    if (logo) {
      const c = logo.replace(/^https?:\/\//, '');
      ogP.set('logo', 'https://images.weserv.nl/?url=' + encodeURIComponent(c) + '&w=132&h=132&fit=cover&output=png');
    }
    const ogImage = `${site}/og-image?${ogP}`;
    const ogTitle = `${name} — Community Listing Vote`;
    const ogDesc  = symbol
      ? `Community listing vote is live for $${symbol} — add your vote on CoinMarketCap.`
      : 'Community listing vote is live — add your vote on CoinMarketCap.';

    const tags = `
<meta property="og:type" content="website"/>
<meta property="og:site_name" content="CoinMarketCap"/>
<meta property="og:title" content="${esc(ogTitle)}"/>
<meta property="og:description" content="${esc(ogDesc)}"/>
<meta property="og:image" content="${esc(ogImage)}"/>
<meta property="og:image:width" content="1200"/>
<meta property="og:image:height" content="630"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:title" content="${esc(ogTitle)}"/>
<meta name="twitter:description" content="${esc(ogDesc)}"/>
<meta name="twitter:image" content="${esc(ogImage)}"/>
<title>${esc(ogTitle)}</title>
<meta name="description" content="${esc(ogDesc)}"/>`;

    if (cached) {
      let out = cached;
      out = out.replace(/<meta\s+property\s*=\s*["']og:[^"']*["'][^>]*\/?>/gi, '');
      out = out.replace(/<meta\s+name\s*=\s*["']twitter:[^"']*["'][^>]*\/?>/gi, '');
      out = out.replace(/<meta\s+name\s*=\s*["']description["'][^>]*\/?>/gi, '');
      out = out.replace(/<title>[^<]*<\/title>/gi, '');
      out = out.replace(/<head([^>]*)>/i, '<head$1>\n' + tags);
      return ok(out);
    }

    // Fallback: if index.html couldn't be loaded, return minimal page with OG + redirect
    return ok(`<!doctype html><html><head>
${tags}
<meta http-equiv="refresh" content="0;url=/?contract=${esc(contract)}"/>
</head><body></body></html>`);

  } catch (e) {
    // Absolute last resort - never crash
    return {
      statusCode: 200,
      headers: { 'content-type': 'text/html' },
      body: `<!doctype html><html><head><title>CoinMarketCap</title></head><body><script>location.href="/";</script></body></html>`,
    };
  }
};

function ok(body) {
  return {
    statusCode: 200,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
    body,
  };
}
