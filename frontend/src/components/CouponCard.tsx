import { useState } from "react";
import { motion } from "framer-motion";
import type { Coupon } from "../api/coupons";
import ConfidenceMeter from "./ConfidenceMeter";

interface Props {
  coupon: Coupon;
  index: number;
}

function storeLogo(sourceUrl: string) {
  try {
    const domain = new URL(sourceUrl).hostname;
    return `https://www.google.com/s2/favicons?sz=64&domain=${domain}`;
  } catch {
    return null;
  }
}

function badgeStyle(confidence: number) {
  if (confidence >= 70) return "bg-emerald-100 text-emerald-700 border-emerald-300";
  if (confidence >= 40) return "bg-amber-100 text-amber-700 border-amber-300";
  return "bg-red-100 text-red-700 border-red-300";
}

function barColor(confidence: number) {
  if (confidence >= 70) return "#10b981";
  if (confidence >= 40) return "#f59e0b";
  return "#ef4444";
}

export default function CouponCard({ coupon, index }: Props) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const logo = storeLogo(coupon.source_url);

  function copyCode() {
    if (!coupon.code) return;
    navigator.clipboard.writeText(coupon.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, type: "spring", stiffness: 180, damping: 22 }}
      whileHover={{ y: -3 }}
      className="relative bg-white border border-red-100 rounded-2xl p-4 overflow-hidden group hover:border-red-300 transition-colors duration-300 shadow-sm hover:shadow-red-100 hover:shadow-md"
    >
      {/* Subtle top glow on hover */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-red-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      {/* Header */}
      <div className="flex items-start gap-3 mb-3">
        {logo && (
          <img
            src={logo}
            alt={coupon.source}
            className="w-8 h-8 rounded-lg object-contain bg-red-50 p-1 shrink-0"
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
        )}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 leading-snug" title={coupon.discount}>
            {coupon.discount}
          </p>
          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
            <a
              href={coupon.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-red-600 hover:underline"
            >
              {coupon.source}
            </a>
            {coupon.found_on_page && (
              <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 rounded px-1">
                On page
              </span>
            )}
            {coupon.is_site_wide && (
              <span className="text-xs bg-red-50 text-red-500 rounded px-1.5 py-0.5">Site-wide</span>
            )}
          </div>
        </div>
        <span className={`text-xs border rounded-lg px-2 py-0.5 shrink-0 font-semibold ${badgeStyle(coupon.confidence)}`}>
          {coupon.confidence}%
        </span>
      </div>

      {/* Confidence mini-bar */}
      <div className="h-1 bg-red-100 rounded-full overflow-hidden mb-3">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${coupon.confidence}%` }}
          transition={{ delay: index * 0.05 + 0.3, duration: 0.8, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ background: barColor(coupon.confidence) }}
        />
      </div>

      {/* Code box */}
      {coupon.code ? (
        <div className="flex items-center gap-2 mb-3">
          <div className="flex-1 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 font-hud-mono text-sm tracking-widest text-red-700 select-all">
            {coupon.code}
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={copyCode}
            className={`shrink-0 text-xs font-semibold px-3 py-2 rounded-xl transition-colors ${
              copied
                ? "bg-emerald-600 text-white"
                : "bg-red-600 hover:bg-red-500 text-white"
            }`}
          >
            {copied ? "✓ Copied" : "Copy"}
          </motion.button>
        </div>
      ) : (
        <p className="text-xs text-gray-400 italic mb-3">No code needed — deal applied automatically</p>
      )}

      {/* Meta tags */}
      <div className="flex flex-wrap gap-1.5 mb-2">
        {coupon.expiry_date && (
          <span className="text-xs bg-red-50 text-gray-600 rounded-md px-2 py-0.5">
            Expires {coupon.expiry_date}
          </span>
        )}
        {coupon.success_rate != null && (
          <span className="text-xs bg-red-50 text-gray-600 rounded-md px-2 py-0.5">
            {Math.round(coupon.success_rate * 100)}% success
          </span>
        )}
      </div>

      {/* Expand breakdown */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="text-xs text-gray-500 hover:text-red-600 transition-colors font-hud-mono tracking-wide"
      >
        {expanded ? "Hide breakdown ▲" : "Confidence breakdown ▼"}
      </button>

      {expanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
        >
          <ConfidenceMeter score={coupon.confidence} breakdown={coupon.confidence_breakdown} />
        </motion.div>
      )}
    </motion.div>
  );
}
