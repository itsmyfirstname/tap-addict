import { ItemIcon } from '../assets/icons';
import { CHAIN_LIST, itemKey, type GameState } from '../engine';
import { Sheet } from './Sheet';
import { Amount, Button } from './ui';

interface RecipeBookProps {
  open: boolean;
  state: GameState;
  onClose(): void;
  onClaimDiscovery(key: string): void;
}

export function RecipeBook({ open, state, onClose, onClaimDiscovery }: RecipeBookProps) {
  if (!open) return null;
  const discovered = new Set(state.discovered);
  const claimed = new Set(state.claimedDiscoveries);
  const unclaimed = state.discovered.filter((key) => !claimed.has(key));
  const total = CHAIN_LIST.reduce((n, chain) => n + chain.maxLevel, 0);

  return (
    <Sheet title="Recipe book" subtitle={`${discovered.size} of ${total} items discovered`} onClose={onClose}>
      {unclaimed.length > 0 && (
        <Button tone="accent" className="mb-3 w-full" onClick={() => unclaimed.forEach(onClaimDiscovery)}>
          Collect all <Amount kind="gem" value={`+${unclaimed.length * 2}`} />
        </Button>
      )}
      {CHAIN_LIST.map((chain) => (
        <section key={chain.id} className="mb-4">
          <h3 className="mb-1.5 border-l-4 pl-2 font-extrabold" style={{ borderColor: chain.accentColor }}>
            {chain.name}
          </h3>
          <ol className="grid grid-cols-4 gap-2 sm:grid-cols-5">
            {chain.items.map((item) => {
              const key = itemKey(item.chain, item.level);
              const known = discovered.has(key);
              return (
                <li key={key} className="flex flex-col items-center rounded-xl bg-[#f8e7c8] p-1.5 text-center">
                  <ItemIcon chain={item.chain} level={item.level} className={`size-12 ${known ? '' : 'opacity-25 brightness-0'}`} />
                  <span className="text-[11px] leading-tight font-semibold">{known ? item.name : '???'}</span>
                  {known && !claimed.has(key) && (
                    <Button tone="accent" className="mt-1 w-full px-1" onClick={() => onClaimDiscovery(key)} aria-label={`Collect 2 gems for ${item.name}`}>
                      <Amount kind="gem" value="+2" />
                    </Button>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </Sheet>
  );
}
