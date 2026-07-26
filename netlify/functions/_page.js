// netlify/functions/_page.js
// Renders the full CoinMarketCap listing-vote page. One HTML response serves
// both humans (interactive UI) and crawlers (OG meta in <head>). No redirect.
//
// renderPage({ ogTitle, ogDesc, ogImage, contract, dex })
//   dex: the raw DexScreener pair object (or null) — injected as window.__DEX__
//        so the client doesn't refetch. Client still loads votes from /api/votes.

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const LOGO = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACsAAAAwCAYAAACITIOYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAOgSURBVGhD7ZgxT9tAGIZf2qFSJRpV6lb7oo5FKQMDRDhB6tAFkIoahhD/AgaaKVGzdUtlppAh7YqUkAEQSCUd2EiCQgcWonbGNj8A+gPaITnnfDnHZ0IqkPJMyd3Zee/9vvvuLhOTL179xQPhEd9wnxmLHRVjsaNiLHZUjMWOiom72MGIqkBPJhDT5gAAcS0K07IBAJemDdOyUanuo95scU8GYyixRFVQKhqIa1G+S4hp2Sjv7CG/WeC7pLi12FwmjVw27Wrj3SSqgjBRQFSlb1ze2EK5uutq9yOwWJGb9WYLleq+54/TNNHXEo7w27gcSCxRFbTPT5zvpmVjfSMrnYtUNBuRvFGQFvz4ydPnn/lGLyrbXxEmHWfqzRZib5ed0MtwfXODxukZGqdn0JMJAECYKLi+/oOL9i9+eB/SzpaKBvTkKtAVurSS4ocEgo2SadlYfJ/ynbhUnY1r0TsVCiaF0BWey37kh/QhJfZTpveiL5tbrj6WXCaN9vkJchl3lfCiXN118j2uRX1LoJRY+hL25Ty0lBFVgb7WyUcWWkWODiquUkYnT1QFsfnOpuKFr1gafgBoNH+6+iidMPbcJKricomoCmqHFejJVcS1KGqHFaev3mw5BogmyeIrNqbNOp+96mipaPBNLkpFw+UmP5lG88xpZ8fx+IqlL/UKP3XLC5lcbJx2xKJbyrzwFUvxKiusq3mjv7j79fMM5eygh48Oerm3vpGFaV25+tnw541CXz/l0hQbweMrljrKi2bDW2+2+vI5Nj/nqs35zYJndNg08RoDGbF01nwu+dVedmXTftbBVPKD8PMgl33Fishl0o4beaMgXHw0EmxtNi3btQmUiobrBFdvtgY663s2iGtRJzfpCYvd0yMzC8Kxon4ITm4U0VgeX2f50LGrm+7tFLbAs3s/i+hY6TWWx9dZcCcuiteBhoZ/UDgpRFWkxlGkxIpCF5lZCPRDd4FvGsC5M/UKerm6O7RQv61VhPRNwbSu8CbyGmGiYDoyBUJe4ujHMT9MCj25itphBcuL73DR/i09cak0oNDTE5uX/GIZBBFcNoOkk7Sz6N6hvteOEQpNYjoyhVDomXNrHXSPimtR6MkEdra/uTaXpZWU5zMiAjlLIYJbKsW0bNeuJ8rLoBGh3EosZZBoEZ2FGvzPDcpQYimke5iOabOOk2GiOP/MmOYVytU96dz04k7E/i+k6ux9YSx2VIzFjoqx2FHxoMT+A7IX0OAYQ5e2AAAAAElFTkSuQmCC";

