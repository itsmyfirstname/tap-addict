import { Dots, Leaf, Line, Plate, Shadow, Shine, type ChainArt } from './parts';

const TORTILLA = '#f6cf7a';
const CLAY = '#c8643b';
const MOLE = '#4e2618';

const Taco = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeWidth={2 / s}>
    <path d="M-24 10q2-32 27-32t25 32Z" fill="#e9b04f" />
    <path d="M-22-2q-1-7 6-7 1-8 8-7 4-7 11-3 8-3 10 4 8 1 7 8 5 5 1 10Z" fill="#6fbf4b" />
    <circle cx="-10" cy="-8" r="4" fill="#e8455a" />
    <circle cx="8" cy="-13" r="4" fill="#e8455a" />
    <circle cx="19" cy="-3" r="3.5" fill="#fff3d6" />
    <path d="M-28 14q2-26 25-26t25 26q-25 5-50 0Z" fill={TORTILLA} />
    <path d="M-14 6h2M-4-2h2M4 8h2M-6 10h1M12 4h1" stroke="#c98526" strokeWidth={2.5 / s} fill="none" />
  </g>
);

const Churro = ({ x, r }: { x: number; r: number }) => (
  <g transform={`translate(${x} 48) rotate(${r})`}>
    <rect x="-4.5" y="-38" width="9" height="40" rx="4.5" fill="#d98a3a" />
    <path d="M-3-29l6-4M-3-21l6-4M-3-13l6-4" fill="none" stroke="#ffe3a0" strokeWidth="2" />
  </g>
);

export const oaxaca: ChainArt = [
  // Heirloom Corn
  <>
    <Shadow rx={16} y={58} />
    <path d="M32 5q13 9 12 30-1 18-12 20-11-2-12-20Q19 14 32 5Z" fill="#ffd23f" />
    <Line d="M27 11v40M32 6v46M37 11v40M22 20h20M20 28h24M20 36h24" c="#e0a020" w={1.5} />
    <Dots at={[[29.5, 24], [34.5, 32], [24, 32], [39.5, 24], [29.5, 40]]} r={2.2} c="#7a4a9c" />
    <path d="M32 58q-20-3-18-31 13 8 18 31ZM32 58q20-3 18-31-13 8-18 31Z" fill="#7cb342" />
  </>,
  // Masa
  <>
    <Shadow />
    <path d="M14 34q2-20 18-20t18 20Z" fill="#fbe9bd" />
    <Line d="M24 25q8-6 16 0" c="#dcbf80" />
    <path d="M6 32h52q-3 22-17 23H23Q9 54 6 32Z" fill={CLAY} />
    <Line d="M11 42l5-4 5 4 5-4 6 4 6-4 5 4 5-4 5 4" c="#ffd98a" />
  </>,
  // Street Taco
  <>
    <Shadow rx={25} />
    <Taco x={34} y={38} />
  </>,
  // Quesadilla
  <>
    <Plate y={51} />
    <path d="M7 45L30 12q21 6 27 33-25 7-50 0Z" fill={TORTILLA} />
    <path d="M7 45q25 7 50 0v5q-3 5-6 0-4-3-7 2-3 5-6-1-6-2-9 2-4 2-6-3-9 1-16-5Z" fill="#ffb52e" />
    <Line d="M30 13L25 47M30 13l15 33" c="#c98526" />
    <Dots at={[[22, 34], [33, 27], [36, 39], [47, 35], [17, 42]]} r={2} c="#c98526" />
  </>,
  // Tamale
  <>
    <Shadow rx={24} />
    <path d="M8 20Q20 12 32 18T56 20q-3 14 0 29-12 7-24 2T8 49q3-15 0-29Z" fill="#dcc98a" />
    <path d="M17 24q15-8 30 0v20q-15 8-30 0Z" fill="#fbe3a4" />
    <Line d="M12 22v26M52 22v26" c="#b59c56" />
    <path d="M19 29q6-5 12 0t14-1v8q-6 5-13 1t-13 0Z" fill="#c0392b" />
    <Leaf x={34} y={33} r={50} s={0.5} />
  </>,
  // Mole Negro
  <>
    <Shadow rx={20} y={58} />
    <path d="M9 31Q0 30 3 38t9 5M55 31q9-1 6 7t-9 5" fill="none" strokeWidth="4" />
    <path d="M7 28h50q0 27-17 28H24Q7 55 7 28Z" fill={CLAY} />
    <ellipse cx="32" cy="28" rx="25" ry="9" fill={MOLE} />
    <path d="M20 27q3-10 13-8 11 0 11 8-12 6-24 0Z" fill="#7a4028" />
    <Dots at={[[27, 23], [33, 25], [38, 23], [31, 21], [48, 29], [16, 29]]} r={1.4} c="#fff3d6" />
    <Line d="M14 43q18 8 36 0" c="#ffd98a" />
    <Leaf x={43} y={22} r={40} s={0.6} />
  </>,
  // Churro Platter
  <>
    <Plate y={52} />
    <Churro x={19} r={-16} />
    <Churro x={27} r={-5} />
    <Churro x={35} r={7} />
    <path d="M37 38h20q0 15-10 15T37 38Z" fill="#fdf6ea" />
    <ellipse cx="47" cy="38" rx="10" ry="3.5" fill={MOLE} />
    <Dots at={[[14, 49], [22, 52], [31, 51]]} r={1.3} c="#d9a066" />
  </>,
  // Fiesta Feast
  <>
    <Line d="M2 8q30 11 60 0" />
    <path d="M7 10l9 2-5 8Z" fill="#e8455a" />
    <path d="M20 13l10 1-5 8Z" fill="#ffd23f" />
    <path d="M34 14l10-1-4 9Z" fill="#4db6ac" />
    <path d="M48 12l9-2-3 9Z" fill="#9b59b6" />
    <ellipse cx="32" cy="50" rx="30" ry="8" fill={CLAY} />
    <ellipse cx="32" cy="48" rx="24" ry="5" fill="#fdf6ea" />
    <Taco x={19} y={41} s={0.5} />
    <Taco x={46} y={41} s={0.5} />
    <path d="M23 38h18q0 13-9 13t-9-13Z" fill="#6b8e4e" />
    <ellipse cx="32" cy="38" rx="9" ry="3" fill="#a5d06a" />
    <path d="M27 37l2-9 5 8ZM33 37l5-8 1 8Z" fill={TORTILLA} />
    <Shine d="M26 43q1 4 3 5" w={2} />
  </>,
];
