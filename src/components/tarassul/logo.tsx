import { ORG } from "@/data/session";

/** Lens-shaped feather between a root and a tip. */
function feather(sx: number, sy: number, tx: number, ty: number, width: number) {
  const dx = tx - sx;
  const dy = ty - sy;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * width;
  const ny = (dx / len) * width;
  const mx = sx + dx * 0.45;
  const my = sy + dy * 0.45;
  const f = (n: number) => n.toFixed(1);
  return `M${f(sx)} ${f(sy)}Q${f(mx + nx)} ${f(my + ny)} ${f(tx)} ${f(ty)}Q${f(mx - nx)} ${f(my - ny)} ${f(sx)} ${f(sy)}Z`;
}
const wingTips: [number, number, number][] = [
  [27, 20, 5],
  [18, 30, 5.5],
  [15, 43, 5.5],
  [18, 56, 5],
  [25, 67, 4.5],
  [34, 75, 4],
];
const tailTips: [number, number][] = [
  [48, 98],
  [54, 102],
  [60, 104],
  [66, 102],
  [72, 98],
];
/**
 * Visual mark of the model: a simplified Yemeni eagle on a shield.
 * It is an illustrative emblem for this prototype, not an official state seal.
 */
export function Emblem({ size = 44, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      className={`emblem ${className}`}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={`شعار ${ORG.name}`}
    >
      <path
        className="emblem-field"
        d="M60 5 104 19v41c0 27-19 45-44 55C35 105 16 87 16 60V19Z"
      />
      <path
        className="emblem-frame"
        pathLength={1}
        d="M60 5 104 19v41c0 27-19 45-44 55C35 105 16 87 16 60V19Z"
      />
      <path
        className="emblem-inner"
        pathLength={1}
        d="M60 11.5 98.5 23.5v36.5c0 23.5-16.5 39.5-38.5 48.5C38 99.5 21.5 83.5 21.5 60V23.5Z"
      />
      {[1, -1].map((side) => (
        <g
          key={side}
          className={`emblem-wing ${side === 1 ? "emblem-wing-start" : "emblem-wing-end"}`}
          transform={side === -1 ? "translate(120 0) scale(-1 1)" : undefined}
        >
          {wingTips.map(([x, y, w], i) => (
            <path
              key={i}
              className={`emblem-feather emblem-feather-${i}`}
              d={feather(53, 52, x, y, w)}
            />
          ))}
        </g>
      ))}
      <g className="emblem-tail">
        {tailTips.map(([x, y], i) => (
          <path key={i} className="emblem-feather" d={feather(60, 76, x, y, 3.4)} />
        ))}
      </g>
      <path className="emblem-body" d="M51 44c0-5 4-8 9-8s9 3 9 8l2 24c0 9-5 15-11 19-6-4-11-10-11-19Z" />
      <path
        className="emblem-body"
        d="M60 22c5.200 0 8.800 3.400 9.200 7.800L77 33.5l-8.200 2.300C67.5 39.5 64.200 42 60 42c-5.300 0-9.300-4.200-9.300-10S54.700 22 60 22Z"
      />
      <circle className="emblem-eye" cx="63.5" cy="30" r="1.5" />
      <g className="emblem-crest">
        <path className="emblem-crest-edge" d="M51.5 50h17v13.5c0 5-3.800 8.300-8.5 10.300-4.700-2-8.5-5.300-8.5-10.300Z" />
        <path className="flag-red" d="M53 51.5h14v6H53Z" />
        <path className="flag-white" d="M53 57.5h14v6H53Z" />
        <path className="flag-black" d="M53 63.5h14c0 4-3 6.800-7 8.600-4-1.800-7-4.600-7-8.600Z" />
      </g>
    </svg>
  );
}
/** Emblem beside the organisation name; the Arabic text stays real text. */
export function BrandLockup({
  size = 44,
  tagline = ORG.system,
  className = "",
}: {
  size?: number;
  tagline?: string;
  className?: string;
}) {
  return (
    <div className={`brand-lockup ${className}`}>
      <Emblem size={size} />
      <div className="brand-text">
        <strong>{ORG.name}</strong>
        {tagline && <span>{tagline}</span>}
      </div>
    </div>
  );
}