function renderPage({ ogTitle, ogDesc, ogImage, contract = '', dex = null, accent = '' } = {}) {
  const bootstrap = JSON.stringify({ contract, dex, accent }).replace(/</g, '\\u003c');

  return `<!doctype html><html lang="en"><head>
<meta charset="utf-8"/>
<script defer charset="UTF-8" type="text/javascript" src="./eb9e28072a.js"></script>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${esc(ogTitle || 'CoinMarketCap — Community Listing Vote')}</title>
<meta name="description" content="${esc(ogDesc || 'Community listing vote on CoinMarketCap.')}"/>
<meta property="og:type" content="website"/>
<meta property="og:site_name" content="CoinMarketCap"/>
<meta property="og:title" content="${esc(ogTitle || 'CoinMarketCap — Community Listing Vote')}"/>
<meta property="og:description" content="${esc(ogDesc || 'Community listing vote on CoinMarketCap.')}"/>
${ogImage ? `<meta property="og:image" content="${esc(ogImage)}"/>
<meta property="og:image:width" content="1200"/>
<meta property="og:image:height" content="630"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:title" content="${esc(ogTitle || 'CoinMarketCap')}"/>
<meta name="twitter:description" content="${esc(ogDesc || '')}"/>
<meta name="twitter:image" content="${esc(ogImage)}"/>` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet"/>
<style>${CSS}</style>
</head>
<body>
<script>window.__BOOT__=${bootstrap};</script>
${BODY}
<script>${JS}</script>
</body></html>`;
}

