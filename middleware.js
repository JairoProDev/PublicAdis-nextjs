import { NextResponse } from 'next/server';
import { defaultProductForTenant, PRODUCT_PREFIXES, resolveProductOrigin } from './lib/tenant-routes';

const RESERVED_SUBDOMAINS = new Set(['www', 'publicadis']);

/**
 * @param {string} host
 * @returns {string | null}
 */
function tenantSlugFromHost(host) {
  const h = host.replace(/:\d+$/, '').toLowerCase();
  const m = h.match(/^([a-z0-9][a-z0-9-]*)\.publicadis\.com$/);
  if (!m) return null;
  const slug = m[1];
  if (RESERVED_SUBDOMAINS.has(slug)) return null;
  return slug;
}

export function middleware(request) {
  const host = request.headers.get('host') ?? '';
  const slug = tenantSlugFromHost(host);
  if (!slug) {
    return NextResponse.next();
  }

  const { pathname, search } = request.nextUrl;

  if (pathname === '/' || pathname === '') {
    const def = defaultProductForTenant(slug);
    if (def) {
      return NextResponse.redirect(new URL(`/${def}${search}`, request.url), 307);
    }
    return NextResponse.next();
  }

  for (const product of PRODUCT_PREFIXES) {
    const prefix = `/${product}`;
    if (pathname !== prefix && !pathname.startsWith(`${prefix}/`)) continue;

    const origin = resolveProductOrigin(slug, product);
    if (!origin) {
      return NextResponse.next();
    }

    const suffix =
      pathname.length === prefix.length ? '/' : pathname.slice(prefix.length);
    const target = new URL(suffix, `${origin.replace(/\/$/, '')}/`);
    target.search = search;

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-publicadis-tenant', slug);
    requestHeaders.set('x-publicadis-product', product);

    return NextResponse.rewrite(target, {
      request: { headers: requestHeaders },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'],
};