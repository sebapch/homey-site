const APP_CALLBACK = 'homey://auth-callback';

export function GET(request: Request): Response {
  const params = new URL(request.url).searchParams;
  const challenge = params.get('code_challenge');
  const hasValidChallenge =
    params.size === 2 &&
    challenge !== null &&
    /^[A-Za-z0-9_-]{43}$/.test(challenge) &&
    params.get('code_challenge_method') === 's256';

  if (params.size !== 0 && !hasValidChallenge) {
    return new Response('Invalid authentication request.', { status: 400 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl || !URL.canParse(supabaseUrl) || new URL(supabaseUrl).protocol !== 'https:') {
    return new Response('Sign-in is temporarily unavailable.', { status: 503 });
  }

  const authorize = new URL('/auth/v1/authorize', supabaseUrl);
  authorize.searchParams.set('provider', 'google');
  authorize.searchParams.set('redirect_to', APP_CALLBACK);
  if (challenge) {
    authorize.searchParams.set('code_challenge', challenge);
    authorize.searchParams.set('code_challenge_method', 's256');
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: authorize.href,
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
    },
  });
}