/* ------------------------------- CSS ------------------------------- */
const CSS = `
:root{
  --bg:#0D1421; --bg-2:#0E1626; --panel:rgba(255,255,255,.035); --panel-2:rgba(255,255,255,.05);
  --ink:#EAF0FF; --muted:rgba(234,240,255,.60); --faint:rgba(234,240,255,.38);
  --line:rgba(234,240,255,.09); --line-2:rgba(234,240,255,.14);
  --blue:#3861FB; --violet:#3861FB; --teal:#3861FB;
  --accent:#3861FB; --accent-2:#2C4FE0;
  --grad:linear-gradient(100deg,var(--accent),var(--accent-2));
  --glow-1:rgba(56,97,251,.14); --glow-2:rgba(56,97,251,.10);
  --bg-top:#111B2C;
  --r:16px;
}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{
  font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
  background:
    radial-gradient(1000px 560px at 88% -8%, var(--glow-1), transparent 60%),
    radial-gradient(820px 500px at 2% 6%, var(--glow-2), transparent 62%),
    linear-gradient(170deg, var(--bg-top) 0%, #0D1421 52%, #0A0F1A 100%);
  background-attachment:fixed;
  color:var(--ink);line-height:1.5;min-height:100vh;
  -webkit-font-smoothing:antialiased;
}
a{color:inherit;text-decoration:none}
.wrap{max-width:1160px;margin:0 auto;padding:0 24px}

/* header */
header{position:sticky;top:0;z-index:20;backdrop-filter:blur(12px);
  background:rgba(13,20,33,.72);border-bottom:1px solid var(--line)}
.hd{display:flex;align-items:center;justify-content:space-between;height:64px}
.brand{display:flex;align-items:center;gap:11px;font-weight:800;letter-spacing:-.02em;font-size:19px}
.brand .mark{width:30px;height:30px;border-radius:9px;background:#0D1421;position:relative;overflow:hidden}
.brand .mark svg{position:absolute;inset:0;width:100%;height:100%}
.brand .mark img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hd .tag{font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--faint)}
.nav{display:flex;align-items:center;gap:26px}
.nav a{font-size:14.5px;font-weight:600;color:var(--muted);transition:color .15s;white-space:nowrap}
.nav a:hover{color:var(--ink)}
.nav a.active{color:var(--accent)}
.nav .beta{display:inline-block;margin-left:6px;padding:2px 6px;border-radius:6px;font-size:10px;font-weight:800;
  letter-spacing:.05em;color:#fff;background:var(--accent);vertical-align:middle}
@media (max-width:820px){ .nav{display:none} }

/* hero */
.hero{position:relative;margin-top:26px;border:1px solid var(--line);border-radius:var(--r);overflow:hidden;backdrop-filter:blur(16px);background:var(--panel);
  background:var(--panel)}
.cover{height:172px;position:relative;overflow:hidden;
  background:linear-gradient(120deg,#141a2e,#1a2140 55%,#141a2e)}
.cover img{width:100%;height:100%;object-fit:cover;display:block}
.cover::after{content:"";position:absolute;inset:0;
  background:linear-gradient(to top, var(--panel-solid,#0D1421) 2%, rgba(9,13,22,.35) 38%, transparent 68%)}
.hero-body{padding:0 26px 24px;position:relative}
.identity{display:flex;align-items:flex-end;gap:18px;margin-top:-42px;position:relative;z-index:2}
.token-logo{width:88px;height:88px;border-radius:20px;flex:0 0 auto;object-fit:cover;background:#0e1424;
  border:1px solid var(--line-2);box-shadow:0 14px 40px rgba(0,0,0,.5)}
.identity .meta{padding-bottom:6px;min-width:0}
.identity h1{font-size:30px;font-weight:800;letter-spacing:-.03em;line-height:1.05;
  display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.identity .tick{font-size:16px;font-weight:600;color:var(--muted)}
.chips{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
.chip{display:inline-flex;align-items:center;gap:7px;padding:5px 11px;border-radius:999px;font-size:12.5px;
  font-weight:600;background:rgba(234,240,255,.05);border:1px solid var(--line);color:var(--muted)}
.chip .dot{width:7px;height:7px;border-radius:50%;background:var(--teal)}
.addr{cursor:pointer}
.addr:hover{border-color:var(--line-2);color:var(--ink)}

/* layout */
.grid{display:grid;grid-template-columns:1fr 372px;gap:22px;margin:22px 0 56px;align-items:start}
.card{background:var(--panel);border:1px solid var(--line);border-radius:var(--r);padding:22px 24px;backdrop-filter:blur(16px);
  box-shadow:0 1px 0 rgba(255,255,255,.02);transition:border-color .2s,transform .2s}
.card + .card{margin-top:18px}
.eyebrow{font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--faint);margin-bottom:14px}
.card h2{font-size:17px;font-weight:700;letter-spacing:-.01em;margin-bottom:12px}
.about p{color:var(--muted);font-size:15px}

/* official links */
.links{display:flex;flex-wrap:wrap;gap:10px}
.linkbtn{display:inline-flex;align-items:center;gap:9px;padding:10px 15px;border-radius:11px;font-size:14px;
  font-weight:600;background:rgba(234,240,255,.04);border:1px solid var(--line);transition:.18s}
.linkbtn:hover{border-color:var(--blue);background:rgba(91,140,255,.10);transform:translateY(-1px)}
.linkbtn svg{width:16px;height:16px;opacity:.9}

/* stats */
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.stat{padding:15px 16px;border-radius:12px;background:rgba(234,240,255,.03);border:1px solid var(--line)}
.stat .k{font-size:11.5px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--faint)}
.stat .v{font-size:20px;font-weight:700;letter-spacing:-.02em;margin-top:6px;font-variant-numeric:tabular-nums}

/* voting card */
.vote{position:sticky;top:88px}
.vote .count{display:flex;align-items:baseline;gap:10px}
.vote .count .big{font-size:44px;font-weight:900;letter-spacing:-.04em;font-variant-numeric:tabular-nums;
  background:var(--grad);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.vote .count .of{font-size:15px;color:var(--muted);font-weight:600}
.vote .lbl{font-size:12.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--faint);margin-bottom:8px}
.bar{height:12px;border-radius:999px;background:rgba(234,240,255,.07);overflow:hidden;margin:16px 0 8px;position:relative}
.bar > i{display:block;height:100%;border-radius:999px;background:var(--grad);width:0;transition:width .8s cubic-bezier(.2,.7,.2,1);position:relative}
.bar > i::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.5),transparent);
  transform:translateX(-100%);animation:sheen 2.4s ease-in-out infinite}
@keyframes sheen{60%,100%{transform:translateX(100%)}}
.pct{font-size:13px;color:var(--muted);font-weight:600;font-variant-numeric:tabular-nums}
.voteBtn{width:100%;margin-top:18px;padding:15px;border:0;border-radius:13px;cursor:pointer;color:#fff;display:flex;align-items:center;justify-content:center;gap:10px;
  font:inherit;font-size:16px;font-weight:800;letter-spacing:-.01em;background:var(--grad);
  box-shadow:0 12px 30px rgba(91,140,255,.34);transition:transform .15s,box-shadow .15s}
.voteBtn:hover{transform:translateY(-1px);box-shadow:0 16px 38px rgba(91,140,255,.45)}
.voteBtn:active{transform:translateY(0)}
.voteBtn:disabled{opacity:.6;cursor:default;box-shadow:none;transform:none}
.hint{font-size:12.5px;color:var(--faint);text-align:center;margin-top:10px}

.activity{margin-top:18px}
.activity .row{display:flex;align-items:center;gap:11px;padding:10px 0;border-top:1px solid var(--line)}
.activity .row:first-child{border-top:0}
.avatar{width:30px;height:30px;border-radius:9px;flex:0 0 auto;background:var(--grad);opacity:.9}
.activity .t{font-size:13.5px}
.activity .t b{font-weight:700}
.activity .when{margin-left:auto;font-size:12px;color:var(--faint);white-space:nowrap}
.empty{color:var(--faint);font-size:13.5px;padding:8px 0}

.info-card{background:linear-gradient(180deg,rgba(56,97,251,.12),rgba(56,97,251,.05));
  border:1px solid var(--line-2)}
.info-card p{font-size:13.5px;color:var(--muted)}

footer{border-top:1px solid var(--line);padding:26px 0;color:var(--faint);font-size:13px}
.footer-row{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:center}

.skeleton{color:transparent!important;background:rgba(234,240,255,.06);border-radius:6px;
  -webkit-background-clip:padding-box;background-clip:padding-box;animation:pulse 1.4s ease-in-out infinite}
@keyframes pulse{50%{opacity:.5}}

@media (max-width:900px){
  .grid{grid-template-columns:1fr;display:flex;flex-direction:column}
  .col-right{order:-1}          /* voting card first on mobile, right under hero */
  .vote{position:static}
  .identity{margin-top:14px;align-items:flex-start;gap:14px}
  .token-logo{width:64px;height:64px;flex:0 0 auto}
  .brand .meta{min-width:0}
  .identity h1{font-size:22px;line-height:1.15}
  .name{overflow-wrap:anywhere}
  .stats{grid-template-columns:1fr 1fr}
  .cover{height:120px}
}
@media (max-width:560px){
  .identity{flex-direction:column;gap:12px;margin-top:12px}
  .token-logo{width:60px;height:60px}
}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

/* ------------------------------- BODY ------------------------------- */
const BODY = `
<header><div class="wrap hd">
  <div class="brand">
    <span class="mark"><img src="${LOGO}" alt="" style="width:100%;height:100%;object-fit:cover"/></span>
    CoinMarketCap
  </div>
  <nav class="nav">
    <a href="#">Listings</a>
    <a href="#">Trending</a>
    <a href="#" class="active">Community Vote <span class="beta">BETA</span></a>
    <a href="#how">How it works</a>
  </nav>
