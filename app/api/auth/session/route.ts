import { NextResponse } from 'next/server.js';

import { getSessionCookieOptions } from '../login/session-cookie.ts';
import { MFL_SESSION_COOKIE_NAME } from '../../../../lib/mfl-session-constants.ts';
import { getMflSessionCookieValue } from '../../../../lib/mfl-session.ts';
import { probeMflSession } from '../../../../lib/mfl-session-validity.ts';

export const dynamic = 'force-dynamic';

function clearSessionCookie(response: NextResponse) {
  response.cookies.set(MFL_SESSION_COOKIE_NAME, '', {
    ...getSessionCookieOptions(),
    maxAge: 0,
  });
}

/**
 * Lightweight session probe for the header / client recovery.
 * Clears a rejected MFL_USER_ID cookie so Sign in / Sign out stay in sync.
 */
export async function GET() {
  const sessionCookieValue = await getMflSessionCookieValue();
  if (!sessionCookieValue?.trim()) {
    const response = NextResponse.json(
      { authenticated: false, reason: 'missing' },
      { headers: { 'Cache-Control': 'private, no-store, max-age=0, must-revalidate' } },
    );
    clearSessionCookie(response);
    return response;
  }

  const valid = await probeMflSession(sessionCookieValue);
  if (valid === false) {
    console.error('[mfl-session] clearing rejected MFL_USER_ID cookie');
    const response = NextResponse.json(
      { authenticated: false, reason: 'rejected' },
      { headers: { 'Cache-Control': 'private, no-store, max-age=0, must-revalidate' } },
    );
    clearSessionCookie(response);
    return response;
  }

  return NextResponse.json(
    { authenticated: true, reason: valid === null ? 'unverified' : 'ok' },
    { headers: { 'Cache-Control': 'private, no-store, max-age=0, must-revalidate' } },
  );
}
