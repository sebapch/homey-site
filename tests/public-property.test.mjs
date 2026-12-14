import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { transformSync } from 'next/dist/build/swc/index.js';
import * as jsx from 'react/jsx-runtime';

const moduleUrl = new URL('../app/lib/property.ts', import.meta.url).href;
const hook = registerHooks({
  resolve(specifier, context, nextResolve) {
    // Use the source's extensionless import as Next does when running with Node.
    const name = specifier === '../site' && context.parentURL === moduleUrl ? '../site.ts' : specifier;
    return nextResolve(name, context);
  },
});
const property = await import(moduleUrl);
const { fetchPublicProperty, formatPrice } = property;
hook.deregister();

const id = '11111111-2222-4333-8444-555555555555';
const origin = 'https://homey-test.invalid';
process.env.NEXT_PUBLIC_SUPABASE_URL = origin;
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key';

test('prices use nightly, monthly or sale amounts according to the listing', () => {
  assert.equal(formatPrice({ price: 95.5, for_rent: true, is_short_stay: true }), '€95.50 / night');
  assert.equal(formatPrice({ price: 125, for_rent: true, is_short_stay: true }), '€125 / night');
  assert.equal(formatPrice({ price: 1100, for_rent: true }), '€1,100 / month');
  assert.equal(formatPrice({ price: 480000, for_rent: false, is_short_stay: false }), '€480,000');
  assert.equal(formatPrice({ price: null, for_rent: true, is_short_stay: true }), null);
});

test('the public query requests the nightly indicator with the web capability header', async t => {
  const row = { id, status: 'active', price: 125, for_rent: true, is_short_stay: true };
  const fetch = t.mock.method(globalThis, 'fetch', async (input, options) => {
    const url = new URL(input);
    assert.equal(url.origin, origin);
    assert.equal(url.pathname, '/rest/v1/public_properties');
    assert.equal(url.searchParams.get('id'), `eq.${id}`);
    assert.equal(url.searchParams.get('or'), '(status.eq.active,status.is.null)');
    assert.equal(options.cache, 'no-store');
    assert.equal(options.next, undefined);
    assert.ok(url.searchParams.get('select').split(',').includes('is_short_stay'));
    assert.doesNotMatch(url.searchParams.get('select'), /owner_id|latitude|longitude|street|phone|email/);
    assert.equal(new Headers(options.headers).get('X-Client-Info'), 'homey-web/short-stays-v1');
    return Response.json([row]);
  });
  assert.deepEqual(await fetchPublicProperty(id), row);
  assert.equal(fetch.mock.callCount(), 1);
});

test('an old schema retries the same property with its original projection', async t => {
  for (const error of [
    { code: '42703', message: 'column public_properties.is_short_stay does not exist' },
    { code: 'PGRST204', message: "Could not find the 'is_short_stay' column of 'public_properties' in the schema cache" },
  ]) {
    const row = { id, status: 'active', price: 1100, for_rent: true };
    const calls = [];
    const fetch = t.mock.method(globalThis, 'fetch', async (input, options) => {
      const columns = new URL(input).searchParams.get('select').split(',');
      calls.push({ columns, cache: options.cache });
      return columns.includes('is_short_stay') ? Response.json(error, { status: 400 }) : Response.json([row]);
    });
    assert.deepEqual(await fetchPublicProperty(id), row);
    assert.equal(calls.length, 2);
    assert.deepEqual(calls[1].columns, calls[0].columns.filter(column => column !== 'is_short_stay'));
    assert.ok(calls.every(call => call.cache === 'no-store'));
    fetch.mock.restore();
  }
});

test('public links never reuse a previous active response after a pause, deletion or outage', async t => {
  const row = { id, status: 'active', title: 'Demo' };
  const responses = [
    Response.json([row]),
    Response.json([{ ...row, status: 'paused' }]),
    Response.json([]),
    Response.json({}, {status:503}),
    Response.json([row]),
  ];
  const fetch = t.mock.method(globalThis, 'fetch', async () => responses.shift());
  assert.equal(await fetchPublicProperty('not-a-uuid'), null);
  assert.equal(fetch.mock.callCount(), 0);
  assert.deepEqual(await fetchPublicProperty(id), row);
  assert.equal(await fetchPublicProperty(id), null);
  assert.equal(await fetchPublicProperty(id), null);
  await assert.rejects(fetchPublicProperty(id), /Supabase responded 503/);
  assert.deepEqual(await fetchPublicProperty(id), row);
  assert.equal(fetch.mock.callCount(), 5);
});

test('unrelated backend failures are surfaced without retrying the legacy query', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => (
    Response.json({ code: '42703', message: 'column public_properties.price does not exist' }, { status: 400 })
  ));
  await assert.rejects(fetchPublicProperty(id), /Supabase responded 400/);
  assert.equal(fetch.mock.callCount(), 1);
});

test('new page and preview renders recheck visibility and share a single public read', async t => {
  const source = readFileSync(new URL('../app/property/[id]/page.tsx', import.meta.url), 'utf8');
  const { code } = transformSync(source, {
    filename: 'page.tsx',
    jsc: { parser: { syntax: 'typescript', tsx: true }, transform: { react: { runtime: 'automatic' } } },
    module: { type: 'commonjs' },
  });
  const active = { id, title: 'Demo', status: 'active', price: 1100, image_urls: [] };
  const replies = [Response.json([active]), Response.json([]), Response.json({}, { status: 503 })];
  const fetch = t.mock.method(globalThis, 'fetch', async () => replies.shift());
  const props = { params: Promise.resolve({ id }) };
  function render() {
    // Each render has its own React request cache, including pending promises.
    const deps = {
      'react/jsx-runtime': jsx,
      react: { cache: fn => {
        const entries = new Map();
        return key => {
          if (!entries.has(key)) entries.set(key, fn(key));
          return entries.get(key);
        };
      } },
      'next/navigation': { notFound: () => { throw Error('not found'); } },
      '../../site': { site: { name: 'Homey' } },
      '../../lib/property': property,
    };
    const exports = {};
    runInNewContext(code, { exports, require: key => deps[key] ?? {} });
    assert.equal(exports.revalidate, 0);
    return Promise.all([exports.generateMetadata(props), exports.default(props).catch(error => error)]);
  }

  const [live, page] = await render();
  assert.equal(live.openGraph.title, active.title);
  assert.equal(page.type, 'main');
  const [removed, missing] = await render();
  assert.equal(removed.robots.index, false);
  assert.equal(removed.openGraph, undefined);
  assert.match(missing.message, /not found/);
  const [unavailable, failure] = await render();
  assert.equal(unavailable.robots.index, false);
  assert.match(failure.message, /503/);
  assert.equal(fetch.mock.callCount(), 3);
});
