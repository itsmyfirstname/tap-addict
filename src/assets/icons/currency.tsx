import { Bolt, Coin, Line, Shadow, Shine, Star, type ChainArt } from './parts';

const Stack = ({ x, y, n }: { x: number; y: number; n: number }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <g key={i}>
        <path d={`M${x - 11} ${y - i * 6}v5a11 4 0 0 0 22 0v-5Z`} fill="#e8a92a" />
        <ellipse cx={x} cy={y - i * 6} rx="11" ry="4" fill="#ffd45e" />
      </g>
    ))}
  </>
);

const COPPER = ['#d9774a', '#f0a67e', '#a8502e'];
const SILVER = ['#b9c8d0', '#e6eef2', '#8c9aa1'];

export const coin: ChainArt = [
  <>
    <Shadow rx={15} />
    <Coin x={32} y={32} r={18} c={COPPER} />
    <Shine d="M19 28q2-6 7-8" />
  </>,
  <>
    <Shadow rx={22} />
    <Coin x={41} y={27} r={15} c={SILVER} />
    <Coin x={23} y={36} r={16} c={SILVER} />
    <Shine d="M12 32q2-5 6-7" />
  </>,
  <>
    <Shadow rx={26} />
    <Stack x={32} y={36} n={4} />
    <Stack x={18} y={48} n={3} />
    <Stack x={46} y={48} n={4} />
  </>,
  <>
    <Shadow rx={22} y={57} />
    <path d="M25 21Q6 36 10 49q3 8 22 8t22-8Q58 36 39 21Z" fill="#b87840" />
    <path d="M25 21q-6-8-5-13 6 4 12 0 6 4 12 0 1 5-5 13Z" fill="#c98a4b" />
    <Line d="M23 21h18" c="#ffd98a" w={4} />
    <Coin x={32} y={40} r={9} />
  </>,
  <>
    <Shadow rx={26} y={57} />
    <path d="M7 26q0-17 14-17h22q14 0 14 17Z" fill="#a05a2c" />
    <Coin x={20} y={26} r={8} />
    <Coin x={44} y={26} r={8} />
    <Coin x={32} y={23} r={9} />
    <rect x="6" y="30" width="52" height="25" rx="4" fill="#b87840" />
    <path d="M16 30v25M48 30v25" stroke="#ffc93c" strokeWidth="4" fill="none" />
    <rect x="26" y="34" width="12" height="12" rx="3" fill="#ffc93c" />
    <Line d="M32 39v3" w={3} />
  </>,
];

export const energy: ChainArt = [
  <>
    <Shadow rx={12} />
    <Bolt x={32} y={32} s={1.5} />
  </>,
  <>
    <Shadow rx={18} />
    <Bolt x={21} y={34} s={1.35} c="#ffb52e" />
    <Bolt x={42} y={31} s={1.6} />
  </>,
  <>
    <Shadow rx={16} y={58} />
    <rect x="25" y="5" width="14" height="7" rx="2" fill="#b9c4c9" />
    <rect x="15" y="11" width="34" height="46" rx="7" fill="#4db6ac" />
    <Bolt x={32} y={34} s={1.3} />
    <Shine d="M21 19v14" />
  </>,
  <>
    <Shadow rx={20} y={58} />
    <circle cx="32" cy="32" r="24" fill="#5b7fd6" />
    <circle cx="32" cy="32" r="17" fill="#86a8f0" stroke="none" />
    <Bolt x={32} y={32} s={1.5} />
    <Shine d="M14 27q3-9 11-13" />
  </>,
  <>
    <Shadow rx={20} y={59} />
    <path d="M32 3l23 17-7 28-16 11-16-11-7-28Z" fill="#a06be0" />
    <path d="M32 3L20 23l12 36 12-36Z" fill="#c29af2" />
    <Line d="M9 20l11 3h24l11-3" />
    <Bolt x={32} y={33} s={1.35} />
    <Shine d="M15 24l3 14" />
  </>,
];

export const xp: ChainArt = [
  <>
    <Shadow rx={12} />
    <Star x={32} y={33} s={1.8} c="#7fc8f8" />
  </>,
  <>
    <Shadow rx={18} />
    <Star x={32} y={33} s={2.4} />
    <Shine d="M26 25l3-6" />
  </>,
  <>
    <path d="M20 38l-6 21 9-4 6 6 3-17 3 17 6-6 9 4-6-21Z" fill="#e8455a" />
    <circle cx="32" cy="27" r="23" fill="#ffc93c" />
    <circle cx="32" cy="27" r="17.5" fill="#a06be0" />
    <Star x={32} y={28} s={1.5} />
    <Shine d="M14 21q3-7 9-10" />
  </>,
  <>
    <Shadow rx={24} y={57} />
    <path d="M8 18l12 12L32 9l12 21 12-12-5 35H13Z" fill="#ffc93c" />
    <path d="M12 45h40l-1 8H13Z" fill="#e8a92a" />
    <circle cx="8" cy="17" r="4" fill="#e8455a" />
    <circle cx="56" cy="17" r="4" fill="#e8455a" />
    <circle cx="32" cy="9" r="4.5" fill="#7fc8f8" />
    <Star x={32} y={36} s={0.8} c="#fff3d6" />
  </>,
];
