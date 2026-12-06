// Phase 2: local proxy from the prototype to Swiggy Food MCP. Node 18+, no dependencies.
//   node server.js          then open http://localhost:3000 and use "Sign in for live Swiggy data"
//   node server.js --check  runs the self-check and exits
// Hosting: set PUBLIC_URL to the site's https origin (and PORT if the host does not).
// Swiggy must first allowlist <PUBLIC_URL>/callback as a redirect URI (see README).
// Protocol, auth and tool shapes follow https://mcp.swiggy.com/builders/docs (checked 2026-12-06).
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_URL = process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL; // Render sets the second one itself
const HOSTED = Boolean(PUBLIC_URL);
const ORIGIN = (PUBLIC_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
const REDIRECT = `${ORIGIN}/callback`;
const SWIGGY = 'https://mcp.swiggy.com';
const SESSION_FILE = path.join(__dirname, '.swiggy-session.json'); // local runs only; holds tokens: never commit or share
const STATIC = { '/': ['index.html', 'text/html; charset=utf-8'], '/assets/swiggy-food.png': ['assets/swiggy-food.png', 'image/png'] };

// The only tools this server will call. place_food_order is absent on purpose:
// it places a real order.
const ALLOWED = new Set(['get_addresses', 'search_menu', 'update_food_cart', 'get_food_cart']);

class NeedsLogin extends Error {}

// One Swiggy sign-in per visitor, keyed by a cookie.
// ponytail: sessions live in this process's memory (plus a file when run locally), so a
// hosted restart signs everyone out and it must run as ONE instance. Move to a shared
// store (Redis, a DB) before scaling past that.
let store = { client_id: null, sessions: {} }; // sessions[sid] = { access_token, refresh_token, addressId, pending }
if (!HOSTED) {
  try { store = { ...store, ...JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8')) }; store.sessions ??= {}; } catch { /* first run */ }
}
function persist() {
  if (!HOSTED) fs.writeFileSync(SESSION_FILE, JSON.stringify(store), { mode: 0o600 });
}

const cookieSid = (req) => /(?:^|;\s*)sid=([\w-]{20,})/.exec(req.headers.cookie ?? '')?.[1];
const sessionFor = (req) => store.sessions[cookieSid(req)] ?? null;

// Only /login creates a session, so anonymous visitors and bots cost no memory.
function startSession(req, res) {
  let session = sessionFor(req);
  if (!session) {
    const sid = crypto.randomBytes(24).toString('base64url');
    // A token file written by the earlier single-user version is adopted once, locally.
    session = store.sessions[sid] = store.access_token ? { access_token: store.access_token, refresh_token: store.refresh_token } : {};
    delete store.access_token; delete store.refresh_token;
    persist();
    res.setHeader('Set-Cookie', `sid=${sid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${ORIGIN.startsWith('https') ? '; Secure' : ''}`);
  }
  return session;
}

async function postJson(url, body, headers = {}) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { /* not JSON */ }
  return { status: res.status, json, text, retryAfter: res.headers.get('retry-after') };
}

// ---- OAuth 2.1 with PKCE ----

const challengeFor = (verifier) => crypto.createHash('sha256').update(verifier).digest('base64url');

async function loginUrl(session) {
  if (!store.client_id) {
    // Dynamic Client Registration (RFC 7591). The docs name the endpoint but not the
    // body, so this is the standard public-client shape.
    const r = await postJson(`${SWIGGY}/auth/register`, {
      client_name: 'Campus Mode prototype',
      redirect_uris: [REDIRECT],
      grant_types: ['authorization_code', 'refresh_token'],
      response_types: ['code'],
      token_endpoint_auth_method: 'none',
    });
    if (!r.json?.client_id) throw new Error(`Client registration failed (${r.status}): ${r.text.slice(0, 200)}`);
    store.client_id = r.json.client_id;
    persist();
  }
  session.pending = { verifier: crypto.randomBytes(32).toString('base64url'), state: crypto.randomBytes(16).toString('base64url') };
  return `${SWIGGY}/auth/authorize?` + new URLSearchParams({
    response_type: 'code',
    client_id: store.client_id,
    redirect_uri: REDIRECT,
    code_challenge: challengeFor(session.pending.verifier),
    code_challenge_method: 'S256',
    state: session.pending.state,
    scope: 'mcp:tools',
  });
}

async function fetchToken(session, grant) {
  const r = await postJson(`${SWIGGY}/auth/token`, { ...grant, client_id: store.client_id });
  if (!r.json?.access_token) throw new NeedsLogin(`Token request failed (${r.status})`);
  session.access_token = r.json.access_token;
  session.refresh_token = r.json.refresh_token ?? session.refresh_token;
  persist();
}

// ---- Swiggy Food MCP (stateless JSON-RPC over HTTP) ----

async function callTool(session, name, args, retried = false) {
  if (!ALLOWED.has(name)) throw new Error(`Tool not allowed: ${name}`);
  if (!session.access_token) throw new NeedsLogin();
  const r = await postJson(`${SWIGGY}/food`,
    { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } },
    { Authorization: `Bearer ${session.access_token}`, Accept: 'application/json, text/event-stream' });

  if (r.status === 401 || r.json?.error?.code === -32001) {
    if (retried || !session.refresh_token) throw new NeedsLogin();
    await fetchToken(session, { grant_type: 'refresh_token', refresh_token: session.refresh_token });
    return callTool(session, name, args, true);
  }
  // ponytail: no backoff on 429 / 5xx; the page falls back to sample data.
  // Add Retry-After handling and a per-visitor rate limit before real traffic.
  if (r.json?.error) throw new Error(`${r.json.error.message ?? 'Swiggy error'}${r.retryAfter ? ` (retry after ${r.retryAfter}s)` : ''}`);

  const result = r.json?.result;
  const data = result?.structuredContent;
  if (!result || result.isError || data?.success === false || !data) {
    throw new Error(data?.error?.message ?? result?.content?.[0]?.text ?? `Swiggy call failed (${r.status})`);
  }
  return data;
}

// One get_addresses per sign-in, as the rate-limit page asks.
async function getAddressId(session) {
  if (!session.addressId) {
    const { addresses = [], resolution = {} } = await callTool(session, 'get_addresses', {});
    session.addressId = resolution.defaultAddressId ?? addresses[0]?.id;
    if (!session.addressId) throw new Error('This Swiggy account has no saved address. Add one in the Swiggy app first.');
  }
  return session.addressId;
}

// Live dishes for the "normal menu" list. Dishes with variants are skipped so one
// tap can add them without a customisation step.
async function liveMenu(session, query) {
  const { items = [] } = await callTool(session, 'search_menu', { addressId: await getAddressId(session), query });
  return items
    .filter((i) => i.inStock && !i.hasVariants && i.menu_item_id && i.restaurant_id)
    .slice(0, 3)
    .map((i) => ({ menuItemId: i.menu_item_id, name: i.name, price: i.price, isVeg: Boolean(i.isVeg), restaurantId: i.restaurant_id, restaurantName: i.restaurant_name }));
}

// Puts one dish in the signed-in user's REAL Swiggy cart and reads the bill back.
async function liveBill(session, { restaurantId, restaurantName, menuItemId }) {
  const address = await getAddressId(session);
  await callTool(session, 'update_food_cart', { addressId: address, restaurantId, restaurantName, cartItems: [{ menu_item_id: menuItemId, quantity: 1 }] });
  const cart = (await callTool(session, 'get_food_cart', { addressId: address, restaurantName })).data ?? {};
  if (!cart.pricing) throw new Error('Swiggy returned a cart without pricing.');
  return {
    restaurant: cart.restaurant?.name ?? restaurantName,
    subtitle: cart.restaurant?.deliverySubtitle ?? '',
    items: (cart.items ?? []).map((i) => ({ name: i.name, quantity: i.quantity, total: i.total })),
    pricing: cart.pricing, // item_total, delivery_charge, taxes_and_charges, to_pay
  };
}

// ---- HTTP ----

function send(res, status, body, headers = {}) {
  const json = typeof body !== 'string' && !Buffer.isBuffer(body);
  res.writeHead(status, { 'Content-Type': json ? 'application/json' : 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(json ? JSON.stringify(body) : body);
}

async function readJson(req) {
  // A JSON content type forces a CORS preflight, so other sites cannot post here.
  if (!/^application\/json/.test(req.headers['content-type'] ?? '')) throw new Error('Expected application/json');
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 10_000) throw new Error('Body too large');
  }
  return JSON.parse(raw);
}

async function handle(req, res) {
  const url = new URL(req.url, ORIGIN);
  const route = `${req.method} ${url.pathname}`;

  if (req.method === 'GET' && STATIC[url.pathname]) {
    const [file, type] = STATIC[url.pathname];
    return send(res, 200, fs.readFileSync(path.join(__dirname, file)), { 'Content-Type': type });
  }
  if (route === 'GET /login') {
    const started = startSession(req, res);
    // An adopted local sign-in is already valid: skip Swiggy's sign-in page.
    return send(res, 302, '', { Location: started.access_token ? '/#home' : await loginUrl(started) });
  }
  const session = sessionFor(req);
  if (!session) {
    if (url.pathname.startsWith('/api/')) throw new NeedsLogin();
    return send(res, route === 'GET /logout' ? 302 : 404, '', { Location: '/#home' });
  }
  if (route === 'GET /logout') {
    Object.keys(session).forEach((k) => delete session[k]);
    persist();
    return send(res, 302, '', { Location: '/#home' });
  }
  if (route === 'GET /callback') {
    const { pending } = session;
    const ok = pending && url.searchParams.get('state') === pending.state && url.searchParams.get('code');
    if (!ok) return send(res, 400, 'Sign-in failed or was cancelled. <a href="/login">Try again</a>');
    session.pending = null;
    await fetchToken(session, { grant_type: 'authorization_code', code: url.searchParams.get('code'), code_verifier: pending.verifier, redirect_uri: REDIRECT });
    return send(res, 302, '', { Location: '/#home' });
  }
  if (route === 'GET /api/menu') return send(res, 200, { dishes: await liveMenu(session, (url.searchParams.get('q') || 'thali').slice(0, 60)) });
  if (route === 'POST /api/bill') {
    const { restaurantId, restaurantName, menuItemId } = await readJson(req);
    if (![restaurantId, restaurantName, menuItemId].every((v) => typeof v === 'string' && v)) return send(res, 400, { error: 'Missing dish' });
    return send(res, 200, await liveBill(session, { restaurantId, restaurantName, menuItemId }));
  }
  return send(res, 404, { error: 'Not found' });
}

function check() {
  // PKCE vector from RFC 7636, appendix B.
  assert.strictEqual(challengeFor('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'), 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM');
  return callTool({ access_token: 'x' }, 'place_food_order', {}).then(
    () => { throw new Error('place_food_order must be refused'); },
    (e) => { assert.match(e.message, /not allowed/); console.log('ok'); });
}

if (process.argv[2] === '--check') {
  check().catch((e) => { console.error(e); process.exit(1); });
} else {
  http.createServer((req, res) => {
    handle(req, res).catch((e) => {
      if (e instanceof NeedsLogin) return send(res, 401, { error: 'login' });
      console.error(e.message);
      send(res, 502, { error: e.message });
    });
  // Local runs stay on localhost only; a hosted run must accept outside connections.
  }).listen(PORT, HOSTED ? '0.0.0.0' : '127.0.0.1', () => console.log(`Campus Mode prototype on ${ORIGIN}`));
}
