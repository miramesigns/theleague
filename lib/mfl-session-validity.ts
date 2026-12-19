import { fetchMflExport } from './mfl.ts';
import { hasNonEmptySessionCookie } from './mfl-session-constants.ts';

export { hasNonEmptySessionCookie } from './mfl-session-constants.ts';

/**
 * Probe whether an MFL_USER_ID cookie is still accepted by MyFantasyLeague.
 * Uses a cheap league export. Network failures are treated as unknown (null)
 * so a transient outage does not force a false "signed out" header.
 */
export async function probeMflSession(
  sessionCookieValue: string | null | undefined,
): Promise<boolean | null> {
  const token = sessionCookieValue?.trim();
  if (!token) {
    return false;
  }

  try {
    const response = await fetchMflExport(
      'league',
      { JSON: '1' },
      { sessionCookieValue: token, cache: 'no-store' },
    );

    if (response.status === 401 || response.status === 403) {
      return false;
    }

    return response.ok;
  } catch (error) {
    console.error('[mfl-session] probe failed', {
      name: error instanceof Error ? error.name : 'unknown',
      message: error instanceof Error ? error.message : 'unknown',
    });
    return null;
  }
}

/** Header / gate: cookie present and not known-invalid. */
export async function resolveAuthenticatedSession(
  sessionCookieValue: string | null | undefined,
): Promise<boolean> {
  const probed = await probeMflSession(sessionCookieValue);
  if (probed === null) {
    return hasNonEmptySessionCookie(sessionCookieValue);
  }
  return probed;
}
