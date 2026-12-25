import { Gem } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';
import { ItemIcon } from '../assets/icons';

const TONES = {
  primary: 'bg-[#2f7d3b] text-white shadow-[0_3px_0_#1d5427]',
  accent: 'bg-[#ffc93c] text-[#3a2318] shadow-[0_3px_0_#c08a14]',
  neutral: 'bg-[#ecd6b0] text-[#3a2318] shadow-[0_3px_0_#c9ab7a]',
  danger: 'bg-[#b8322a] text-white shadow-[0_3px_0_#7d1e18]',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: keyof typeof TONES;
}

export function Button({ tone = 'neutral', className = '', ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-10 items-center justify-center gap-1 rounded-xl px-3 text-sm font-bold whitespace-nowrap active:translate-y-0.5 active:shadow-none disabled:opacity-50 disabled:active:translate-y-0 ${TONES[tone]} ${className}`}
      {...props}
    />
  );
}

/** Icon plus number for any currency the player can earn or spend. */
export function Amount({ kind, value }: { kind: 'coin' | 'energy' | 'xp' | 'gem'; value: number | string }) {
  const label = { coin: 'coins', energy: 'energy', xp: 'XP', gem: 'gems' }[kind];
  return (
    <span className="inline-flex items-center gap-0.5 font-bold tabular-nums">
      {kind === 'gem' ? (
        <Gem size={15} className="fill-[#d9b8ff] text-[#7a3fc0]" aria-hidden />
      ) : (
        <ItemIcon chain={kind} level={kind === 'coin' ? 3 : 1} className="size-[1.4em]" />
      )}
      {value}
      <span className="sr-only"> {label}</span>
    </span>
  );
}

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}
