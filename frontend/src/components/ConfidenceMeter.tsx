import type { ConfidenceBreakdown } from "../api/coupons";

interface Props {
  score: number;
  breakdown: ConfidenceBreakdown;
}

const segments = [
  { key: "not_expired", label: "Not expired", max: 30 },
  { key: "recently_verified", label: "Recently verified", max: 25 },
  { key: "trusted_source", label: "Trusted source", max: 20 },
  { key: "high_success_rate", label: "Success rate", max: 15 },
  { key: "site_wide", label: "Site-wide", max: 10 },
] as const;

function scoreColor(score: number) {
  if (score >= 70) return "text-emerald-400";
  if (score >= 40) return "text-amber-400";
  return "text-red-400";
}

function barColor(score: number) {
  if (score >= 70) return "bg-emerald-500";
  if (score >= 40) return "bg-amber-500";
  return "bg-red-500";
}

export default function ConfidenceMeter({ score, breakdown }: Props) {
  return (
    <div className="mt-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-400 uppercase tracking-wider">Confidence</span>
        <span className={`text-sm font-bold ${scoreColor(score)}`}>{score}%</span>
      </div>

      {/* Main bar */}
      <div className="h-2 bg-gray-700 rounded-full overflow-hidden mb-3">
        <div
          className={`h-full rounded-full transition-all duration-700 ${barColor(score)}`}
          style={{ width: `${score}%` }}
        />
      </div>

      {/* Breakdown */}
      <div className="space-y-1">
        {segments.map(({ key, label, max }) => {
          const val = breakdown[key];
          const pct = (val / max) * 100;
          return (
            <div key={key} className="flex items-center gap-2">
              <div className="w-28 text-xs text-gray-500 shrink-0">{label}</div>
              <div className="flex-1 h-1 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${val > 0 ? "bg-indigo-500" : "bg-gray-700"}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-xs text-gray-500 w-6 text-right">{val}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
