import { Dots, Leaf, Line, Shadow, Shine, Star, type ChainArt } from './parts';

export const herb: ChainArt = [
  // Mint
  <>
    <Shadow rx={14} y={58} />
    <Line d="M32 57V20" c="#2f7a3d" w={3} />
    <Leaf x={32} y={50} r={-65} c="#7ed09a" />
    <Leaf x={32} y={50} r={65} c="#7ed09a" />
    <Leaf x={32} y={37} r={-50} s={0.9} c="#7ed09a" />
    <Leaf x={32} y={37} r={50} s={0.9} c="#7ed09a" />
    <Leaf x={32} y={26} s={0.95} c="#a0e3b5" />
  </>,
  // Basil
  <>
    <Shadow rx={16} y={58} />
    <Line d="M32 57V24" c="#2f7a3d" w={3} />
    <Leaf x={32} y={48} r={-58} s={1.35} c="#4a9e44" />
    <Leaf x={32} y={48} r={58} s={1.35} c="#4a9e44" />
    <Leaf x={32} y={33} r={-28} s={1.3} />
    <Leaf x={32} y={33} r={28} s={1.3} />
  </>,
  // Bouquet Garni
  <>
    <Shadow rx={14} y={59} />
    <path d="M27 38l-6 19M32 38v20M37 38l6 19" fill="none" stroke="#2f7a3d" strokeWidth="4" />
    <Leaf x={28} y={38} r={-48} s={1.3} c="#4a9e44" />
    <Leaf x={36} y={38} r={48} s={1.3} c="#4a9e44" />
    <Leaf x={29} y={36} r={-18} s={1.45} />
    <Leaf x={35} y={36} r={18} s={1.45} c="#8bc34a" />
    <rect x="23" y="35" width="18" height="8" rx="3" fill="#e8d3ae" />
    <path d="M40 39q10-3 9 5M40 40q7 3 5 9" fill="none" />
  </>,
  // Infused Oil
  <>
    <Shadow rx={15} y={58} />
    <rect x="27" y="4" width="10" height="9" rx="2" fill="#c98a4b" />
    <path d="M27 13h10v9q10 4 10 14v16q0 5-5 5H22q-5 0-5-5V36q0-10 10-14Z" fill="#eef5d2" />
    <path d="M17 34h30v18q0 5-5 5H22q-5 0-5-5Z" fill="#d9c93c" />
    <Line d="M32 54V29" c="#2f7a3d" />
    <Leaf x={32} y={50} r={-40} s={0.65} />
    <Leaf x={32} y={43} r={40} s={0.65} />
    <Shine d="M22 34v14" />
  </>,
  // Truffle Jar
  <>
    <Shadow rx={18} y={58} />
    <path d="M14 20h36q3 3 3 8v22q0 7-7 7H18q-7 0-7-7V28q0-5 3-8Z" fill="#e6f2ee" />
    <g fill="#4a3228">
      <circle cx="23" cy="47" r="8" />
      <circle cx="40" cy="47" r="8" />
      <circle cx="31" cy="35" r="8" />
    </g>
    <Dots at={[[21, 45], [26, 49], [38, 45], [42, 50], [29, 33], [34, 37]]} r={1.2} c="#a5836b" />
    <rect x="12" y="9" width="40" height="11" rx="3" fill="#ffc93c" />
    <Shine d="M16 29v17" />
  </>,
  // Michelin Seasoning Box
  <>
    <Shadow rx={25} y={57} />
    <path d="M7 28l5-16h40l5 16Z" fill="#a62f2b" />
    <rect x="6" y="28" width="52" height="27" rx="4" fill="#c0392b" />
    <Line d="M6 35h52" c="#ffc93c" />
    <Leaf x={21} y={27} r={-20} s={0.75} />
    <Leaf x={43} y={27} r={20} s={0.75} c="#8bc34a" />
    <Star x={18} y={45} s={0.65} />
    <Star x={32} y={44} s={0.85} />
    <Star x={46} y={45} s={0.65} />
  </>,
];
