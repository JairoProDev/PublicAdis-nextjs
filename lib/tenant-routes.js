/**
 * Tenant → product origins for {slug}.publicadis.com/{product}.
 * Static fallback (build + edge); optional Supabase sync en runtime.
 */

const CRM_ORIGIN =
  process.env.PUBLICADIS_CRM_ORIGIN?.replace(/\/$/, '') ||
  'https://publicadis-ventas-publicadis.vercel.app';

/** @type {Record<string, Partial<Record<'crm'|'website'|'erp'|'fact', string>>>} */
const STATIC_TENANT_PRODUCTS = {
  grupoinvictus: {
    crm: CRM_ORIGIN,
  },
  doctormanchego: {
    website:
      process.env.DRMANCHEGO_APP_URL?.replace(/\/$/, '') ||
      'https://doctormanchego.publicadis.com',
  },
};

const PRODUCT_PREFIXES = ['crm', 'website', 'erp', 'fact'];

/**
 * @param {string} slug
 * @param {string} product
 * @returns {string | null}
 */
export function resolveProductOrigin(slug, product) {
  const key = slug.toLowerCase();
  const fromStatic = STATIC_TENANT_PRODUCTS[key]?.[product];
  if (fromStatic) return fromStatic;

  let fromEnv = null;
  const envKey = `TENANT_${key.toUpperCase().replace(/-/g, '_')}_${product.toUpperCase()}_ORIGIN`;
  if (process.env[envKey]) {
    fromEnv = process.env[envKey].replace(/\/$/, '');
  }
  return fromEnv;
}

/**
 * @param {string} slug
 * @returns {'crm'|'website'|null}
 */
export function defaultProductForTenant(slug) {
  if (resolveProductOrigin(slug, 'crm')) return 'crm';
  if (resolveProductOrigin(slug, 'website')) return 'website';
  return null;
}

export { PRODUCT_PREFIXES, STATIC_TENANT_PRODUCTS };