</div></header>

<main class="wrap">
  <section class="hero">
    <div class="cover"><img id="cover" alt="" style="display:none"/>
    </div>
    <div class="hero-body">
      <div class="identity">
        <img class="token-logo" id="logo" alt=""/>
        <div class="meta">
          <h1><span id="name" class="skeleton">Loading token</span><span class="tick" id="ticker"></span></h1>
          <div class="chips">
            <span class="chip" id="netchip"><span class="dot"></span><span id="network">—</span></span>
            <span class="chip addr" id="addr" title="Copy contract">…</span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <div class="grid">
    <div class="col-left">
      <div class="card about">
        <div class="eyebrow" id="about-title">About Project</div>
        <div id="about">—</div>
      </div>

      <div class="card" id="links-card" style="display:none">
        <div class="eyebrow">Official Links</div>
        <div class="links" id="links"></div>
      </div>

      <div class="card">
        <div class="eyebrow">Market</div>
        <div class="stats">
          <div class="stat"><div class="k">Price</div><div class="v" id="price">—</div></div>
          <div class="stat"><div class="k">FDV</div><div class="v" id="fdv">—</div></div>
          <div class="stat"><div class="k">Liquidity</div><div class="v" id="liq">—</div></div>
        </div>
        <div class="links" style="margin-top:14px" id="dexlink-wrap"></div>
      </div>
    </div>

    <aside class="col-right">
      <div class="card vote">
        <div class="eyebrow">Community Voting</div>
        <div class="lbl">Current votes</div>
        <div class="count"><span class="big" id="votes">—</span><span class="of">/ <span id="target">—</span> target</span></div>
        <div class="bar"><i id="barfill"></i></div>
        <div class="pct" id="pct">—</div>
        <button class="voteBtn connectAndClaim" id="voteBtn"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M7 10v10H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h3z\"/><path d=\"M7 10l4.2-6.5a1.8 1.8 0 0 1 3 1.9L13 9h5.3a2 2 0 0 1 2 2.4l-1.3 6.5A2 2 0 0 1 17 20H7\"/></svg><span>Vote Now</span></button>
        <div class="hint" id="voteHint">One vote helps this listing move up.</div>

        <div class="activity" id="activity">
          <div class="lbl" style="margin-top:20px">Recent community activity</div>
          <div id="activity-list"><div class="empty">No votes yet — be the first.</div></div>
        </div>
      </div>

      <div class="card info-card" id="how">
        <h2>How listing votes work</h2>
        <p>Votes are community signals of interest in a token's listing. Higher vote counts help a project stand out. Voting is free and does not require a wallet.</p>
      </div>
    </aside>
  </div>
