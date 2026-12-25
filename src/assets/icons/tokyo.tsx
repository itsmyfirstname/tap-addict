import { Dots, Leaf, Line, Plate, Shadow, Shine, Star, Steam, type ChainArt } from './parts';

const RICE = '#fffdf6';
const NORI = '#2f4538';
const SALMON = '#ff8a5c';
const LACQUER = '#c0392b';

const Nigiri = ({ x, y, c, s = 1 }: { x: number; y: number; c: string; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeWidth={2 / s}>
    <rect x="-18" y="0" width="36" height="14" rx="7" fill={RICE} />
    <path d="M-21 3Q-18-12 0-12T21 3Q10 7 0 4T-21 3Z" fill={c} />
    <path d="M-9-9l-4 9M1-11l-3 11M11-9l-2 9" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth={2 / s} />
  </g>
);

const Maki = ({ x, y, r, c }: { x: number; y: number; r: number; c: string }) => (
  <>
    <circle cx={x} cy={y} r={r} fill={NORI} />
    <circle cx={x} cy={y} r={r * 0.75} fill={RICE} stroke="none" />
    <circle cx={x} cy={y} r={r * 0.35} fill={c} strokeWidth="1.5" />
  </>
);

const Shrimp = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <path d="M-4-14l-6-8 9 2 5-6 3 9Z" fill="#e8455a" />
    <path d="M-6-14q7-5 13 0 5 16 1 29-7 6-14 0-5-14 0-29Z" fill="#f4bd5a" />
    <path d="M-3-5l3 3M3 1l-4 4M-2 11l4-2" fill="none" stroke="#c98526" strokeWidth="2" />
  </g>
);

export const tokyo: ChainArt = [
  // Rice Ball
  <>
    <Shadow rx={20} />
    <circle cx="32" cy="34" r="21" fill={RICE} />
    <Line d="M22 30l3 2M38 24l-3 2M41 38l-3-1M27 43l3-1M31 33l2 2" c="#d8ccb0" />
    <Shine d="M17 30q3-8 9-10" />
  </>,
  // Onigiri
  <>
    <Shadow rx={22} />
    <path d="M32 9q5 0 8 6l16 29q4 9-6 10H14q-10-1-6-10l16-29q3-6 8-6Z" fill={RICE} />
    <path d="M22 35h20v19H22Z" fill={NORI} />
    <Line d="M30 20l3 2M22 29l3-1M41 29l-3-1" c="#d8ccb0" />
  </>,
  // Nigiri
  <>
    <Shadow rx={26} y={53} />
    <Nigiri x={32} y={33} c={SALMON} s={1.25} />
  </>,
  // Maki
  <>
    <Shadow rx={27} />
    <Maki x={32} y={20} r={13} c="#ffd23f" />
    <Maki x={18} y={41} r={13} c={SALMON} />
    <Maki x={46} y={41} r={13} c="#7cb342" />
  </>,
  // Bento
  <>
    <Shadow rx={27} />
    <rect x="5" y="13" width="54" height="41" rx="6" fill={LACQUER} />
    <rect x="10" y="18" width="21" height="31" rx="3" fill={RICE} />
    <circle cx="20.5" cy="33" r="5" fill="#e8455a" />
    <rect x="35" y="18" width="19" height="14" rx="3" fill="#ffe08a" />
    <rect x="35" y="36" width="19" height="13" rx="3" fill="#5a2a1c" />
    <path d="M37 29q7-13 15 0Z" fill={SALMON} />
    <g fill="#7cb342">
      <circle cx="40" cy="43" r="4" />
      <circle cx="49" cy="43" r="4" />
    </g>
  </>,
  // Tonkotsu Ramen
  <>
    <Shadow rx={20} y={58} />
    <Line d="M37 23L54 3M43 24L60 7" c="#a05a2c" w={3.5} />
    <path d="M5 28h54q-2 21-18 27H23Q7 49 5 28Z" fill={LACQUER} />
    <ellipse cx="32" cy="28" rx="27" ry="9" fill="#f7dfae" />
    <Line d="M12 28q4-4 8 0t8 0 8 0M17 32q4-4 8 0t8 0" c="#d9a23c" />
    <ellipse cx="42" cy="26" rx="8" ry="5" fill="#fff" />
    <ellipse cx="42" cy="26" rx="4" ry="2.5" fill="#ffa726" stroke="none" />
    <path d="M13 24V13h10v12Z" fill={NORI} />
    <Dots at={[[30, 24], [33, 32], [27, 27]]} r={1.8} c="#5fb35a" />
    <Line d="M14 42q4-5 8 0t8 0 8 0 8 0" c="#ffd98a" />
  </>,
  // Tempura Platter
  <>
    <Plate y={51} c="#dbe9ef" />
    <Leaf x={14} y={47} r={-35} s={0.9} />
    <Shrimp x={20} y={33} r={-14} />
    <Shrimp x={45} y={33} r={16} />
    <Shrimp x={32} y={31} r={0} />
    <ellipse cx="50" cy="49" rx="8" ry="4" fill={NORI} />
  </>,
  // Omakase Boat
  <>
    <Shadow rx={24} y={59} />
    <path d="M32 34V5" strokeWidth="3" fill="none" />
    <path d="M33 6q18 4 17 19-9-3-17 0Z" fill={RICE} />
    <circle cx="41" cy="16" r="4" fill={LACQUER} stroke="none" />
    <Nigiri x={19} y={34} c={SALMON} s={0.55} />
    <Nigiri x={43} y={34} c="#e8455a" s={0.55} />
    <path d="M2 34q8 7 30 7t30-7q-2 21-15 22H17Q4 55 2 34Z" fill="#c98a4b" />
    <Line d="M8 45q24 7 48 0" c="#8a5428" />
    <Leaf x={9} y={38} r={-25} s={0.6} />
  </>,
  // Imperial Kaiseki
  <>
    <path d="M9 50h46l4 8H5Z" fill="#2b1a16" />
    <path d="M4 42h56v8H4Z" fill={LACQUER} />
    <Line d="M8 46h48" c="#ffc93c" />
    <path d="M9 30h20q0 12-10 12T9 30Z" fill="#2b1a16" />
    <ellipse cx="19" cy="30" rx="10" ry="3.5" fill="#f7dfae" />
    <Nigiri x={45} y={34} c={SALMON} s={0.6} />
    <Maki x={32} y={35} r={6} c="#ffd23f" />
    <path d="M45 26q-1-10 5-15" fill="none" strokeWidth="2.5" />
    <g fill="#f7a8b8" strokeWidth="1.5">
      <circle cx="51" cy="10" r="4" />
      <circle cx="45" cy="16" r="3.5" />
      <circle cx="54" cy="18" r="3" />
    </g>
    <Star x={31} y={15} s={0.9} />
    <Steam x={17} y={13} />
  </>,
];
