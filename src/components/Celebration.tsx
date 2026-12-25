import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ItemIcon } from '../assets/icons';
import { sfx } from '../audio';
import { findCelebrations, type Celebration as CelebrationInfo, type CelebrationSize } from '../celebrations';
import type { GameState } from '../engine';
import './celebration.css';

const DURATION_MS: Record<CelebrationSize, number> = { small: 2200, medium: 3200, grand: 5200 };
const CONFETTI: Record<CelebrationSize, number> = { small: 24, medium: 60, grand: 140 };
const COLORS = ['#ffc93c', '#e8455a', '#5fb35a', '#7fc8f8', '#a06be0', '#ff9f43', '#fff3d6'];

/**
 * Watches the game state and celebrates big moments, one at a time.
 * Give it a new `key` when a save is loaded or reset, so old progress isn't celebrated again.
 */
export function Celebration({ state }: { state: GameState }) {
  const prev = useRef(state);
  const [queue, setQueue] = useState<{ id: number; info: CelebrationInfo }[]>([]);
  const nextId = useRef(0);
  const current = queue[0];

  useEffect(() => {
    const found = findCelebrations(prev.current, state);
    prev.current = state;
    if (found.length > 0) {
      setQueue((q) => [...q, ...found.map((info) => ({ id: nextId.current++, info }))]);
    }
  }, [state]);

  useEffect(() => {
    if (!current) return;
    sfx.fanfare(current.info.size);
    const timer = window.setTimeout(() => setQueue((q) => q.slice(1)), DURATION_MS[current.info.size]);
    return () => window.clearTimeout(timer);
  }, [current]);

  return current ? <Banner key={current.id} info={current.info} /> : null;
}

function Banner({ info }: { info: CelebrationInfo }) {
  const ref = useRef<HTMLDivElement>(null);
  const { size, title, detail, icon } = info;

  // A popover sits in the browser's top layer, so it shows even over an open dialog.
  useEffect(() => {
    ref.current?.showPopover?.();
  }, []);

  const [confetti] = useState(() =>
    Array.from({ length: CONFETTI[size] }, (_, i) => ({
      '--x': `${Math.random() * 100}vw`,
      '--drift': `${(Math.random() - 0.5) * 30}vw`,
      '--spin': `${(Math.random() - 0.5) * 1440}deg`,
      '--delay': `${Math.random() * (size === 'grand' ? 2200 : 700)}ms`,
      '--fall': `${1500 + Math.random() * 1200}ms`,
      background: COLORS[i % COLORS.length],
      borderRadius: i % 3 === 0 ? '50%' : '2px',
    })),
  );

  return (
    <div
      ref={ref}
      popover="manual"
      role="status"
      className={`celebration celebration-${size}`}
      style={{ '--duration': `${DURATION_MS[size]}ms` } as CSSProperties}
    >
      {size === 'grand' && <div className="celebration-rays" />}
      {confetti.map((style, i) => (
        <i key={i} className="celebration-confetti" style={style as CSSProperties} />
      ))}
      <div className="celebration-card">
        <ItemIcon chain={icon.chain} level={icon.level} className="celebration-icon" />
        <p className="celebration-title">{title}</p>
        <p className="celebration-detail">{detail}</p>
      </div>
    </div>
  );
}
