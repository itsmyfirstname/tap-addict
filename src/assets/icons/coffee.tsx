import { Dots, Leaf, Line, Plate, Shadow, Shine, Steam, type ChainArt } from './parts';

const COFFEE = '#6b3b22';
const FOAM = '#fff3d6';

export const coffee: ChainArt = [
  // Coffee Bean
  <>
    <Shadow rx={18} />
    <g transform="rotate(32 32 32)">
      <ellipse cx="32" cy="32" rx="16" ry="23" fill="#8a4f2d" />
      <Line d="M32 10q-8 11 0 22t0 22" w={3} />
      <Shine d="M21 26q1-6 4-9" />
    </g>
  </>,
  // Espresso
  <>
    <ellipse cx="32" cy="52" rx="22" ry="5" fill="#fdf6ea" />
    <path d="M43 32q11-2 10 6t-13 7" fill="none" strokeWidth="4" />
    <path d="M17 26h28v12q-1 13-14 13T17 38Z" fill="#fff" />
    <ellipse cx="31" cy="26" rx="14" ry="4.5" fill={COFFEE} />
    <Steam x={31} y={7} />
  </>,
  // Cappuccino
  <>
    <Plate y={52} />
    <path d="M47 30q13-2 11 8T43 47" fill="none" strokeWidth="4" />
    <path d="M8 26h42q0 26-21 26T8 26Z" fill="#e8705a" />
    <ellipse cx="29" cy="26" rx="21" ry="8" fill={COFFEE} />
    <ellipse cx="29" cy="26" rx="16" ry="5.5" fill={FOAM} stroke="none" />
    <path d="M29 30c-9-4-6-9 0-6 6-3 9 2 0 6Z" fill={COFFEE} stroke="none" />
    <Steam x={29} y={3} />
  </>,
  // Matcha Latte
  <>
    <Shadow rx={18} y={57} />
    <path d="M14 18h36l-5 36q-13 5-26 0Z" fill="#fbf7ee" />
    <path d="M16.5 34h31l-2.7 20q-13 4-25.6 0Z" fill="#9ccc65" />
    <ellipse cx="32" cy="18" rx="18" ry="6" fill="#aed581" />
    <path d="M32 21c-8-3-5-7 0-5 5-2 8 2 0 5Z" fill={FOAM} stroke="none" />
    <Leaf x={47} y={15} r={35} s={0.6} />
    <Shine d="M21 28l3 21" />
  </>,
  // Affogato
  <>
    <Shadow rx={14} y={58} />
    <circle cx="24" cy="22" r="10" fill={FOAM} />
    <circle cx="40" cy="22" r="10" fill={FOAM} />
    <circle cx="32" cy="14" r="10" fill="#fffaf0" />
    <path d="M24 9q8-7 16 0 3 5 1 9-3 3-5-1-3 6-6 0-5 3-6-8Z" fill={COFFEE} />
    <path d="M10 26h44q-2 20-18 22v7h8v4H20v-4h8v-7Q12 46 10 26Z" fill="#cfe8f0" />
    <path d="M14 34h36q-5 11-18 11T14 34Z" fill={COFFEE} />
    <Shine d="M15 29h8" />
  </>,
  // Cold Brew
  <>
    <Shadow rx={16} y={58} />
    <path d="M38 22L44 3" stroke="#e8455a" strokeWidth="4" fill="none" />
    <path d="M15 14h34l-4 42q-13 4-26 0Z" fill="#dff1f6" />
    <path d="M16 22h32l-3.3 34q-13 3.5-25.4 0Z" fill={COFFEE} />
    <g fill="#eaf8fc" fillOpacity=".85" strokeWidth="1.5">
      <rect x="20" y="24" width="10" height="10" rx="2" transform="rotate(-10 25 29)" />
      <rect x="33" y="27" width="10" height="10" rx="2" transform="rotate(12 38 32)" />
      <rect x="25" y="38" width="10" height="10" rx="2" transform="rotate(6 30 43)" />
    </g>
    <Shine d="M20 20l3 32" />
  </>,
  // Barista Flight
  <>
    <Shadow rx={27} y={57} />
    <rect x="3" y="44" width="58" height="10" rx="4" fill="#b87840" />
    <g fill="#fff">
      <path d="M6 22h14l-1 22H7ZM25 22h14l-1 22H26ZM44 22h14l-1 22H45Z" />
    </g>
    <path d="M6.7 31h12.600l-.6 13H7.300Z" fill={COFFEE} />
    <path d="M25.7 31h12.600l-.6 13H26.300Z" fill="#d9a066" />
    <path d="M44.7 31h12.600l-.6 13H45.300Z" fill="#9ccc65" />
    <g fill={FOAM}>
      <path d="M6 22q7-8 14 0ZM25 22q7-8 14 0ZM44 22q7-8 14 0Z" />
    </g>
    <Dots at={[[13, 49], [32, 49], [51, 49]]} r={2} c="#ffe08a" />
  </>,
  // Royal Tea Set
  <>
    <ellipse cx="32" cy="54" rx="29" ry="6" fill="#ffc93c" />
    <path d="M14 26q-10-1-9 8t11 9" fill="none" strokeWidth="4" />
    <path d="M40 33q8 1 9-10l5-2q1 21-14 23Z" fill="#7fb6d9" />
    <path d="M12 34q0-15 15-15t15 15-7 17H19q-7-2-7-17Z" fill="#8fc4e4" />
    <path d="M17 21q10-11 20 0Z" fill="#7fb6d9" />
    <circle cx="27" cy="12" r="3.5" fill="#ffc93c" />
    <path d="M12.5 33q14 6 29 0" stroke="#ffc93c" strokeWidth="3" fill="none" />
    <path d="M27 48c-8-4-5-9 0-6 5-3 8 2 0 6Z" fill="#fff" stroke="none" />
    <path d="M42 42h17q0 12-8.5 12T42 42Z" fill="#fdf6ea" />
    <ellipse cx="50.5" cy="42" rx="8.5" ry="2.5" fill="#c9763a" />
    <Shine d="M17 31q1-6 6-8" />
  </>,
];
