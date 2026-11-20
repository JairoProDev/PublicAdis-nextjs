# Cutover: `*.publicadis.com` (reemplazo de `*.adis.lat`)

## Qué cambió en código

- `next.config.js`: rewrites por host en `doctormanchego.publicadis.com`, `villachaco.publicadis.com`, etc.
- Redirects 301 desde hosts legacy `*.adis.lat` hacia el subdominio `*.publicadis.com` equivalente.
- `/p/dr-victor-manchego` → **https://doctormanchego.publicadis.com/**

## Vercel (manual — bloqueo API 402 al añadir dominios)

En el proyecto **publicadis.com** → **Settings → Domains**, añadir:

- `doctormanchego.publicadis.com`
- `villachaco.publicadis.com`
- `agrilsur.publicadis.com`
- `cristalimag.publicadis.com`
- `lacasadetay.publicadis.com`
- `quival.publicadis.com`

Wildcard `*.publicadis.com` en el apex si el registrador lo permite (mismo comportamiento que con `*.adis.lat`).

Variables ya usadas en Production:

- `DRMANCHEGO_APP_URL=https://drmanchego.vercel.app`

Tras push/deploy de este `next.config.js`, probar:

```bash
curl -I https://doctormanchego.publicadis.com/
curl -I https://drmanchego.adis.lat/   # debe 301 a doctormanchego…
```

## App Dr. Manchego

Proyecto **drmanchego** en Vercel:

- `NEXT_PUBLIC_SITE_URL=https://doctormanchego.publicadis.com`
- Redeploy production tras cambiar env.

## Buscadis

- Migración SQL: `buscadis.com/supabase/migrations/073_dr_manchego_site_publicadis_subdomain.sql`
- Re-seed opcional: `seed-dr-victor-manchego.ts` (enlaces sociales ya apuntan al subdominio nuevo).