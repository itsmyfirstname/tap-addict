import type { ReactNode } from 'react';
import { Dots, Leaf, Line, Shadow, Shine, Star, Steam, type ChainArt } from './parts';

/** Trim colour per working tier: wood, silver, gold, ruby. */
const TRIM = ['#c98a4b', '#b9c8d0', '#ffc93c', '#e8455a'];

/**
 * The first levels are inert parts with their own drawings, so they never look tappable.
 * Working tiers share a drawing, with recoloured trim and a star per upgrade.
 */
function tiers(parts: readonly ReactNode[], count: number, draw: (trim: string, tier: number) => ReactNode): ChainArt {
  const working = Array.from({ length: count }, (_, i) => {
    const stars = i;
    return (
      <>
        <Shadow rx={26} y={58} />
        {draw(TRIM[i], i + 1)}
        {Array.from({ length: stars }, (_, n) => (
          <Star key={n} x={32 + (n - (stars - 1) / 2) * 9} y={56} s={0.5} />
        ))}
      </>
    );
  });
  return [...parts, ...working];
}

const wickerScraps = (
  <>
    <Shadow rx={24} />
    <Line d="M10 48q22-34 44-30M10 34q24 2 44 18M18 54q4-26 22-42" w={7} />
    <Line d="M10 48q22-34 44-30M10 34q24 2 44 18M18 54q4-26 22-42" c="#d9a066" w={3.5} />
  </>
);

const smallCrate = (
  <>
    <Shadow rx={25} y={57} />
    <rect x="8" y="17" width="48" height="38" rx="2" fill="#a5703a" />
    <path d="M6 17h52v10H6ZM6 31h52v10H6ZM6 45h52v10H6Z" fill="#d9a066" />
    <Dots at={[[11, 22], [53, 22], [11, 36], [53, 36], [11, 50], [53, 50]]} c="#5b3420" />
  </>
);

const portafilter = (
  <>
    <Shadow rx={24} />
    <path d="M36 32L59 14" strokeWidth="11" />
    <path d="M36 32L59 14" stroke="#4a3228" strokeWidth="7" />
    <path d="M7 32h34q0 16-17 16T7 32Z" fill="#b9c8d0" />
    <ellipse cx="24" cy="32" rx="17" ry="6" fill="#6b3b22" />
    <path d="M20 47v6M28 47v6" strokeWidth="4" />
  </>
);

const mokaPot = (
  <>
    <Shadow rx={18} y={58} />
    <path d="M43 20h11v18" strokeWidth="5" fill="none" />
    <path d="M17 34h28l4 22H13Z" fill="#b9c8d0" />
    <path d="M13 14l6 3h26l-4 17H20Z" fill="#dfe8ec" />
    <path d="M19 17q12-9 26 0Z" fill="#b9c8d0" />
    <circle cx="32" cy="9" r="3.5" fill="#4a3228" />
    <Line d="M24 36l-2 18M38 36l2 18" w={1.5} />
    <Shine d="M24 21l1 9" />
  </>
);

const norenCurtain = (
  <>
    <path d="M4 12h56" strokeWidth="6" />
    <path d="M4 12h56" stroke="#c98a4b" strokeWidth="3" />
    <path d="M8 14h15v36H8ZM24.5 14h15v36h-15ZM41 14h15v36H41Z" fill="#3f6fa8" />
    <circle cx="32" cy="31" r="9" fill="#fff3d6" stroke="none" />
    <Line d="M24.5 14v36M39.5 14v36" />
  </>
);

const brothPot = (
  <>
    <Shadow rx={22} y={57} />
    <path d="M8 32H3v9h6M56 32h5v9h-6" fill="none" strokeWidth="3.5" />
    <path d="M8 24h48v24q0 8-8 8H16q-8 0-8-8Z" fill="#b9c8d0" />
    <ellipse cx="32" cy="24" rx="24" ry="7" fill="#f7dfae" />
    <Dots at={[[22, 24], [33, 26], [42, 23]]} r={2} c="#d9a23c" />
    <Shine d="M15 35v12" />
    <Steam x={32} y={4} />
  </>
);

const clayComal = (
  <>
    <Shadow rx={26} y={50} />
    <path d="M4 32q0 16 28 16t28-16Z" fill="#a8502e" />
    <ellipse cx="32" cy="32" rx="28" ry="11" fill="#c8643b" />
    <ellipse cx="32" cy="32" rx="20" ry="7" fill="#a8502e" strokeWidth="1.5" />
  </>
);

const stoneMetate = (
  <>
    <Shadow rx={25} y={57} />
    <path d="M12 42l-3 14h8l3-10M52 36l3 20h-8l-4-14" fill="#6f7b81" />
    <path d="M5 38q26 4 53-14l2 8Q34 52 7 47Z" fill="#8c9aa1" />
    <rect x="13" y="20" width="36" height="11" rx="5.5" fill="#aab6bc" transform="rotate(-14 31 26)" />
    <Dots at={[[20, 43], [31, 41], [43, 36]]} r={1.3} c="#5f6b70" />
  </>
);

const seedlingPot = (
  <>
    <Shadow rx={16} y={58} />
    <Line d="M32 36V22" c="#2f7a3d" w={3} />
    <Leaf x={32} y={27} r={-50} s={0.9} c="#7ed09a" />
    <Leaf x={32} y={27} r={50} s={0.9} />
    <path d="M17 40h30l-4 17H21Z" fill="#c8643b" />
    <rect x="14" y="33" width="36" height="9" rx="2" fill="#d9774a" />
  </>
);

