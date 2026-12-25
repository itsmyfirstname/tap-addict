const SKIN = ['#f8d3b0', '#e8b48a', '#c98a5e', '#8f5a3c'];
const HAIR = ['#3a2318', '#8a4f2d', '#d9a23c', '#1f2430', '#a83c32'];
const SHIRT = ['#e8705a', '#4db6ac', '#5b7fd6', '#a06be0', '#ffc93c', '#5fb35a'];

/** Traveler portrait, derived from the name so a returning customer always looks the same. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  const hash = Array.from(name).reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const skin = SKIN[hash % SKIN.length];
  const hair = HAIR[(hash >>> 3) % HAIR.length];
  const shirt = SHIRT[(hash >>> 6) % SHIRT.length];
  const longHair = (hash >>> 9) % 2 === 0;

  return (
    <svg viewBox="0 0 48 48" className={className} stroke="#5b3420" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill="#ffe9c4" />
      {longHair && <path d="M10 36V21a14 14 0 0 1 28 0v15Z" fill={hair} />}
      <path d="M8 43q2-10 16-10t16 10a23 23 0 0 1-32 0Z" fill={shirt} />
      <circle cx="24" cy="23" r="11" fill={skin} />
      <path d="M12 22q0-13 12-13t12 13q-7-1-10-6-4 6-14 6Z" fill={hair} />
      <path d="M20 24v1M28 24v1M20 29q4 3 8 0" fill="none" />
    </svg>
  );
}
