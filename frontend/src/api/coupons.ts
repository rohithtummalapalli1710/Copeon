export interface ConfidenceBreakdown {
  not_expired: number;
  recently_verified: number;
  trusted_source: number;
  high_success_rate: number;
  site_wide: number;
}

export interface Coupon {
  code: string | null;
  discount: string;
  source: string;
  source_url: string;
  expiry_date: string | null;
  confidence: number;
  confidence_breakdown: ConfidenceBreakdown;
  verified_at: string | null;
  success_rate: number | null;
  is_site_wide: boolean;
  description: string;
  store: string;
  found_on_page: boolean;
}

export interface SearchResponse {
  coupons: Coupon[];
  query: string;
  total: number;
}

// Empty in production (same origin). In dev, Vite proxies /api → localhost:8000
const API_BASE = import.meta.env.VITE_API_URL ?? "";

export async function searchCoupons(
  query: string,
  url?: string
): Promise<SearchResponse> {
  const res = await fetch(`${API_BASE}/api/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, url }),
  });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}
