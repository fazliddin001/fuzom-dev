import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

function getProjectRef(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  return url.match(/https:\/\/([^.]+)\./)?.[1] ?? '';
}

function injectTokenFromHeader(request: NextRequest): void {
  const token = request.headers.get('x-sb-token');
  if (!token) return;
  const hasCookie = request.cookies.getAll().some((c) => c.name.includes('auth-token'));
  if (hasCookie) return;
  request.cookies.set(`sb-${getProjectRef()}-auth-token`, token);
}

// Security: block suspicious patterns in admin paths
function hasAdminSecurityViolation(request: NextRequest): boolean {
  const url = request.nextUrl.pathname;
  if (url.includes('..') || url.includes('%2e%2e') || url.includes('%252e')) return true;
  if (url.includes('%00') || url.includes('\x00')) return true;
  return false;
}

function addSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set('X-Content-Type-Options', 'nosniff');
  // Allow embedding in iframes (needed for preview environment)
  response.headers.set(
    'Content-Security-Policy',
    "frame-ancestors 'self' https://fuzom.dev *"
  );
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── Admin routes: run full auth check ──────────────────────────────────────
  if (pathname.startsWith('/admin')) {
    if (hasAdminSecurityViolation(request)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Skip auth check for the login page itself (prevents redirect loop)
    if (pathname.startsWith('/admin/login')) {
      return addSecurityHeaders(NextResponse.next({ request }));
    }

    injectTokenFromHeader(request);
    let supabaseResponse = NextResponse.next({ request });

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              request.cookies.set(name, value);
              supabaseResponse.cookies.set(name, value, options);
            });
          },
        },
      }
    );

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      return NextResponse.redirect(url);
    }

    return addSecurityHeaders(supabaseResponse);
  }

  // ── Public routes: no auth check, just security headers ───────────────────
  // This ensures /homepage, /, and all public pages always load immediately
  // without any Supabase calls that could block or cause redirect loops.
  const response = NextResponse.next({ request });
  return addSecurityHeaders(response);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|manifest.json|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
