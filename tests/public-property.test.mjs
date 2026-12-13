import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

const moduleUrl = new URL('../app/lib/property.ts', import.meta.url).href;
const hook = registerHooks({
  resolve(specifier, context, nextResolve) {
    // Use the source's extensionless import as Next does when running with Node.
    const name = specifier === '../site' && context.parentURL === moduleUrl ? '../site.ts' : specifier;
    return nextResolve(name, context);
  },
});
const { fetchPublicProperty, formatPrice } = await import(moduleUrl);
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
    assert.ok(url.searchParams.get('select').split(',').includes('is_short_stay'));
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
      calls.push({ columns, next: options.next });
      return columns.includes('is_short_stay') ? Response.json(error, { status: 400 }) : Response.json([row]);
    });
    assert.deepEqual(await fetchPublicProperty(id), row);
    assert.equal(calls.length, 2);
    assert.deepEqual(calls[1].columns, calls[0].columns.filter(column => column !== 'is_short_stay'));
    assert.deepEqual(calls[1].next, calls[0].next);
    fetch.mock.restore();
  }
});

test('unrelated backend failures are surfaced without retrying the legacy query', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => (
    Response.json({ code: '42703', message: 'column public_properties.price does not exist' }, { status: 400 })
  ));
  await assert.rejects(fetchPublicProperty(id), /Supabase responded 400/);
  assert.equal(fetch.mock.callCount(), 1);
});
