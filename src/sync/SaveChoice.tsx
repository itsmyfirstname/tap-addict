import type { GameState } from '../engine';
import { Amount, Button } from '../components/ui';

interface SaveChoiceProps {
  title: string;
  text: string;
  options: { label: string; heading: string; state?: GameState; onChoose(): void }[];
}

/** Full-screen question about which game to continue. Deliberately has no way to dismiss it. */
export function SaveChoice({ title, text, options }: SaveChoiceProps) {
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-[#2a1540]/90 p-4">
      <div role="alertdialog" aria-modal="true" aria-label={title} className="w-full max-w-sm rounded-3xl border-4 border-[#8a5428] bg-[#fff6e4] p-5 text-[#3a2318]">
        <h1 className="text-xl font-extrabold">{title}</h1>
        <p className="mt-1 text-sm text-[#7a5a44]">{text}</p>
        <div className="mt-4 grid gap-3">
          {options.map(({ label, heading, state, onChoose }) => (
            <section key={label} className="rounded-2xl bg-[#f8e7c8] p-3">
              <h2 className="font-extrabold">{heading}</h2>
              {state && (
                <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm">
                  <span>Level {state.playerLevel}</span>
                  <span>{state.stats.ordersCompleted.toLocaleString()} orders</span>
                  <Amount kind="coin" value={state.coins.toLocaleString()} />
                  <Amount kind="gem" value={state.gems} />
                </p>
              )}
              <Button tone="primary" className="mt-2 w-full" onClick={onChoose}>
                {label}
              </Button>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
