// netlify/functions/votes.js
// Community voting API — HONEST STUB.
//
// GET  /api/votes?contract=0x...        -> { contract, votes, target, activity }
// POST /api/votes  { contract }         -> { contract, votes, target, activity }
//
// ⚠️ This is an in-memory stub: counts reset when the function cold-starts and
// are NOT shared across regions. It exists so the UI works end-to-end. For a
// real, persistent, tamper-resistant vote count, replace getStore()/save()
// with your own backend or Netlify Blobs (https://docs.netlify.com/blobs/).
//
// It does NOT fabricate fake activity: "Recent activity" only shows votes that
// were actually cast against this endpoint.

const TARGET = parseInt(process.env.VOTE_TARGET || '5000', 10);
const mem = new Map(); // contract -> { votes, activity: [{who, when, ts}] }

function get(contract) {
  if (!mem.has(contract)) mem.set(contract, { votes: 0, activity: [] });
  return mem.get(contract);
}
function ago(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return Math.floor(s / 60) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  return Math.floor(s / 86400) + 'd ago';
}
function view(contract) {
  const s = get(contract);
  return {
    contract,
    votes: s.votes,
    target: TARGET,
    activity: s.activity.slice(-5).reverse().map((a) => ({ who: a.who, when: ago(a.ts) })),
  };
}

exports.handler = async (event) => {
  const method = event.httpMethod;
  let contract = '';

  if (method === 'GET') {
    contract = ((event.queryStringParameters || {}).contract || '').trim();
  } else if (method === 'POST') {
    try { contract = (JSON.parse(event.body || '{}').contract || '').trim(); } catch (_) {}
  } else {
    return json(405, { error: 'method not allowed' });
  }

  if (!contract) return json(400, { error: 'missing contract' });

  if (method === 'POST') {
    const s = get(contract);
    s.votes += 1;
    s.activity.push({ who: 'Someone', ts: Date.now() });
    // TODO: rate-limit / dedupe per user with your real backend.
  }

  return json(200, view(contract));
};

function json(code, obj) {
  return {
    statusCode: code,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    body: JSON.stringify(obj),
  };
}
