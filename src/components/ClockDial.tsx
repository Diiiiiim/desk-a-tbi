/**
 * ClockDial — Cadran d'horloge 12 h avec la période colorée et une icône au centre
 * Ex. : activités du matin → <ClockDial icon="sunrise" from={10} to={12} color="#FFD600" />
 */
import Ic from "@/components/Ic";

interface ClockDialProps {
  icon: string;
  from: number; // heure de début (0-24)
  to: number;   // heure de fin (0-24)
  color: string;
  size?: number;
}

function polar(cx: number, cy: number, r: number, hour: number) {
  const a = ((hour % 12) * 30 - 90) * (Math.PI / 180);
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

export default function ClockDial({ icon, from, to, color, size = 200 }: ClockDialProps) {
  const c = 100;
  const R = 92;
  const sweep = ((to - from) % 12 + 12) % 12 || 12; // durée en heures (1..12)
  const large = sweep > 6 ? 1 : 0;
  const p1 = polar(c, c, R, from);
  const p2 = polar(c, c, R, from + sweep);
  const wedge = `M ${c} ${c} L ${p1.x} ${p1.y} A ${R} ${R} 0 ${large} 1 ${p2.x} ${p2.y} Z`;
  const rim = `M ${p1.x} ${p1.y} A ${R} ${R} 0 ${large} 1 ${p2.x} ${p2.y}`;

  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden="true">
        <circle cx={c} cy={c} r={R} fill="oklch(0.14 0.04 240)" stroke="oklch(0.35 0.04 240)" strokeWidth="2" />
        <path d={wedge} fill={color} fillOpacity="0.28" />
        <path d={rim} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = polar(c, c, R - 4, i);
          const b = polar(c, c, R - (i % 3 === 0 ? 14 : 9), i);
          return (
            <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
              stroke={i % 3 === 0 ? "#fff" : "oklch(0.60 0.03 240)"} strokeWidth={i % 3 === 0 ? 3 : 2} strokeLinecap="round" />
          );
        })}
        {[12, 3, 6, 9].map(n => {
          const p = polar(c, c, R - 25, n);
          return (
            <text key={n} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central"
              fontFamily="'Baloo 2', sans-serif" fontWeight="800" fontSize="15" fill="oklch(0.80 0.02 240)">{n}</text>
          );
        })}
        <circle cx={c} cy={c} r="36" fill="oklch(0.18 0.04 240)" stroke={color} strokeOpacity="0.6" strokeWidth="2" />
      </svg>
      <div
        style={{
          position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
          color: "#fff",
        }}
      >
        <Ic n={icon} size={size * 0.26} strokeWidth={1.8} />
      </div>
    </div>
  );
}
