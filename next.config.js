/** @type {import('next').NextConfig} */
const publicadisOrigin = (process.env.NEXT_PUBLIC_PUBLICADIS_URL || 'https://publicadis.com').replace(/\/$/, '');

const agrilsurOrigin = (process.env.AGRILSUR_APP_URL || 'https://agrilsur.vercel.app').replace(/\/$/, '');
const drmanchegoOrigin = (process.env.DRMANCHEGO_APP_URL || 'https://doctormanchego.publicadis.com').replace(/\/$/, '');
const villachacoOrigin = (process.env.VILLACHACO_APP_URL || '').replace(/\/$/, '');

/** @param {string} host */
function host(host) {
  return [{ type: 'host', value: host }];
}

/**
 * Proxy all paths from a subdomain host to a remote Next/Vercel app.
 * @param {string} hostname
 * @param {string} origin
 */
function proxyHostRewrites(hostname, origin) {
  return [
    { source: '/', has: host(hostname), destination: `${origin}/` },
    { source: '/:path*', has: host(hostname), destination: `${origin}/:path*` },
  ];
}

/** Legacy *.adis.lat → *.publicadis.com (301) */
const ADIS_LAT_TO_PUBLICADIS = [
  ['drmanchego.adis.lat', 'https://doctormanchego.publicadis.com'],
  ['doctormanchego.adis.lat', 'https://doctormanchego.publicadis.com'],
  ['agrilsur.adis.lat', 'https://agrilsur.publicadis.com'],
  ['villachaco.adis.lat', 'https://villachaco.publicadis.com'],
  ['cristalimag.adis.lat', 'https://cristalimag.publicadis.com'],
  ['lacasadetay.adis.lat', 'https://lacasadetay.publicadis.com'],
  ['quival.adis.lat', 'https://quival.publicadis.com'],
];

