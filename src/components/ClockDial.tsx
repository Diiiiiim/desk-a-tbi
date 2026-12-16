/**
 * ClockDial — Pictogramme « cadran d'horloge » : période colorée + pictogramme central
 * picto="group" → deux personnages (activités) ; picto="meal" → assiette, fourchette, couteau (repas)
 * Ex. : <ClockDial picto="group" from={10} to={12} color="#FFB300" />
 */
interface ClockDialProps {
  picto: "group" | "meal";
  from: number; // heure de début (0-24)
  to: number;   // heure de fin (0-24)
  color: string;
  size?: number;
}

const INK = "#1F2A44";
const R = 72;

function polar(hour: number, r = R) {
  const a = ((hour % 12) * 30 - 90) * (Math.PI / 180);
  return { x: r * Math.cos(a), y: r * Math.sin(a) };
}

export default function ClockDial({ picto, from, to, color, size = 220 }: ClockDialProps) {
  const sweep = ((to - from) % 12 + 12) % 12 || 12; // durée en heures
  const large = sweep > 6 ? 1 : 0;
  const p1 = polar(from);
  const p2 = polar(from + sweep);
  const arc = `A ${R} ${R} 0 ${large} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;

  return (
    <svg viewBox="-100 -100 200 200" width={size} height={size} aria-hidden="true" style={{ flexShrink: 0 }}>
      <circle r="76" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
      <path d={`M 0 0 L ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} ${arc} Z`} fill={color} fillOpacity="0.35" />
      <path d={`M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} ${arc}`} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" />
      <g stroke={INK} strokeWidth="3" strokeLinecap="round">
        {Array.from({ length: 12 }).map((_, i) => {
          const long = i % 3 === 0;
          const a = polar(i, 68);
          const b = polar(i, long ? 58 : 62);
          return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
        })}
      </g>
      {[from, to].map((h, i) => {
        const p = polar(h, 86);
        return (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="13" fill={color} stroke={INK} strokeWidth="2.5" />
            <text
              x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central"
              fontFamily="'Baloo 2', sans-serif" fontWeight="800" fontSize="15" fill={INK}
            >
              {h}
            </text>
          </g>
        );
      })}
      <circle r="40" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
      {picto === "group" ? (
        <g fill={INK}>
          <circle cx="-12" cy="-12" r="8" />
          <circle cx="12" cy="-12" r="8" />
          <rect x="-24" y="-1" width="22" height="22" rx="9" />
          <rect x="2" y="-1" width="22" height="22" rx="9" />
        </g>
      ) : (
        <g fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <circle r="15" strokeWidth="3.5" />
          <circle r="7" strokeWidth="2.5" />
          <path d="M-31 -16 V-6 Q-31 0 -27 0 Q-23 0 -23 -6 V-16" />
          <line x1="-27" y1="-16" x2="-27" y2="18" />
          <path d="M25 -16 C33 -12 33 -2 29 4 H25 Z" fill={INK} />
          <line x1="25" y1="4" x2="25" y2="18" />
        </g>
      )}
    </svg>
  );
}
