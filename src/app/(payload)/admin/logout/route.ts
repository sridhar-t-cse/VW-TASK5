import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'

// Route through Payload's logout endpoint to clear the session and return
// to the site index.
export function GET(request: NextRequest) {
  const host = request.headers.get('host')
  const viewerOrigin = host ? `${request.nextUrl.protocol}//${host}` : undefined
  const origin = viewerOrigin || request.nextUrl.origin
  const logoutRedirect = new URL('/', origin).toString()

  // Logout is a collection endpoint, so its path uses the Admins collection slug.
  redirect(`/api/admins/sso/logout?redirect=${encodeURIComponent(logoutRedirect)}`)
}
