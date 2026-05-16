interface IconProps {
  size?: number;
  className?: string;
}

/**
 * Iron Man Mark III / Mark VII helmet — accurate proportions:
 * - Angular wedge eyes (wide at temples, narrow at nose bridge)
 * - Mouth grille with horizontal slots
 * - Forehead panel crease
 * - Chin guard
 */
export function IronManHelmet({ size = 32, className = "" }: IconProps) {
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 100 120" fill="none" className={className}>
      {/* ── Main helmet shell ── */}
      <path
        d="M50 4
           C68 4 84 16 88 33
           L90 52 C91 60 90 68 87 74
           L82 87 C78 97 70 104 68 108
           L68 115 L32 115
           L32 108 C30 104 22 97 18 87
           L13 74 C10 68 9 60 10 52
           L12 33 C16 16 32 4 50 4Z"
        fill="#dc2626"
      />

      {/* ── Darker lower faceplate ── */}
      <path
        d="M18 67 L18 87 C22 97 30 104 32 108 L68 108
           C70 104 78 97 82 87 L82 67
           Q66 78 50 78 Q34 78 18 67Z"
        fill="#b91c1c"
      />

      {/* ── Forehead crease — splits upper dome from faceplate ── */}
      <path
        d="M12 55 Q50 50 88 55"
        stroke="#991b1b" strokeWidth="1.5" fill="none" opacity="0.8"
      />

      {/* ── Center vertical ridge ── */}
      <line x1="50" y1="4" x2="50" y2="115" stroke="#991b1b" strokeWidth="1" opacity="0.5" />

      {/* ── LEFT eye — wedge: wide at temple, narrow at nose bridge ── */}
      {/* Points: outer-top, outer-bottom, inner-bottom, inner-top */}
      <polygon points="11,42 11,54 44,50 44,45" fill="#fbbf24" />
      {/* Eye glow layer */}
      <polygon points="11,42 11,54 44,50 44,45" fill="#fef08a" opacity="0.5" />
      {/* Thin bright edge on top */}
      <line x1="11" y1="42" x2="44" y2="45" stroke="#fff7ed" strokeWidth="0.5" opacity="0.7" />

      {/* ── RIGHT eye — mirror ── */}
      <polygon points="89,42 89,54 56,50 56,45" fill="#fbbf24" />
      <polygon points="89,42 89,54 56,50 56,45" fill="#fef08a" opacity="0.5" />
      <line x1="89" y1="42" x2="56" y2="45" stroke="#fff7ed" strokeWidth="0.5" opacity="0.7" />

      {/* ── Brow ridge above eyes — subtle panel ── */}
      <path d="M12 40 Q28 35 44 39" stroke="#991b1b" strokeWidth="1" fill="none" opacity="0.6" />
      <path d="M88 40 Q72 35 56 39" stroke="#991b1b" strokeWidth="1" fill="none" opacity="0.6" />

      {/* ── Cheek panel lines ── */}
      <line x1="11" y1="62" x2="20" y2="73" stroke="#991b1b" strokeWidth="1.5" opacity="0.7" />
      <line x1="89" y1="62" x2="80" y2="73" stroke="#991b1b" strokeWidth="1.5" opacity="0.7" />
      <line x1="13" y1="70" x2="21" y2="78" stroke="#991b1b" strokeWidth="1" opacity="0.5" />
      <line x1="87" y1="70" x2="79" y2="78" stroke="#991b1b" strokeWidth="1" opacity="0.5" />

      {/* ── Mouth grille ── */}
      <rect x="33" y="77" width="34" height="22" rx="3" fill="#991b1b" />
      <line x1="34" y1="81" x2="66" y2="81" stroke="#b91c1c" strokeWidth="1.2" />
      <line x1="34" y1="85" x2="66" y2="85" stroke="#b91c1c" strokeWidth="1.2" />
      <line x1="34" y1="89" x2="66" y2="89" stroke="#b91c1c" strokeWidth="1.2" />
      <line x1="34" y1="93" x2="66" y2="93" stroke="#b91c1c" strokeWidth="1.2" />
      <line x1="34" y1="97" x2="66" y2="97" stroke="#b91c1c" strokeWidth="0.8" />

      {/* ── Chin guard ── */}
      <rect x="36" y="104" width="28" height="11" rx="3" fill="#991b1b" />
      <line x1="50" y1="104" x2="50" y2="115" stroke="#7f1d1d" strokeWidth="0.8" opacity="0.5" />
    </svg>
  );
}

