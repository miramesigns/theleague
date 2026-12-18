export const MFL_SESSION_COOKIE_NAME = 'MFL_USER_ID' as const;

/** Presence check used by proxy/middleware — rejects empty or whitespace-only cookies. */
export function hasNonEmptySessionCookie(value: string | null | undefined): boolean {
  return Boolean(value?.trim());
}
