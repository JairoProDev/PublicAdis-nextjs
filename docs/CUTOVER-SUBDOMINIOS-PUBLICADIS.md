# Cutover: `*.publicadis.com` (reemplazo de `*.adis.lat`)

## Qué cambió en código

- `next.config.js`: rewrites por host en `doctormanchego.publicadis.com`, `villachaco.publicadis.com`, etc.
- Redirects 301 desde hosts legacy `*.adis.lat` hacia el subdominio `*.publicadis.com` equivalente.
- `/p/dr-victor-manchego` → **https://doctormanchego.publicadis.com/**

**Git:** commit `7c6d478` en `JairoProDev/PublicAdis-nextjs` (main).

## Sitio Dr. Manchego — en vivo (nov 2026)

| URL | Estado |
|-----|--------|
| https://doctormanchego.vercel.app | **200 OK** — proyecto Vercel **Buscadis / doctormanchego** |
| https://doctormanchego.publicadis.com | DNS apunta a Vercel pero el subdominio **no está asignado** al proyecto correcto (SSL / 402 en team personal) |
| https://drmanchego.adis.lat | **402 DEPLOYMENT_DISABLED** (team `jairoprodev's projects` bloqueado) |

`DRMANCHEGO_APP_URL` en proyecto **publicadis.com** (personal) ya apunta a `https://doctormanchego.vercel.app`, pero hace falta **redeploy** del puente cuando el team deje de estar en fair-use block.

## Desbloquear `doctormanchego.publicadis.com` (2 min en dashboard)

1. **Vercel** → team **Buscadis** → proyecto **doctormanchego** → **Settings → Domains** → añadir `doctormanchego.publicadis.com` y completar la verificación DNS (zona `publicadis.com` está en Vercel DNS del team personal).
2. **O** desbloquear team **jairoprodev's projects** (fair use / billing), añadir el subdominio al proyecto **publicadis.com** y dejar que GitHub despliegue `main` (ya incluye el nuevo `next.config.js`).

## App Dr. Manchego (Buscadis)

- Build: `next build --webpack` (Turbopack rompe `next/font` en CI).
- `NEXT_PUBLIC_SITE_URL=https://doctormanchego.publicadis.com` en Production.
- Deploy sin carpeta `.git` padre (evita bloqueo “commit author” en hobby team).

## Buscadis

- Migración SQL: `buscadis.com/supabase/migrations/073_dr_manchego_site_publicadis_subdomain.sql`
- Re-seed opcional: `seed-dr-victor-manchego.ts`