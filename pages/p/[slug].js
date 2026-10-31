/**
 * Página del negocio en Publicadis: /p/{slug}
 * Los sitios ya entregados (villachaco, cristalimag, agrilsur) siguen por rewrite.
 * Negocio y Empresa leen el catálogo publicado en Buscadis.
 */
import Head from 'next/head';
import Link from 'next/link';

const STATIC_SLUGS = new Set(['villachaco', 'cristalimag', 'agrilsur', 'quival']);

export default function PublicadisBusinessPage({ slug, site, skipped }) {
  if (!slug || skipped || STATIC_SLUGS.has(slug)) return null;

  const open = Boolean(site?.open);
  const title = site?.name ? `${site.name} | Publicadis` : `${slug} | Publicadis`;

  return (
    <>
      <Head>
        <title>{title}</title>
        {open ? null : <meta name="robots" content="noindex" />}
      </Head>
      <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
        <div className="mx-auto max-w-lg">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Publicadis</p>
          {open ? <OpenSite site={site} /> : <ClosedSite slug={slug} site={site} />}
        </div>
      </main>
    </>
  );
}

function OpenSite({ site }) {
  const digits = String(site.whatsapp || '').replace(/\D/g, '');
  return (
    <>
      <h1 className="mt-2 text-3xl font-bold leading-tight">{site.name}</h1>
      {site.tagline ? <p className="mt-2 text-base leading-snug text-slate-700">{site.tagline}</p> : null}
      {site.description ? (
        <p className="mt-3 text-base leading-relaxed text-slate-700">{site.description}</p>
      ) : null}
      {site.address ? <p className="mt-3 text-sm text-slate-600">{site.address}</p> : null}
      {digits ? (
        <a
          href={`https://wa.me/${digits}`}
          className="mt-5 flex min-h-12 items-center justify-center rounded-xl bg-teal-700 px-4 text-base font-bold text-white"
        >
          Escribir por WhatsApp
        </a>
      ) : null}
      <ul className="mt-6 space-y-3">
        {(site.products || []).map((product) => (
          <li key={product.id} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-3">
            {product.image ? (
              <img src={product.image} alt="" className="h-16 w-16 rounded-xl object-cover" />
            ) : null}
            <div className="min-w-0">
              <p className="font-semibold leading-snug">{product.title}</p>
              {product.price != null && Number(product.price) > 0 ? (
                <p className="mt-1 text-sm text-slate-600">S/ {Number(product.price)}</p>
              ) : (
                <p className="mt-1 text-sm text-slate-500">Consultar</p>
              )}
            </div>
          </li>
        ))}
      </ul>
      {(site.products || []).length === 0 ? (
        <p className="mt-6 text-sm text-slate-600">El catálogo todavía no tiene productos publicados.</p>
      ) : null}
      <p className="mt-8 text-center text-sm font-semibold text-slate-500">
        <a href="https://buscadis.com">Hecho con Buscadis</a>
      </p>
    </>
  );
}

function ClosedSite({ slug, site }) {
  const profileHref = site?.profileHref
    ? `https://buscadis.com${site.profileHref}`
    : `https://buscadis.com/@${slug}`;
  return (
    <div className="flex min-h-[70vh] flex-col justify-center">
      <h1 className="text-3xl font-bold leading-tight">{site?.name || 'Esta página'}</h1>
      <p className="mt-3 text-base leading-snug text-slate-700">
        La página propia abre con Negocio, S/ 99 al mes. El perfil en Buscadis sigue disponible.
      </p>
      <Link href={profileHref} className="mt-6 text-base font-bold text-teal-800">
        Ver el perfil
      </Link>
    </div>
  );
}

export async function getServerSideProps({ params }) {
  const slug = typeof params?.slug === 'string' ? params.slug : '';
  if (!slug || STATIC_SLUGS.has(slug)) {
    return { props: { slug, site: null, skipped: true } };
  }
  const origin = (process.env.BUSCADIS_ORIGIN || 'https://buscadis.com').replace(/\/$/, '');
  try {
    const res = await fetch(`${origin}/api/public/site/${encodeURIComponent(slug)}`);
    const site = await res.json().catch(() => null);
    return { props: { slug, site, skipped: false } };
  } catch {
    return { props: { slug, site: null, skipped: false } };
  }
}
