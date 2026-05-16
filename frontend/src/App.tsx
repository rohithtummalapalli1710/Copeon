import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SearchBar from "./components/SearchBar";
import CouponCard from "./components/CouponCard";
import CategorySection from "./components/CategorySection";
import { IronManHelmet, ArcReactor, IronManHelmetHero, Repulsor, JarvisReticle } from "./components/IronManIcons";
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
    .sort((a, b) =>
      sort === "confidence" ? b.confidence - a.confidence : b.discount.localeCompare(a.discount)
    );

  return (
    <div className="min-h-screen bg-orange-50">
      {/* ── HERO ──────────────────────────────────────────────── */}
      <div className="relative overflow-hidden">
        {/* Background layer */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Subtle gradient blobs */}
          <div className="animate-blob absolute -top-32 -left-32 w-96 h-96 bg-red-500/10 rounded-full blur-3xl" />
          <div className="animate-blob-delay absolute top-0 right-0 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl" />
          <div className="animate-blob-slow absolute bottom-0 left-1/2 w-72 h-72 bg-red-400/8 rounded-full blur-3xl" />

          {/* Large helmet — right */}
          <motion.div
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 1.2, ease: "easeOut" }}
            className="absolute -right-20 top-0 hidden lg:block"
          >
            <IronManHelmetHero size={360} />
          </motion.div>

          {/* JARVIS reticle — upper left */}
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6, duration: 1 }}
            className="absolute left-8 top-20 hidden xl:block"
          >
            <JarvisReticle size={140} className="jarvis-ring-cw opacity-40" />
          </motion.div>

          {/* JARVIS reticle — lower right */}
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8, duration: 1 }}
            className="absolute right-80 bottom-4 hidden xl:block"
          >
            <JarvisReticle size={90} className="jarvis-ring-ccw opacity-30" />
          </motion.div>
        </div>

        {/* Navbar */}
        <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <IronManHelmet size={30} className="animate-float drop-shadow-sm" />
            <span className="font-jarvis font-black text-lg tracking-widest">
              <span className="shimmer-text">COPEON</span>
              <span className="text-gray-500 font-normal text-sm">.COM</span>
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4 text-sm text-gray-600"
          >
            <a href="#" className="hover:text-gray-900 transition-colors">How it works</a>
            <a href="#" className="hover:text-gray-900 transition-colors hidden sm:block">Extension</a>
            <motion.a
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              href="#"
              className="glass rounded-xl px-4 py-2 text-red-700 text-xs font-semibold border border-red-200 hover:bg-red-50 transition-colors"
            >
              Get Extension
            </motion.a>
          </motion.div>
        </nav>

        {/* Hero content */}
        <div className="relative z-10 text-center px-4 pt-12 pb-20 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs text-gray-500 mb-6 font-hud-mono tracking-wide"
          >
            <ArcReactor size={14} className="animate-pulse" />
            SYSTEM: ACTIVE — {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }).toUpperCase()}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="font-jarvis text-4xl sm:text-5xl md:text-6xl font-black tracking-wider mb-4 leading-tight text-gray-900"
          >
            FIND COUPONS
            <br />
            <span className="shimmer-text">INSTANTLY.</span>
          </motion.h1>

          {/* JARVIS data readout row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex justify-center gap-6 mb-5 font-hud-mono text-xs text-gray-400 tracking-widest"
          >
            <span><span className="text-amber-500">SOURCES:</span> 10</span>
            <span className="text-red-300 opacity-50">|</span>
            <span><span className="text-amber-500">MODE:</span> REAL-TIME</span>
            <span className="text-red-300 opacity-50">|</span>
            <span><span className="text-amber-500">STATUS:</span> <span className="text-emerald-500 hud-blink">ONLINE</span></span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="text-gray-600 text-base mb-10 max-w-lg mx-auto font-hud-mono tracking-wide"
          >
            Search any store or product. Copeon scans 10+ coupon databases simultaneously and decodes hidden codes.
          </motion.p>

          {/* Search bar with HUD brackets */}
          <div className="hud-brackets hud-brackets-full p-3 rounded-3xl">
            <SearchBar onSearch={handleSearch} loading={loading} />
          </div>

          {/* JARVIS stats row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-center gap-8 mt-10 font-hud-mono text-xs text-gray-500 tracking-widest"
          >
            {[
              { value: "10+", label: "SOURCES" },
              { value: "FREE", label: "ALWAYS" },
              { value: "LIVE", label: "RESULTS" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-amber-600 font-bold text-lg font-jarvis">{s.value}</div>
                <div className="text-gray-400">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* ── MAIN CONTENT ────────────────────────────────────── */}
      <main className="max-w-6xl mx-auto px-4 pb-16">

        {/* Category section — only when not showing results */}
        <AnimatePresence>
          {!searched && (
            <motion.div
              key="categories"
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <CategorySection onSelect={handleSearch} />

              {/* How it works */}
              <motion.section
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="mt-16"
              >
                <h2 className="text-center text-lg font-jarvis font-bold text-gray-900 mb-8 tracking-widest">HOW IT WORKS</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    {
                      icon: <IronManHelmet size={40} />,
                      title: "Search anything",
                      desc: "Type a store name, brand, or even a product — we figure out where to look.",
                    },
                    {
                      icon: <ArcReactor size={40} />,
                      title: "We scan instantly",
                      desc: "Copeon hits 10+ coupon databases simultaneously and decodes hidden codes.",
                    },
                    {
                      icon: <Repulsor size={40} />,
                      title: "Copy & save",
                      desc: "Each coupon is confidence-scored so you know which ones actually work.",
                    },
                  ].map((step, i) => (
                    <motion.div
                      key={step.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7 + i * 0.1 }}
                      className="glass rounded-2xl p-6 text-center hud-brackets hud-brackets-full"
                    >
                      <div className="flex justify-center mb-3">{step.icon}</div>
                      <h3 className="font-jarvis font-bold text-gray-900 mb-2 text-sm tracking-widest">{step.title}</h3>
                      <p className="text-gray-500 text-xs font-hud-mono">{step.desc}</p>
                    </motion.div>
                  ))}
                </div>
              </motion.section>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading skeletons */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white border border-red-100 rounded-2xl p-4 animate-pulse">
                <div className="flex gap-3 mb-4">
                  <div className="w-8 h-8 bg-red-100 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-red-100 rounded w-3/4" />
                    <div className="h-2 bg-red-100 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-1 bg-red-100 rounded mb-4" />
                <div className="h-10 bg-red-100 rounded-xl" />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 border border-red-300 text-red-700 rounded-2xl px-5 py-4 text-sm mt-4"
          >
            ⚠️ {error} — make sure the backend is running on port 8000.
          </motion.div>
        )}

        {/* Results */}
        {!loading && searched && !error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-5 mt-2 flex-wrap gap-3">
              <div>
                <p className="text-gray-600 text-xs font-hud-mono tracking-wider uppercase">
                  <span className="text-amber-600 font-bold">{filtered.length}</span> COUPON{filtered.length !== 1 ? "S" : ""} FOR{" "}
                  <span className="text-red-600 font-bold">"{lastQuery.toUpperCase()}"</span>
                </p>
              </div>

              {coupons.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  <div className="flex glass rounded-xl overflow-hidden text-xs">
                    {(["all", "with-code", "site-wide"] as FilterKey[]).map((f) => (
                      <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-3 py-2 transition-colors ${filter === f ? "bg-red-600 text-white font-semibold" : "text-gray-600 hover:text-gray-900"}`}
                      >
                        {f === "all" ? "All" : f === "with-code" ? "Has code" : "Site-wide"}
                      </button>
                    ))}
                  </div>
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortKey)}
                    className="glass text-gray-700 text-xs rounded-xl px-3 py-2 focus:outline-none"
                  >
                    <option value="confidence">Sort: Confidence</option>
                    <option value="discount">Sort: Discount</option>
                  </select>

                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { setSearched(false); setCoupons([]); }}
                    className="glass text-gray-600 hover:text-red-600 text-xs px-3 py-2 rounded-xl transition-colors"
                  >
                    ← Back
                  </motion.button>
                </div>
              )}
            </div>

            {filtered.length === 0 ? (
              <div className="text-center py-20 text-gray-500">
                <div className="text-5xl mb-4">🤷</div>
                <p>No coupons found for "{lastQuery}".</p>
                <p className="text-sm mt-1">Try a brand name like "Nike" or "Amazon".</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((c, i) => (
                  <CouponCard key={`${c.source}-${c.code ?? i}`} coupon={c} index={i} />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-red-200 py-8 text-center text-gray-500 text-xs font-hud-mono tracking-widest">
        <span className="shimmer-text font-jarvis font-bold">COPEON.COM</span>
        <span className="text-gray-400"> — SCANNING 10+ SOURCES IN REAL-TIME</span>
      </footer>
    </div>
  );
}
