import { useState } from "react";
import type { Coupon } from "../api/coupons";
import ConfidenceMeter from "./ConfidenceMeter";

interface Props {
  coupon: Coupon;
}

export default function CouponCard({ coupon }: Props) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  function copyCode() {
    if (!coupon.code) return;
    navigator.clipboard.writeText(coupon.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const badgeClass =
    coupon.confidence >= 70
      ? "bg-emerald-900 text-emerald-300 border-emerald-700"
      : coupon.confidence >= 40
      ? "bg-amber-900 text-amber-300 border-amber-700"
      : "bg-red-900 text-red-300 border-red-700";

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-indigo-600 transition-colors">
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white truncate" title={coupon.discount}>
            {coupon.discount}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            via{" "}
            <a
              href={coupon.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-400 hover:underline"
            >
              {coupon.source}
            </a>
            {coupon.found_on_page && (
              <span className="ml-2 text-xs bg-blue-900 text-blue-300 border border-blue-700 rounded px-1">
                Found on page
              </span>
            )}
          </p>
        </div>
        <span className={`text-xs border rounded px-2 py-0.5 shrink-0 font-medium ${badgeClass}`}>
          {coupon.confidence}% confident
        </span>
      </div>

      {/* Code box */}
      {coupon.code ? (
        <div className="mt-3 flex items-center gap-2">
          <div className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 font-mono text-sm tracking-widest text-indigo-300 select-all">
            {coupon.code}
          </div>
          <button
            onClick={copyCode}
            className="shrink-0 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-3 py-2 rounded-lg transition-colors"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      ) : (
        <div className="mt-3 text-xs text-gray-500 italic">No code needed — deal applied automatically</div>
      )}

      {/* Tags */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {coupon.is_site_wide && (
          <span className="text-xs bg-gray-800 text-gray-400 rounded px-2 py-0.5">Site-wide</span>
        )}
        {coupon.expiry_date && (
          <span className="text-xs bg-gray-800 text-gray-400 rounded px-2 py-0.5">
            Expires {coupon.expiry_date}
          </span>
        )}
        {coupon.success_rate !== null && coupon.success_rate !== undefined && (
          <span className="text-xs bg-gray-800 text-gray-400 rounded px-2 py-0.5">
            {Math.round(coupon.success_rate * 100)}% success rate
          </span>
        )}
      </div>

      {/* Expandable confidence meter */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="mt-3 text-xs text-gray-600 hover:text-gray-400 transition-colors"
      >
        {expanded ? "Hide breakdown ▲" : "Show confidence breakdown ▼"}
      </button>

      {expanded && (
        <ConfidenceMeter score={coupon.confidence} breakdown={coupon.confidence_breakdown} />
      )}
    </div>
  );
}
