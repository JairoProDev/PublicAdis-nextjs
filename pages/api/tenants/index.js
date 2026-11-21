/**
 * GET — lista tenants/productos activos (público, solo orígenes; sin secretos).
 * Alta automática futura: POST con service role fuera de este handler.
 */
import { createClient } from '@supabase/supabase-js';
import { STATIC_TENANT_PRODUCTS } from '../../../lib/tenant-routes';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return res.status(200).json({ source: 'static', tenants: STATIC_TENANT_PRODUCTS });
  }

  const supabase = createClient(url, key);
  const { data: tenants, error: tErr } = await supabase
    .from('publicadis_tenants')
    .select('slug, display_name')
    .eq('is_active', true);

  if (tErr) {
    return res.status(200).json({ source: 'static', tenants: STATIC_TENANT_PRODUCTS, dbError: tErr.message });
  }

  const { data: products, error: pErr } = await supabase
    .from('publicadis_tenant_products')
    .select('tenant_slug, product, origin_url')
    .eq('is_enabled', true);

  if (pErr) {
    return res.status(200).json({ source: 'static', tenants: STATIC_TENANT_PRODUCTS, dbError: pErr.message });
  }

  /** @type {Record<string, { displayName: string, products: Record<string, string> }>} */
  const map = {};
  for (const t of tenants ?? []) {
    map[t.slug] = { displayName: t.display_name, products: {} };
  }
  for (const row of products ?? []) {
    if (!map[row.tenant_slug]) {
      map[row.tenant_slug] = { displayName: row.tenant_slug, products: {} };
    }
    map[row.tenant_slug].products[row.product] = row.origin_url;
  }

  return res.status(200).json({ source: 'supabase', tenants: map });
}