import { cookies } from 'next/headers'
import { REFRESH_COOKIE } from '@/lib/api/constants'

/**
 * Server-component authorization check (T4.3 hardening).
 *
 * Reads the long-lived httpOnly `bayan_refresh` cookie on the server so
 * protected routes can refuse to render privileged HTML before it ever reaches
 * the client. This is defense-in-depth on top of `middleware.ts` and the client
 * auth store — the backend MUST still validate the real JWT and enforce admin
 * authorization on every /admin/* API call.
 *
 * Note: the cookie only proves a session *may* exist; it is not a token. The
 * actual token validity is established by the backend per request. The access
 * token itself lives in the client's memory, so it can never be read here (R7).
 */
export async function isServerAuthenticated(): Promise<boolean> {
  // Server-side cookie gating is only meaningful when the refresh cookie is
  // first-party (same-origin / BFF proxy mode). In cross-origin deployments
  // the cookie belongs to the backend origin and is invisible here; the
  // client-side auth store and backend authorization are authoritative.
  const explicit = process.env.AUTH_MIDDLEWARE_COOKIE_GATE
  const gateEnabled = explicit === 'true' || (
    explicit !== 'false' && (
      !(process.env.NEXT_PUBLIC_API_BASE_URL || '').trim()
      || (process.env.NEXT_PUBLIC_API_BASE_URL || '').trim().startsWith('/')
    )
  )
  if (!gateEnabled) return true

  const store = await cookies()
  return store.has(REFRESH_COOKIE)
}