/** Arc Reactor — the chest piece power source */
export function ArcReactor({ size = 24, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      {/* Outer ring */}
      <circle cx="12" cy="12" r="11" stroke="#f59e0b" strokeWidth="1.5" />
      {/* 8 radiating tick marks */}
      <line x1="12" y1="1.5" x2="12" y2="5.5"   stroke="#f59e0b" strokeWidth="2"   strokeLinecap="round" />
      <line x1="22.5" y1="12" x2="18.5" y2="12"  stroke="#f59e0b" strokeWidth="2"   strokeLinecap="round" />
      <line x1="12" y1="22.5" x2="12" y2="18.5"  stroke="#f59e0b" strokeWidth="2"   strokeLinecap="round" />
      <line x1="1.5" y1="12" x2="5.5" y2="12"    stroke="#f59e0b" strokeWidth="2"   strokeLinecap="round" />
      <line x1="19.5" y1="4.5" x2="17" y2="7"    stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="19.5" y1="19.5" x2="17" y2="17"  stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="4.5"  y1="19.5" x2="7" y2="17"   stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="4.5"  y1="4.5"  x2="7" y2="7"    stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" />
      {/* Mid ring */}
      <circle cx="12" cy="12" r="6" stroke="#f59e0b" strokeWidth="1" fill="rgba(245,158,11,0.08)" />
      {/* Inner glow */}
      <circle cx="12" cy="12" r="3.5" fill="rgba(245,158,11,0.25)" />
      {/* Bright core */}
      <circle cx="12" cy="12" r="2" fill="#fef08a" />
      <circle cx="12" cy="12" r="1" fill="white" />
    </svg>
  );
}

/** Repulsor — palm beam icon */
export function Repulsor({ size = 20, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className}>
      <circle cx="10" cy="10" r="9"   stroke="#fbbf24" strokeWidth="1.5" />
      <circle cx="10" cy="10" r="5.5" stroke="#f59e0b" strokeWidth="1"   fill="rgba(245,158,11,0.1)" />
      <circle cx="10" cy="10" r="3"   fill="rgba(254,240,138,0.7)" />
      <circle cx="10" cy="10" r="1.5" fill="white" />
      <line x1="10" y1="1" x2="10" y2="4"   stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="10" y1="16" x2="10" y2="19" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="1"  y1="10" x2="4"  y2="10" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="16" y1="10" x2="19" y2="10" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** JARVIS HUD targeting reticle — circular scanner ring */
export function JarvisReticle({ size = 120, className = "" }: IconProps) {
  const cx = size / 2;
  const r1 = size * 0.47;
  const r2 = size * 0.38;
  const r3 = size * 0.26;
  const dash1 = (2 * Math.PI * r1 * 0.18).toFixed(1);
  const gap1  = (2 * Math.PI * r1 * 0.07).toFixed(1);
  const dash2 = (2 * Math.PI * r2 * 0.12).toFixed(1);
  const gap2  = (2 * Math.PI * r2 * 0.13).toFixed(1);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" className={className}>
      {/* Outer dashed ring */}
      <circle cx={cx} cy={cx} r={r1}
        stroke="#f59e0b" strokeWidth="1"
        strokeDasharray={`${dash1} ${gap1}`}
        opacity="0.5"
      />
      {/* Mid segmented ring */}
      <circle cx={cx} cy={cx} r={r2}
        stroke="#dc2626" strokeWidth="1.5"
        strokeDasharray={`${dash2} ${gap2}`}
        opacity="0.6"
      />
      {/* Inner solid ring */}
      <circle cx={cx} cy={cx} r={r3}
        stroke="#f59e0b" strokeWidth="1"
        opacity="0.4"
      />
      {/* Crosshair lines */}
      <line x1={cx} y1={size * 0.04} x2={cx} y2={size * 0.22}
        stroke="#f59e0b" strokeWidth="1" opacity="0.5" />
      <line x1={cx} y1={size * 0.78} x2={cx} y2={size * 0.96}
        stroke="#f59e0b" strokeWidth="1" opacity="0.5" />
      <line x1={size * 0.04} y1={cx} x2={size * 0.22} y2={cx}
        stroke="#f59e0b" strokeWidth="1" opacity="0.5" />
      <line x1={size * 0.78} y1={cx} x2={size * 0.96} y2={cx}
        stroke="#f59e0b" strokeWidth="1" opacity="0.5" />
      {/* Corner tick marks */}
      {[45, 135, 225, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x1 = cx + r1 * 0.85 * Math.cos(rad);
        const y1 = cx + r1 * 0.85 * Math.sin(rad);
        const x2 = cx + r1 * 1.0  * Math.cos(rad);
        const y2 = cx + r1 * 1.0  * Math.sin(rad);
        return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#f59e0b" strokeWidth="1.5" opacity="0.7" />;
      })}
      {/* Center dot */}
      <circle cx={cx} cy={cx} r={size * 0.03} fill="#f59e0b" opacity="0.6" />
    </svg>
  );
}

