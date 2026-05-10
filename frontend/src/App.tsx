import { useState } from "react";
import SearchBar from "./components/SearchBar";
import CouponCard from "./components/CouponCard";
import { searchCoupons, type Coupon } from "./api/coupons";

type SortKey = "confidence" | "discount";
type FilterKey = "all" | "with-code" | "site-wide";

export default function App() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastQuery, setLastQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("confidence");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [searched, setSearched] = useState(false);

  async function handleSearch(query: string) {
    setLoading(true);
    setError(null);
    setLastQuery(query);
    setSearched(true);
    try {
      const res = await searchCoupons(query);
      setCoupons(res.coupons);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Search failed");
      setCoupons([]);
    } finally {
      setLoading(false);
    }
  }

  const filtered = coupons
    .filter((c) => {
      if (filter === "with-code") return !!c.code;
      if (filter === "site-wide") return c.is_site_wide;
      return true;
    })
    .sort((a, b) => {
      if (sort === "confidence") return b.confidence - a.confidence;
      return b.discount.localeCompare(a.discount);
    });

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Hero / header */}
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-2xl">🏷️</span>
            <span className="font-bold text-white text-lg">Copeon.com</span>
          </div>
          <div className="flex-1">
            <SearchBar onSearch={handleSearch} loading={loading} />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Landing state */}
        {!searched && (
          <div className="text-center mt-16">
            <p className="text-5xl mb-4">🏷️</p>
            <h1 className="text-3xl font-bold text-white mb-3">Find coupons instantly</h1>
            <p className="text-gray-400 max-w-md mx-auto">
              Search any store or product. Copeon.com scans RetailMeNot, CouponFollow, Dealhack and more —
              then scores each coupon so you know which ones actually work.
            </p>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-4 animate-pulse">
                <div className="h-4 bg-gray-800 rounded w-3/4 mb-3" />
                <div className="h-3 bg-gray-800 rounded w-1/2 mb-4" />
                <div className="h-10 bg-gray-800 rounded" />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-950 border border-red-800 text-red-300 rounded-xl px-4 py-3 text-sm">
            {error} — make sure the backend is running on port 8000.
          </div>
        )}

        {/* Results */}
        {!loading && searched && !error && (
          <>
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <p className="text-gray-400 text-sm">
                {filtered.length} coupon{filtered.length !== 1 ? "s" : ""} for{" "}
                <span className="text-white font-medium">{lastQuery}</span>
              </p>

              {coupons.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  {/* Filter */}
                  <div className="flex bg-gray-900 border border-gray-800 rounded-lg overflow-hidden text-xs">
                    {(["all", "with-code", "site-wide"] as FilterKey[]).map((f) => (
                      <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-3 py-1.5 transition-colors ${
                          filter === f ? "bg-indigo-600 text-white" : "text-gray-400 hover:text-white"
                        }`}
                      >
                        {f === "all" ? "All" : f === "with-code" ? "Has code" : "Site-wide"}
                      </button>
                    ))}
                  </div>
                  {/* Sort */}
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortKey)}
                    className="bg-gray-900 border border-gray-800 text-gray-400 text-xs rounded-lg px-2 py-1.5"
                  >
                    <option value="confidence">Sort: Confidence</option>
                    <option value="discount">Sort: Discount</option>
                  </select>
                </div>
              )}
            </div>

            {filtered.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                No coupons found for &quot;{lastQuery}&quot;. Try a different search.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((c, i) => (
                  <CouponCard key={`${c.source}-${c.code ?? i}`} coupon={c} />
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