const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
    domains: [
      'randomuser.me',
      'images.unsplash.com',
      'placehold.co',
      'ui-avatars.com',
      'localhost',
    ],
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  async rewrites() {
    const beforeFiles = [
      // --- Subdominios canónicos *.publicadis.com ---

      // Dr. Manchego (Next.js en Vercel drmanchego)
      ...proxyHostRewrites('doctormanchego.publicadis.com', drmanchegoOrigin),

      // Agrilsur (Next.js)
      ...proxyHostRewrites('agrilsur.publicadis.com', agrilsurOrigin),

      // Villa Chaco: app Next si hay VILLACHACO_APP_URL, si no estático (mismo patrón que cristalimag — sin /:path* que duplica /villachaco)
      ...(villachacoOrigin
        ? proxyHostRewrites('villachaco.publicadis.com', villachacoOrigin)
        : [
            { source: '/', has: host('villachaco.publicadis.com'), destination: '/villachaco/index.html' },
            { source: '/images/:path*', has: host('villachaco.publicadis.com'), destination: '/villachaco/images/:path*' },
            { source: '/robots.txt', has: host('villachaco.publicadis.com'), destination: '/villachaco/robots.txt' },
            { source: '/sitemap.xml', has: host('villachaco.publicadis.com'), destination: '/villachaco/sitemap.xml' },
          ]),

      // Cristalimag (estático)
      { source: '/', has: host('cristalimag.publicadis.com'), destination: '/cristalimag/index.html' },
      { source: '/images/:path*', has: host('cristalimag.publicadis.com'), destination: '/cristalimag/images/:path*' },
      { source: '/robots.txt', has: host('cristalimag.publicadis.com'), destination: '/cristalimag/robots.txt' },
      { source: '/sitemap.xml', has: host('cristalimag.publicadis.com'), destination: '/cristalimag/sitemap.xml' },

      // La Casa de Tay (estático — publicar HTML en /lacasadetay cuando exista)
      { source: '/', has: host('lacasadetay.publicadis.com'), destination: '/lacasadetay/index.html' },

      // Quival (página Publicadis)
      { source: '/', has: host('quival.publicadis.com'), destination: '/quival' },
      { source: '/:path*', has: host('quival.publicadis.com'), destination: '/quival' },

      // --- Legacy *.adis.lat (misma lógica; redirects 301 mandan a *.publicadis.com) ---
      ...(villachacoOrigin
        ? proxyHostRewrites('villachaco.adis.lat', villachacoOrigin)
        : [
            { source: '/', has: host('villachaco.adis.lat'), destination: '/villachaco/index.html' },
            { source: '/images/:path*', has: host('villachaco.adis.lat'), destination: '/villachaco/images/:path*' },
            { source: '/robots.txt', has: host('villachaco.adis.lat'), destination: '/villachaco/robots.txt' },
            { source: '/sitemap.xml', has: host('villachaco.adis.lat'), destination: '/villachaco/sitemap.xml' },
          ]),
      { source: '/', has: host('cristalimag.adis.lat'), destination: '/cristalimag/index.html' },
      { source: '/images/:path*', has: host('cristalimag.adis.lat'), destination: '/cristalimag/images/:path*' },
      { source: '/robots.txt', has: host('cristalimag.adis.lat'), destination: '/cristalimag/robots.txt' },
      { source: '/sitemap.xml', has: host('cristalimag.adis.lat'), destination: '/cristalimag/sitemap.xml' },
      { source: '/', has: host('quival.adis.lat'), destination: '/quival' },
      { source: '/', has: host('agrilsur.adis.lat'), destination: `${agrilsurOrigin}/p/agrilsur` },
      { source: '/:path*', has: host('agrilsur.adis.lat'), destination: `${agrilsurOrigin}/:path*` },
      ...proxyHostRewrites('drmanchego.adis.lat', drmanchegoOrigin),

      // --- Rutas por path en publicadis.com ---
      { source: '/p/villachaco', destination: '/villachaco/index.html' },
      { source: '/p/villachaco/', destination: '/villachaco/index.html' },
      { source: '/villachaco', destination: '/villachaco/index.html' },
      { source: '/villachaco/', destination: '/villachaco/index.html' },
      { source: '/cristalimag', destination: '/cristalimag/index.html' },
      { source: '/cristalimag/', destination: '/cristalimag/index.html' },
      { source: '/p/cristalimag', destination: '/cristalimag/index.html' },
      { source: '/p/cristalimag/', destination: '/cristalimag/index.html' },
      { source: '/p/agrilsur', destination: `${agrilsurOrigin}/p/agrilsur` },
      { source: '/p/agrilsur/', destination: `${agrilsurOrigin}/p/agrilsur/` },
      { source: '/p/agrilsur/:path*', destination: `${agrilsurOrigin}/p/agrilsur/:path*` },
    ];

    return { beforeFiles };
  },
  async redirects() {
    const legacyHostRedirects = ADIS_LAT_TO_PUBLICADIS.flatMap(([from, to]) => [
      {
        source: '/:path*',
        has: host(from),
        destination: `${to}/:path*`,
        permanent: true,
        basePath: false,
      },
    ]);

    return [
      ...legacyHostRedirects,
      {
        source: '/p/quival',
        destination: '/quival',
        permanent: false,
      },
      {
        source: '/p/dr-victor-manchego',
        destination: 'https://doctormanchego.publicadis.com/',
        permanent: true,
        basePath: false,
      },
      {
        source: '/p/dr-victor-manchego/:path*',
        destination: 'https://doctormanchego.publicadis.com/:path*',
        permanent: true,
        basePath: false,
      },
    ];
  },
  publicRuntimeConfig: {
    defaultImages: {
      logo: '/placeholder-logo.png',
      logoWhite: '/placeholder-logo-white.png',
      hero: ['/placeholder-hero-1.jpg', '/placeholder-hero-2.jpg', '/placeholder-hero-3.jpg'],
    },
    publicadisOrigin,
  },
};

module.exports = nextConfig;