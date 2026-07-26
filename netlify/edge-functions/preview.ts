const DEX = 'https://api.dexscreener.com/latest/dex/tokens/';

function esc(s: string) {
  return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

export default async function handler(req: Request, context: any) {
  const url = new URL(req.url);
  const contract = url.searchParams.get('contract') || url.searchParams.get('token') || '';
  if (!contract) return;

  const origin = await context.next();
  let html = await origin.text();

  let pair: any = null;
  try {
    const r = await fetch(DEX + encodeURIComponent(contract));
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

  const site = url.origin;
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
<meta property="og:title" id="ogTitle" content="${esc(ogTitle)}"/>
<meta property="og:description" id="ogDesc" content="${esc(ogDesc)}"/>
<meta property="og:url" id="ogUrl" content="${esc(url.href)}"/>
<meta property="og:image" content="${esc(ogImage)}"/>
<meta property="og:image:width" content="1200"/>
<meta property="og:image:height" content="630"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:title" id="twTitle" content="${esc(ogTitle)}"/>
<meta name="twitter:description" id="twDesc" content="${esc(ogDesc)}"/>
<meta name="twitter:image" content="${esc(ogImage)}"/>
<title>${esc(ogTitle)}</title>
<meta name="description" id="metaDesc" content="${esc(ogDesc)}"/>`;

  html = html.replace(/<meta\s+property\s*=\s*["']og:[^"']*["'][^>]*\/?>/gi, '');
  html = html.replace(/<meta\s+name\s*=\s*["']twitter:[^"']*["'][^>]*\/?>/gi, '');
  html = html.replace(/<meta\s+name\s*=\s*["']description["'][^>]*\/?>/gi, '');
  html = html.replace(/<title>[^<]*<\/title>/gi, '');
  html = html.replace(/<head([^>]*)>/i, '<head$1>\n' + tags);

  return new Response(html, {
    headers: { ...Object.fromEntries(origin.headers), 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  });
}
