import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GET } from '../app/auth/google/route.ts';

const signInPage = 'https://www.homeyappmlt.com/auth/google';
const supabaseOrigin = 'https://qvvklrqzrewslursitfo.supabase.co';
const challenge = 'F'.repeat(43);

process.env.NEXT_PUBLIC_SUPABASE_URL = supabaseOrigin;

test('the Homey login route starts Google sign-in with a fixed app callback', () => {
  const response = GET(new Request(signInPage));

  assert.equal(response.status, 302);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
  assert.equal(
    response.headers.get('location'),
    `${supabaseOrigin}/auth/v1/authorize?provider=google&redirect_to=homey%3A%2F%2Fauth-callback`,
  );
});

test('the Homey login route forwards a hashed PKCE challenge', () => {
  const response = GET(new Request(`${signInPage}?code_challenge=${challenge}&code_challenge_method=s256`));
  const location = new URL(response.headers.get('location'));

  assert.equal(location.searchParams.get('code_challenge'), challenge);
  assert.equal(location.searchParams.get('code_challenge_method'), 's256');
});

for (const query of [
  '?redirect_to=https%3A%2F%2Fexternal.example',
  `?code_challenge=${challenge}&code_challenge_method=plain`,
  `?code_challenge=${challenge}&code_challenge_method=s256&code_challenge=duplicate`,
]) {
  test(`the Homey login route rejects unsupported input ${query.split('=')[0]}`, () => {
    const response = GET(new Request(signInPage + query));

    assert.equal(response.status, 400);
    assert.equal(response.headers.get('location'), null);
  });
}