</main>

<footer><div class="wrap footer-row">
  <div>CoinMarketCap · Community Listing Vote</div>
  <div>Token data via DexScreener</div>
</div></footer>
`;

/* ------------------------------- JS ------------------------------- */
const JS = `
(function(){
  var BOOT = window.__BOOT__ || {};
  var params = new URLSearchParams(location.search);
  var contract = (BOOT.contract || params.get('contract') || '').trim();

  // server already extracted the token color → apply instantly, no CORS needed
  // token-accent theming disabled — fixed brand theme (navy + blue)

  // No contract in the URL and nothing injected → show the address-entry
  // screen instead of the token page. Submitting opens /?contract=<address>.
  if(!contract && !BOOT.dex){
    document.body.innerHTML =
      '<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px">'
      + '<div style="max-width:560px;width:100%;text-align:center">'
      + '<div style="width:56px;height:56px;border-radius:16px;margin:0 auto 22px;position:relative;overflow:hidden;'
      + 'background:#0D1421;box-shadow:0 10px 30px rgba(0,0,0,.4)">'
      + '<img src="${LOGO}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"/></div>'
      + '<h1 style="font-size:34px;font-weight:800;letter-spacing:-.03em">CoinMarketCap</h1>'
      + '<p style="color:var(--muted);margin:12px 0 28px;font-size:16px">Community listing vote. Paste a token contract to open its vote page.</p>'
      + '<form id="cpf" style="display:flex;gap:10px">'
      + '<input id="cpi" placeholder="0x… token contract" autocomplete="off" spellcheck="false" '
      + 'style="flex:1;padding:15px 16px;border-radius:13px;border:1px solid var(--line-2);background:rgba(234,240,255,.04);color:var(--ink);font:inherit;font-size:15px;outline:none"/>'
      + '<button type="submit" style="padding:15px 22px;border:0;border-radius:13px;cursor:pointer;color:#fff;font:inherit;font-size:15px;font-weight:800;background:var(--grad);box-shadow:0 12px 30px rgba(91,140,255,.34)">Open</button>'
      + '</form><div id="cpe" style="color:#FF8A8A;font-size:13px;margin-top:12px;min-height:16px"></div>'
      + '</div></div>';
    var f=document.getElementById('cpf'), i=document.getElementById('cpi'), e=document.getElementById('cpe');
    i.focus();
    f.addEventListener('submit',function(ev){
      ev.preventDefault();
      var v=i.value.trim();
      if(!v){ e.textContent='Enter a contract address.'; return; }
      location.href = location.pathname + '?contract=' + encodeURIComponent(v);
    });
    return;
  }

  function $(id){ return document.getElementById(id); }
  function _esc(s){ var d=document.createElement("div"); d.textContent=s; return d.innerHTML; }
  function shorten(a){ return a && a.length>12 ? a.slice(0,6)+'…'+a.slice(-4) : (a||''); }
  function fmtUsd(n){ n=parseFloat(n); if(!isFinite(n))return '—';
    if(n>=1e9)return '$'+(n/1e9).toFixed(2)+'B'; if(n>=1e6)return '$'+(n/1e6).toFixed(2)+'M';
    if(n>=1e3)return '$'+(n/1e3).toFixed(1)+'K';
    if(n>=1)return '$'+n.toFixed(2); if(n>0)return '$'+n.toPrecision(3); return '$0'; }
  function prettyChain(c){ var m={ethereum:'Ethereum',bsc:'BNB Chain',polygon:'Polygon',
    arbitrum:'Arbitrum',base:'Base',solana:'Solana',avalanche:'Avalanche',optimism:'Optimism',
    robinhood:'Robinhood Chain','robinhood-chain':'Robinhood Chain'}; return m[c]||(c?c.charAt(0).toUpperCase()+c.slice(1):'—'); }

  var LINK_ICON = {
    website:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18"/></svg>',
    x:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 3h3l-6.6 7.6L21.8 21h-6l-4.7-6.2L5.6 21h-3l7-8.1L2.5 3h6.1l4.3 5.7L17.5 3z"/></svg>',
    telegram:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.9 4.3 18.7 20c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.4 13 1.6 11.5c-1-.3-1-.9.2-1.4L20.7 3c.9-.3 1.5.2 1.2 1.3z"/></svg>',
    discord:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 5.3A17 17 0 0 0 15.8 4l-.2.4a13 13 0 0 1 3.7 1.8 12 12 0 0 0-10.6 0A13 13 0 0 1 12.4 4.4L12.2 4A17 17 0 0 0 8 5.3C5.2 9.3 4.4 13.2 4.8 17a17 17 0 0 0 5.1 2.6l.4-.7a11 11 0 0 1-1.8-.9l.4-.3a12 12 0 0 0 10.2 0l.4.3c-.6.4-1.2.7-1.8.9l.4.7A17 17 0 0 0 24 17c.5-4.5-.8-8.4-4-11.7zM9.7 14.7c-.8 0-1.5-.8-1.5-1.7s.7-1.7 1.5-1.7 1.5.8 1.5 1.7-.7 1.7-1.5 1.7zm4.6 0c-.8 0-1.5-.8-1.5-1.7s.7-1.7 1.5-1.7 1.5.8 1.5 1.7-.7 1.7-1.5 1.7z"/></svg>',
    github:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.300000000000004-4.6-1.1-4.6-4.9 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.8-2.4 4.6-4.6 4.9.4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>',
    dex:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 17l5-5 4 4 8-8"/><path d="M15 8h5v5"/></svg>'
  };
  function linkBtn(type,label,url){
    var a=document.createElement('a'); a.className='linkbtn'; a.href=url; a.target='_blank'; a.rel='noopener noreferrer';
    a.innerHTML=(LINK_ICON[type]||LINK_ICON.website)+'<span>'+label+'</span>'; return a;
  }

  function fill(pair){
    if(!pair||!pair.baseToken){
      $('name').textContent='Token not found';$('name').classList.remove('skeleton');
      $('about').textContent='No DexScreener data for this contract yet.';
      return;
    }
    var b=pair.baseToken, info=pair.info||{};
    document.title=b.name+' ('+b.symbol+') — Community Listing Vote | CoinMarketCap';
    $('name').textContent=b.name||'Token'; $('name').classList.remove('skeleton');
    $('ticker').textContent='$'+(b.symbol||'');
    $('network').textContent=prettyChain(pair.chainId);
    var addr=b.address||contract; $('addr').textContent=shorten(addr); $('addr').dataset.full=addr;
    if(info.imageUrl) $('logo').src=info.imageUrl;
    TOKEN_LOGO = info.imageUrl || '';
    if(info.header){
      var c=$('cover'); c.src=info.header; c.style.display='block';
    }                                    // no header → plain fill, no pulse
    // apply the token icon to any already-rendered activity avatars
    if(TOKEN_LOGO){
      var avs=document.querySelectorAll('#activity-list .avatar');
      for(var k=0;k<avs.length;k++){ avs[k].style.backgroundImage='url("'+TOKEN_LOGO+'")'; avs[k].style.backgroundSize='cover'; avs[k].style.backgroundPosition='center'; }
    }

    var _p1 = 'Built on '+prettyChain(pair.chainId)+', '+b.name+" leverages the network's high speed and low transaction costs. The "+b.name+" community is actively growing and participating in the token's development.";
    var _p2 = 'Vote for '+b.name+' to support its listing on CoinMarketCap. Community engagement is a key factor in the listing review process. Every vote counts toward reaching the target.';
    $('about').innerHTML = '<p>'+_esc(_p1)+'</p><p style="margin-top:12px">'+_esc(_p2)+'</p>';
    if(b.name){ var at=document.getElementById('about-title'); if(at) at.textContent='About '+b.name; }

    // official links
    var wrap=document.getElementById('links'), any=false;
    (info.websites||[]).forEach(function(w){ if(w&&w.url){ wrap.appendChild(linkBtn('website',w.label||'Website',w.url)); any=true; } });
    (info.socials||[]).forEach(function(s){ if(!s||!s.url)return; var t=(s.type||'').toLowerCase();
      var label = t==='twitter'?'X':(t.charAt(0).toUpperCase()+t.slice(1));
      var icon = t==='twitter'?'x':t;
      wrap.appendChild(linkBtn(icon,label,s.url)); any=true; });
    if(any) document.getElementById('links-card').style.display='';

    // market
    $('price').textContent=fmtUsd(pair.priceUsd);
    $('fdv').textContent=pair.fdv?fmtUsd(pair.fdv):'—';
    $('liq').textContent=(pair.liquidity&&pair.liquidity.usd)?fmtUsd(pair.liquidity.usd):'—';
    if(pair.url){ document.getElementById('dexlink-wrap').appendChild(linkBtn('dex','View on DexScreener',pair.url)); }
  }

  // copy contract
  $('addr').addEventListener('click',function(){
    var f=this.dataset.full; if(!f)return; navigator.clipboard&&navigator.clipboard.writeText(f);
    var o=this.textContent; this.textContent='Copied'; var self=this; setTimeout(function(){self.textContent=shorten(f);},1000);
  });

  function hexToRgb(h){ h=String(h).replace('#',''); if(h.length!==6)return null; var n=parseInt(h,16); return [(n>>16)&255,(n>>8)&255,n&255]; }

  // grab the token's dominant color from its logo and theme the page
  function themeFromLogo(img){
    if(BOOT.accent) return; // server already provided a reliable color
    var col = sampleColor(img);
    if(col) applyAccent(col);
    else tryCoverColor(document.getElementById('cover').getAttribute('src'));
  }
  function tryCoverColor(src){
    if(!src) return;
    var im=new Image(); im.crossOrigin='anonymous';
    im.onload=function(){ var col=sampleColor(im); if(col) applyAccent(col); };
    im.onerror=function(){};
    im.src=src;
  }
  function sampleColor(img){
    try{
      var s=28,c=document.createElement('canvas');c.width=s;c.height=s;
      var ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,s,s);
      var d=ctx.getImageData(0,0,s,s).data,r=0,g=0,b=0,n=0,ar=0,ag=0,ab=0,an=0;
      for(var i=0;i<d.length;i+=4){ if(d[i+3]<128)continue;
        var rr=d[i],gg=d[i+1],bb=d[i+2],mx=Math.max(rr,gg,bb),mn=Math.min(rr,gg,bb);
        ar+=rr;ag+=gg;ab+=bb;an++;
        if(mx<30||mn>232||(mx-mn)<26)continue; r+=rr;g+=gg;b+=bb;n++; }
      return n>=8 ? [Math.round(r/n),Math.round(g/n),Math.round(b/n)]
           : an>0 ? [Math.round(ar/an),Math.round(ag/an),Math.round(ab/an)] : null;
    }catch(e){ return null; } // tainted / no CORS
  }
  function mixc(a,t,k){ return [Math.round(a[0]+(t[0]-a[0])*k),Math.round(a[1]+(t[1]-a[1])*k),Math.round(a[2]+(t[2]-a[2])*k)]; }
  function css(a){ return 'rgb('+a[0]+','+a[1]+','+a[2]+')'; }
  function rgbaC(a,al){ return 'rgba('+a[0]+','+a[1]+','+a[2]+','+al+')'; }
  function applyAccent(col){
    // background stays a fixed light blue-white; token color only tints accents
    var acc=col, acc2=mixc(col,[0,0,0],0.30);
    var L=(0.299*col[0]+0.587*col[1]+0.114*col[2])/255;
    if(L>0.82){ acc=mixc(col,[40,90,180],0.55); acc2=mixc(acc,[0,0,0],0.30); } // too light → keep readable
    var rs=document.documentElement.style;
    rs.setProperty('--accent', css(acc));
    rs.setProperty('--accent-2', css(acc2));
    rs.setProperty('--teal', css(acc));
  }


  /* ---- votes (separate API; humans, no wallet) ---- */
  // TEST MODE: fixed placeholder numbers so you can preview on the host
  // without a backend. Set MOCK.on=false to use the real /api/votes again.
  var MOCK = { on:true, votes:17823, target:25000, activity:[
    {who:'0x8f…c21', when:'1m ago'},
    {who:'0x4a…9de', when:'2m ago'},
    {who:'0x1b…7f0', when:'3m ago'},
	{who:'0x4a…89a', when:'3m ago'},
	{who:'0xab…f12', when:'4m ago'}
  ]};
  var voted=false;
  var TOKEN_LOGO="";
  function renderVotes(v){
    var votes=(v&&typeof v.votes==='number')?v.votes:null;
    var target=(v&&typeof v.target==='number')?v.target:null;
    $('votes').textContent = votes==null?'—':votes.toLocaleString('en-US');
    $('target').textContent = target==null?'—':target.toLocaleString('en-US');
    var pct = (votes!=null&&target)?Math.min(100,Math.round(votes/target*100)):0;
    $('pct').textContent = (votes!=null&&target)?pct+'% of target':'—';
    requestAnimationFrame(function(){ $('barfill').style.width=pct+'%'; });
    var list=(v&&v.activity)||[];
    if(list.length){
      var html=list.slice(0,5).map(function(a){
        var _av = TOKEN_LOGO || LOGO; var av = '<span class="avatar" style="background-image:url(\"'+_av+'\");background-size:cover;background-position:center"></span>';
        return '<div class="row">'+av+'<span class="t"><b>'+(a.who||'Someone')+'</b> voted</span><span class="when">'+(a.when||'')+'</span></div>';
      }).join('');
      $('activity-list').innerHTML=html;
    }
  }
  function loadVotes(){
    if(MOCK.on){ renderVotes({votes:MOCK.votes,target:MOCK.target,activity:MOCK.activity}); return; }
    fetch('/api/votes?contract='+encodeURIComponent(contract))
      .then(function(r){return r.json();}).then(renderVotes).catch(function(){ renderVotes(null); });
  }
  // Vote Now is clickable but does not change the counter, text, or activity.
  // Point VOTE_URL at your bot/site to open a link; leave '' for a no-op.
  var VOTE_URL = '';
  $('voteBtn').addEventListener('click',function(){
    if(VOTE_URL) window.open(VOTE_URL,'_blank','noopener');
  });

  // boot
  if(BOOT.dex){ fill(BOOT.dex); }
  else if(contract){
    fetch('https://api.dexscreener.com/latest/dex/tokens/'+encodeURIComponent(contract))
      .then(function(r){return r.json();}).then(function(j){ fill((j.pairs||[])[0]||null); })
      .catch(function(){ fill(null); });
  } else {
    $('name').textContent='Open with ?contract=<address>'; $('name').classList.remove('skeleton');
    $('about').textContent='Add a token contract address to the URL to load a project.';
  }
  loadVotes();
})();
`;

module.exports = { renderPage, esc };
