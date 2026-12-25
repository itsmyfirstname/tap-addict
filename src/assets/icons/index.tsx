import { memo, type ReactNode } from 'react';
import type { ChainId } from '../../engine/types';
import { bakery } from './bakery';
import { coffee } from './coffee';
import { coin, energy, xp } from './currency';
import { espresso, masa, pantry, ramen, windowbox } from './generators';
import { herb } from './herb';
import { oaxaca } from './oaxaca';
import { INK } from './parts';
import { tokyo } from './tokyo';

const ART: Record<ChainId, readonly ReactNode[]> = { bakery, coffee, tokyo, oaxaca, herb, coin, energy, xp, pantry, espresso, ramen, masa, windowbox };

export interface ItemIconProps {
  chain: ChainId;
  level: number;
  className?: string;
}

/** Decorative; the surrounding control is responsible for its accessible name. */
export const ItemIcon = memo(function ItemIcon({ chain, level, className }: ItemIconProps) {
  const art = ART[chain];
  const index = Math.min(Math.max(level, 1), art.length) - 1;
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      stroke={INK}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {art[index]}
    </svg>
  );
});
