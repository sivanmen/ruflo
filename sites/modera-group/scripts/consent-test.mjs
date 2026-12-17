#!/usr/bin/env node
/**
 * Consent gating test for Google Tag Manager / Analytics (headless Chromium via Playwright).
 *
 *   npm run build && npm run test:consent            # against ./dist, Google stubbed
 *   npm run test:consent -- --base https://modera-group.com   # against the live site, real Google
 *
 * Cases:
 *   1. No choice yet  : no GTM/GA request and no _ga cookie on several pages.
 *   2. Declined       : after "Reject", nothing from Google loads across further page loads.
 *   3. Accepted       : both containers load, Consent Mode v2 "default" (all denied) is queued
 *                       before the "update" and before gtm.js; still true after a reload.
 *   4. Withdrawn      : after Accept → Reject, Google cookies are deleted and GTM stops loading.
 *
 * Locally, Google hosts are answered by a stub that sets a _ga cookie the moment it runs, so any
 * script that slips through before consent shows up as a cookie as well as a request.
 * Requires the `playwright` package (preinstalled in most CI images; otherwise `npm i -D playwright`).
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const CONTAINERS = ['GTM-TDX9Z9HT', 'GTM-PFFK2R8T'];
const GOOGLE_TAGS = /(googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net|googleadservices\.com|googlesyndication\.com)/;
const TRACKING_COOKIE = /^(_ga|_gid|_gat|_gcl|_gac)/;
const PAGES = ['/en/', '/en/about/', '/en/contact/', '/de/services/'];

const argBase = process.argv.indexOf('--base');
const LIVE = argBase > -1 ? process.argv[argBase + 1].replace(/\/$/, '') : null;

/* ---------- local static server for ./dist ---------- */
async function startServer() {
  const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
  const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' };
  const server = createServer(async (req, res) => {
    let file = normalize(join(DIST, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
    if (!file.startsWith(DIST)) { res.writeHead(403).end(); return; }
    try {
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
      res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' }).end(await readFile(file));
    } catch { res.writeHead(404).end('Not found'); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { server, base: `http://127.0.0.1:${server.address().port}` };
}

const STUB = `(function(){var d=new Date(Date.now()+864e5).toUTCString();document.cookie='_ga=GA1.1.stub.'+Date.now()+'; expires='+d+'; path=/';window.__gtmStubRan=(window.__gtmStubRan||0)+1;})();`;

/* ---------- helpers ---------- */
let failures = 0;
const ok = (cond, msg) => { console.log(`  ${cond ? '✓' : '✗'} ${msg}`); if (!cond) failures++; };

async function newContext(browser, base) {
  const ctx = await browser.newContext();
  const hits = [];
  ctx.on('request', (r) => { if (GOOGLE_TAGS.test(r.url())) hits.push(r.url()); });
  if (!LIVE) {
    // Offline: stub Google tag hosts, refuse every other third party so tests are deterministic.
    await ctx.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base)) return route.continue();
      if (GOOGLE_TAGS.test(url)) return route.fulfill({ status: 200, contentType: 'text/javascript', body: STUB });
      return route.abort();
    });
  }
  return { ctx, hits };
}
const trackingCookies = async (ctx) => (await ctx.cookies()).filter((c) => TRACKING_COOKIE.test(c.name)).map((c) => c.name);
const settle = (page) => page.waitForTimeout(LIVE ? 4000 : 600);
async function visit(page, base, path) {
  await page.goto(base + path, { waitUntil: 'load' });
  await settle(page);
}
async function click(page, action) {
  await page.locator(`[data-consent-banner] [data-consent="${action}"]`).click();
  await settle(page);
}
const consentEntries = (page) => page.evaluate(() => (window.dataLayer || []).map((e, i) => {
  const a = Array.prototype.slice.call(e);
  if (a[0] === 'consent') return { i, kind: a[1], v: a[2] };
  if (e && e.event === 'gtm.js') return { i, kind: 'gtm.js' };
  return null;
}).filter(Boolean));

function checkConsentOrder(entries, label) {
  const def = entries.find((e) => e.kind === 'default');
  const upd = entries.find((e) => e.kind === 'update');
  const gtm = entries.find((e) => e.kind === 'gtm.js');
  ok(!!def && ['analytics_storage', 'ad_storage', 'ad_user_data', 'ad_personalization'].every((k) => def.v[k] === 'denied'),
    `${label}: Consent Mode v2 default sets analytics_storage, ad_storage, ad_user_data, ad_personalization to denied`);
  ok(!!def && entries[0] === def, `${label}: the default is the first consent command in dataLayer`);
  ok(!!def && !!upd && def.i < upd.i && upd.v.analytics_storage === 'granted' && upd.v.ad_storage === 'granted',
    `${label}: an update to granted follows the default`);
  ok(!!def && !!gtm && def.i < gtm.i, `${label}: the default is queued before the gtm.js event`);
}

/* ---------- run ---------- */
const { server, base } = LIVE ? { server: null, base: LIVE } : await startServer();
const browser = await chromium.launch();
console.log(`Consent test against ${base}${LIVE ? ' (live, real Google)' : ' (local build, Google stubbed)'}\n`);

try {
  // 1. No choice
  console.log('1. Before any choice');
  {
    const { ctx, hits } = await newContext(browser, base);
    const page = await ctx.newPage();
    for (const p of PAGES) await visit(page, base, p);
    ok(await page.locator('[data-consent-banner]').isVisible(), 'cookie banner is shown');
    ok(hits.length === 0, `no Google tag requests (${hits.length})${hits.length ? `: ${hits.slice(0, 3).join(', ')}` : ''}`);
    const ck = await trackingCookies(ctx);
    ok(ck.length === 0, `no _ga/_gcl cookies (${ck.join(', ') || 'none'})`);
    ok((await consentEntries(page)).length === 0, 'nothing queued for Google in dataLayer');
    await ctx.close();
  }

  // 2. Declined
  console.log('\n2. After "Reject"');
  {
    const { ctx, hits } = await newContext(browser, base);
    const page = await ctx.newPage();
    await visit(page, base, PAGES[0]);
    await click(page, 'reject');
    for (const p of PAGES) await visit(page, base, p);
    await page.reload(); await settle(page);
    ok(!(await page.locator('[data-consent-banner]').isVisible()), 'banner stays hidden after the choice');
    ok(hits.length === 0, `no Google tag requests across ${PAGES.length + 1} page loads (${hits.length})`);
    const ck = await trackingCookies(ctx);
    ok(ck.length === 0, `no _ga/_gcl cookies (${ck.join(', ') || 'none'})`);
    await ctx.close();
  }

  // 3. Accepted
  console.log('\n3. After "Accept"');
  {
    const { ctx, hits } = await newContext(browser, base);
    const page = await ctx.newPage();
    await visit(page, base, PAGES[0]);
    ok(hits.length === 0, 'nothing loaded before the click');
    await click(page, 'accept');
    for (const id of CONTAINERS) ok(hits.some((u) => u.includes(`gtm.js?id=${id}`)), `container ${id} loaded`);
    checkConsentOrder(await consentEntries(page), 'same page');
    if (!LIVE) ok((await trackingCookies(ctx)).length > 0, 'stub cookie set (proves the detector works)');
    hits.length = 0;
    await visit(page, base, PAGES[1]);
    for (const id of CONTAINERS) ok(hits.some((u) => u.includes(`gtm.js?id=${id}`)), `container ${id} loads on the next page`);
    checkConsentOrder(await consentEntries(page), 'next page');

    // 4. Withdrawal
    console.log('\n4. Withdraw after accepting');
    await page.locator('[data-consent-open]').first().click();
    await page.locator('[data-consent-sheet] [data-consent="reject"]').click();
    await page.waitForLoadState('load'); await settle(page);
    const ck = await trackingCookies(ctx);
    ok(ck.length === 0, `Google cookies deleted (${ck.join(', ') || 'none'})`);
    hits.length = 0;
    await visit(page, base, PAGES[2]);
    ok(hits.length === 0, `no Google tag requests after withdrawal (${hits.length})`);
    await ctx.close();
  }
} finally {
  await browser.close();
  server?.close();
}

console.log(failures ? `\n✗ ${failures} check(s) failed` : '\n✓ All consent checks passed');
process.exit(failures ? 1 : 0);