/** Large decorative helmet silhouette for hero background */
export function IronManHelmetHero({ size = 280, className = "" }: IconProps) {
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 100 120" fill="none" className={className}>
      {/* Main shell */}
      <path
        d="M50 4 C68 4 84 16 88 33 L90 52 C91 60 90 68 87 74
           L82 87 C78 97 70 104 68 108 L68 115 L32 115
           L32 108 C30 104 22 97 18 87 L13 74 C10 68 9 60 10 52
           L12 33 C16 16 32 4 50 4Z"
        fill="#dc2626" fillOpacity="0.1"
        stroke="#dc2626" strokeOpacity="0.3" strokeWidth="1.5"
      />
      {/* Lower faceplate */}
      <path
        d="M18 67 L18 87 C22 97 30 104 32 108 L68 108
           C70 104 78 97 82 87 L82 67 Q66 78 50 78 Q34 78 18 67Z"
        fill="#dc2626" fillOpacity="0.06"
      />
      {/* Center ridge */}
      <line x1="50" y1="4" x2="50" y2="115" stroke="#dc2626" strokeOpacity="0.18" strokeWidth="1" />
      {/* Forehead crease */}
      <path d="M12 55 Q50 50 88 55" stroke="#dc2626" strokeOpacity="0.2" strokeWidth="1.5" fill="none" />
      {/* LEFT eye */}
      <polygon points="11,42 11,54 44,50 44,45" fill="#f59e0b" fillOpacity="0.45" />
      {/* RIGHT eye */}
      <polygon points="89,42 89,54 56,50 56,45" fill="#f59e0b" fillOpacity="0.45" />
      {/* Eye glow */}
      <polygon points="11,42 11,54 44,50 44,45" fill="#fef08a" fillOpacity="0.2" />
      <polygon points="89,42 89,54 56,50 56,45" fill="#fef08a" fillOpacity="0.2" />
      {/* Cheek lines */}
      <line x1="11" y1="62" x2="20" y2="73" stroke="#dc2626" strokeOpacity="0.2" strokeWidth="1.5" />
      <line x1="89" y1="62" x2="80" y2="73" stroke="#dc2626" strokeOpacity="0.2" strokeWidth="1.5" />
      {/* Mouth grille */}
      <rect x="33" y="77" width="34" height="22" rx="3" fill="#dc2626" fillOpacity="0.07" stroke="#dc2626" strokeOpacity="0.2" strokeWidth="1" />
      <line x1="34" y1="83" x2="66" y2="83" stroke="#dc2626" strokeOpacity="0.15" strokeWidth="1" />
      <line x1="34" y1="89" x2="66" y2="89" stroke="#dc2626" strokeOpacity="0.15" strokeWidth="1" />
      <line x1="34" y1="95" x2="66" y2="95" stroke="#dc2626" strokeOpacity="0.15" strokeWidth="1" />
      {/* Chin */}
      <rect x="36" y="104" width="28" height="11" rx="3" fill="#dc2626" fillOpacity="0.08" stroke="#dc2626" strokeOpacity="0.2" strokeWidth="1" />
    </svg>
  );
}