export const pantry = tiers([wickerScraps, smallCrate], 4, (trim, tier) => (
  <>
    <path d="M12 30q0-24 20-24t20 24" fill="none" strokeWidth="6" />
    <path d="M12 30q0-24 20-24t20 24" fill="none" stroke={trim} strokeWidth="3" />
    <rect x="36" y="11" width="9" height="26" rx="4.5" fill="#e9a24b" transform="rotate(18 40 24)" />
    <Line d="M38 19l6 1M37 25l6 1" c="#fff3d6" />
    <path d="M14 31q1-14 11-14t11 14Z" fill="#f7ead2" />
    {tier >= 2 && <circle cx="32" cy="27" r="6" fill="#e8455a" />}
    {tier >= 3 && <Leaf x={17} y={29} r={-30} s={0.75} />}
    <path d="M7 32h50l-5 22q-20 5-40 0Z" fill="#d9a066" />
    <Line d="M12 40h40M14 47h36M22 34l2 20M32 34v21M42 34l-2 20" c="#a5703a" />
    <rect x="5" y="28" width="54" height="7" rx="3.5" fill={trim} />
  </>
));

export const espresso = tiers([portafilter, mokaPot], 3, (trim, tier) => (
  <>
    {tier >= 2 && <Steam x={32} y={0} />}
    <rect x="13" y="9" width="38" height="8" rx="3" fill={trim} />
    <rect x="8" y="15" width="48" height="16" rx="4" fill="#d8503f" />
    <rect x="13" y="30" width="38" height="20" fill="#5c4a45" />
    <rect x="7" y="48" width="50" height="8" rx="3" fill={trim} />
    <circle cx="18" cy="23" r="4.5" fill="#fff" />
    <Line d="M18 23l2-2" w={1.5} />
    <Dots at={[[42, 23], [49, 23]]} r={2.5} c="#ffe08a" />
    <path d="M24 30h16v5H24Z" fill={trim} />
    <Line d="M29 36v3M35 36v3" c="#c98a4b" />
    <path d="M25 39h14q0 9-7 9t-7-9Z" fill="#fff" />
    <Shine d="M13 19h16" />
  </>
));

export const ramen = tiers([norenCurtain, brothPot], 3, (trim, tier) => (
  <>
    <path d="M11 24v32M53 24v32" strokeWidth="4" fill="none" />
    <rect x="13" y="25" width="38" height="15" fill="#ffe3a0" />
    <path d="M3 24L13 8h38l10 16Z" fill="#c0392b" />
    <path d="M18 8L13 24h9l3-16ZM32 8h-3l-1 16h8L35 8ZM46 8l5 16h-9L39 8Z" fill="#fff3d6" strokeWidth="1.5" />
    <path d="M14 24h10v9H14ZM27 24h10v9H27ZM40 24h10v9H40Z" fill="#3f6fa8" />
    <path d="M21 35h22q-1 9-11 9t-11-9Z" fill="#fff" />
    <Line d="M25 35q3-4 7 0t7 0" c="#d9a23c" />
    <rect x="6" y="42" width="52" height="14" rx="3" fill={trim} />
    <Line d="M10 46h44" c="#fff3d6" />
    {tier >= 2 && <ellipse cx="7" cy="31" rx="4.5" ry="6" fill="#e8455a" />}
    {tier >= 2 && <ellipse cx="57" cy="31" rx="4.5" ry="6" fill="#e8455a" />}
  </>
));

export const masa = tiers([clayComal, stoneMetate], 3, (trim, tier) => (
  <>
    <path d="M44 20L58 6" strokeWidth="7" fill="none" />
    <path d="M44 20L58 6" stroke={trim} strokeWidth="3.5" fill="none" />
    <circle cx="58" cy="7" r="4" fill="#e8455a" />
    <ellipse cx="32" cy="19" rx="23" ry="7" fill={trim} />
    <path d="M9 19v6q23 13 46 0v-6q-23 13-46 0Z" fill={trim} />
    <ellipse cx="32" cy="34" rx="21" ry="6" fill="#f6cf7a" />
    <Dots at={[[22, 35], [31, 37], [41, 35]]} r={1.5} c="#c98526" />
    <path d="M7 37q25 12 50 0v14q-25 9-50 0Z" fill="#8c9aa1" />
    {tier >= 2 && <Line d="M12 46l5-3 5 5 5-4 5 5 5-5 5 4 5-5 5 3" c="#ffd98a" />}
    <Shine d="M15 18q6-3 12-3" />
  </>
));

export const windowbox = tiers([seedlingPot], 3, (trim, tier) => (
  <>
    <rect x="9" y="4" width="46" height="38" rx="3" fill="#fff" />
    <rect x="13" y="8" width="38" height="32" fill="#aee0f5" />
    <Line d="M32 8v32M13 22h38" c="#fff" w={3} />
    <Leaf x={16} y={42} r={-15} s={1.05} />
    <Leaf x={27} y={42} r={8} s={1.25} c="#7ed09a" />
    <Leaf x={38} y={42} r={-8} s={1.25} c="#4a9e44" />
    <Leaf x={49} y={42} r={15} s={1.05} c="#8bc34a" />
    {tier >= 2 && <circle cx="21" cy="29" r="3.5" fill="#f7a8b8" />}
    {tier >= 2 && <circle cx="44" cy="28" r="3.5" fill="#ffd23f" />}
    {tier >= 3 && <circle cx="33" cy="24" r="3.5" fill="#e8455a" />}
    <rect x="4" y="39" width="56" height="17" rx="3" fill={trim} />
    <Line d="M9 44h46" c="#fff3d6" />
  </>
));
