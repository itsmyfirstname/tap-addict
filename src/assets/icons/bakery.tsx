import { Dots, Leaf, Line, Plate, Shadow, Shine, Star, type ChainArt } from './parts';

const CHOC = '#6b3b22';
const CREAM = '#fff3d6';
const CRUST = '#e9a24b';

export const bakery: ChainArt = [
  // Flour
  <>
    <Shadow />
    <path d="M16 20q16-6 32 0l3 32q-19 8-38 0Z" fill="#f7ead2" />
    <path d="M16 20q-3-5 1-9 15-5 30 0 4 4 1 9-16 6-32 0Z" fill="#e8d3ae" />
    <circle cx="32" cy="38" r="9" fill="#fff" />
    <Line d="M32 45V32M32 36l-4-3M32 36l4-3M32 41l-4-3M32 41l4-3" c="#d99a1c" />
  </>,
  // Dough
  <>
    <Shadow rx={25} />
    <path d="M8 46c0-14 10-26 24-26s24 12 24 26c0 11-48 11-48 0Z" fill="#fbe3b4" />
    <Line d="M25 33q7-5 14 0M22 41q10-5 20 0" c="#dcb273" />
    <Shine d="M15 38q3-9 11-12" />
  </>,
  // Croissant
  <>
    <Shadow rx={25} />
    <path d="M6 46C6 26 18 14 32 14s26 12 26 32c0 6-7 7-10 1-3-7-8-11-16-11s-13 4-16 11c-3 6-10 5-10-1Z" fill={CRUST} />
    <Line d="M24 15.500l1 21M40 15.500l-1 21M13 26l8 12M51 26l-8 12" c="#b26a24" />
    <Shine d="M12 34q3-8 8-11M29 19h6" />
  </>,
  // Baguette
  <>
    <Shadow rx={24} />
    <g transform="rotate(-38 32 32)">
      <rect x="2" y="22" width="60" height="19" rx="9.5" fill={CRUST} />
      <Line d="M14 37l6-11M25 37l6-11M36 37l6-11M47 37l6-11" c={CREAM} w={3.5} />
      <Shine d="M10 27h6" />
    </g>
  </>,
  // Tartlet
  <>
    <Shadow />
    <path d="M10 34h44l-6 18q-16 5-32 0Z" fill={CRUST} />
    <Line d="M19 39l3 13M28 40l1 14M36 40l-1 14M45 39l-3 13" c="#b26a24" />
    <ellipse cx="32" cy="34" rx="23" ry="7" fill={CREAM} />
    <g fill="#e8455a">
      <circle cx="21" cy="29" r="7" />
      <circle cx="43" cy="29" r="7" />
      <circle cx="32" cy="24" r="8" />
    </g>
    <Leaf x={33} y={17} r={35} s={0.5} />
    <Dots at={[[29, 22], [18, 27], [40, 27]]} c="#fff" />
  </>,
  // Eclair
  <>
    <Shadow rx={26} />
    <rect x="5" y="28" width="54" height="24" rx="12" fill={CRUST} />
    <path d="M7 40h50" stroke={CREAM} strokeWidth="6" />
    <path d="M6 34c0-9 6-13 13-13h26c7 0 13 4 13 13-3 5-7 1-10 3s-6 3-9 0-7 3-11 0-7 2-10 0-8 3-12-3Z" fill={CHOC} />
    <Line d="M18 30l5-5 5 5 5-5 5 5 5-5" c="#ffd98a" />
  </>,
  // Mille-Feuille
  <>
    <Shadow rx={24} />
    <g fill={CRUST}>
      <rect x="9" y="46" width="46" height="7" rx="2" />
      <rect x="9" y="33" width="46" height="6" rx="2" />
    </g>
    <g fill={CREAM}>
      <rect x="11" y="39" width="42" height="7" rx="3" />
      <rect x="11" y="26" width="42" height="7" rx="3" />
    </g>
    <rect x="9" y="17" width="46" height="9" rx="3" fill="#fff" />
    <Line d="M15 18l4 7M23 18l4 7M31 18l4 7M39 18l4 7M47 18l4 7" c={CHOC} />
    <circle cx="32" cy="12" r="5" fill="#e8455a" />
  </>,
  // Opera Cake
  <>
    <Plate y={51} />
    <path d="M10 24l26-8 18 8v24l-26 4-18-6Z" fill={CHOC} />
    <path d="M10 24l26-8 18 8-26 6Z" fill="#8a4f2d" />
    <path d="M10 31l18 7 26-6M10 38l18 7 26-6" fill="none" stroke="#f0c987" strokeWidth="3" />
    <Line d="M28 30v22" />
    <path d="M27 21l9-3 5 3-9 3Z" fill="#ffd23f" />
  </>,
  // Croquembouche
  <>
    <Plate y={53} />
    <g fill={CRUST}>
      <circle cx="17" cy="46" r="7" />
      <circle cx="47" cy="46" r="7" />
      <circle cx="27" cy="47" r="7" />
      <circle cx="37" cy="47" r="7" />
      <circle cx="22" cy="35" r="7" />
      <circle cx="42" cy="35" r="7" />
      <circle cx="32" cy="35" r="7" />
      <circle cx="27" cy="24" r="6.5" />
      <circle cx="37" cy="24" r="6.5" />
      <circle cx="32" cy="14" r="6" />
    </g>
    <Line d="M22 18q12 9 20 0M16 30q18 11 32 0M11 41q22 12 42 0" c="#ffe3a0" w={1.5} />
    <Star x={32} y={8} s={0.55} />
  </>,
  // Patisserie Tower
  <>
    <Shadow rx={16} y={59} />
    <path d="M32 10v46M22 58h20" stroke="#d99a1c" strokeWidth="4" fill="none" />
    <g fill="#f7a8b8">
      <circle cx="26" cy="19" r="4.5" />
      <circle cx="38" cy="19" r="4.5" />
    </g>
    <g fill={CRUST}>
      <circle cx="19" cy="33" r="5" />
      <circle cx="45" cy="33" r="5" />
    </g>
    <rect x="26" y="27" width="12" height="9" rx="2" fill={CHOC} />
    <g fill="#a8d99c">
      <circle cx="12" cy="47" r="4.5" />
      <circle cx="52" cy="47" r="4.5" />
    </g>
    <path d="M20 50q0-9 6-9t6 9ZM32 50q0-9 6-9t6 9Z" fill={CREAM} />
    <g fill="#fdf6ea">
      <rect x="18" y="23" width="28" height="4" rx="2" />
      <rect x="11" y="37" width="42" height="4" rx="2" />
      <rect x="4" y="51" width="56" height="4" rx="2" />
    </g>
    <Star x={32} y={9} s={0.75} />
  </>,
];
