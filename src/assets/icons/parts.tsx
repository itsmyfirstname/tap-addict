import type { ReactNode } from 'react';

/** Artwork for each level of a chain; index 0 is level 1. Drawn in a 64x64 box. */
export type ChainArt = readonly ReactNode[];

export const INK = '#5b3420';

export function Shadow({ rx = 22, y = 56 }: { rx?: number; y?: number }) {
  return <ellipse cx="32" cy={y} rx={rx} ry="4" fill="#3a2318" opacity=".18" stroke="none" />;
}

/** Soft highlight stroke. */
export function Shine({ d, w = 2.5 }: { d: string; w?: number }) {
  return <path d={d} fill="none" stroke="#fff" strokeOpacity=".65" strokeWidth={w} />;
}

/** Unfilled detail line. */
export function Line({ d, c = INK, w = 2 }: { d: string; c?: string; w?: number }) {
  return <path d={d} fill="none" stroke={c} strokeWidth={w} />;
}

export function Dots({ at, r = 1.5, c }: { at: readonly (readonly [number, number])[]; r?: number; c: string }) {
  return (
    <g fill={c} stroke="none">
      {at.map(([x, y]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r={r} />
      ))}
    </g>
  );
}

export function Steam({ x = 32, y = 6 }: { x?: number; y?: number }) {
  return (
    <path
      d={`M${x - 7} ${y + 9}q-4-4 0-8M${x} ${y + 8}q-4-4 0-8M${x + 7} ${y + 9}q-4-4 0-8`}
      fill="none"
      stroke="#fff"
      strokeOpacity=".9"
      strokeWidth="2.5"
    />
  );
}

export function Plate({ y = 50, c = '#fdf6ea' }: { y?: number; c?: string }) {
  return (
    <>
      <ellipse cx="32" cy={y} rx="27" ry="7" fill={c} />
      <ellipse cx="32" cy={y - 1} rx="19" ry="3.5" fill="none" stroke="#d9c4a5" strokeWidth="1.5" />
    </>
  );
}

const STAR = 'M0-10 2.9-3.6 9.8-2.9 4.6 1.7 6.2 8.5 0 4.9-6.2 8.5-4.6 1.7-9.8-2.9-2.9-3.6Z';

export function Star({ x, y, s = 1, c = '#ffc93c' }: { x: number; y: number; s?: number; c?: string }) {
  return <path d={STAR} transform={`translate(${x} ${y}) scale(${s})`} fill={c} strokeWidth={2 / s} />;
}

const LEAF = 'M0 0C-8-5-8-14 0-20 8-14 8-5 0 0Z';

export function Leaf({ x, y, r = 0, s = 1, c = '#5fb35a' }: { x: number; y: number; r?: number; s?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} strokeWidth={2 / s}>
      <path d={LEAF} fill={c} />
      <path d="M0-3V-14" fill="none" stroke="#2f7a3d" strokeWidth={1.5 / s} />
    </g>
  );
}

const BOLT = 'M3-13-9 3H-1L-3 13 9-3H1Z';

export function Bolt({ x, y, s = 1, c = '#ffd23f' }: { x: number; y: number; s?: number; c?: string }) {
  return <path d={BOLT} transform={`translate(${x} ${y}) scale(${s})`} fill={c} strokeWidth={2 / s} />;
}

/** `c` is [rim, face, inner edge]. */
export function Coin({ x, y, r = 10, c = ['#ffc93c', '#ffe08a', '#d99a1c'] }: { x: number; y: number; r?: number; c?: readonly string[] }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} fill={c[0]} />
      <circle cx={x} cy={y} r={r * 0.62} fill={c[1]} stroke={c[2]} strokeWidth="1.5" />
    </>
  );
}
