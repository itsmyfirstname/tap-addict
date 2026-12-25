import { Backpack, ChevronRight, Undo2 } from 'lucide-react';
import { ItemIcon } from '../assets/icons';
import { getItemDef, getMaxLevel, isCollectable, type BoardItem, type GameState } from '../engine';
import { Amount, Button, formatDuration } from './ui';

interface ItemInspectorProps {
  state: GameState;
  now: number;
  onSell(): void;
  onUndoSell(): void;
  onStore(tileIndex: number): void;
  onPopBubble(tileIndex: number): void;
}

function statusText(item: BoardItem, now: number): string {
  const def = getItemDef(item.chain, item.level);
  if (item.locked) return `Merge another ${def.name} onto this tile to free it.`;
  if (item.bubble) return `Pop it to keep it, or it turns into coins in ${formatDuration(item.bubble.expiresAt - now)}.`;
  const gen = def.generator;
  if (gen?.autoSpawnMs) {
    return item.nextAutoSpawnAt && item.nextAutoSpawnAt > now
      ? `Next free herb in ${formatDuration(item.nextAutoSpawnAt - now)}.`
      : 'Needs an empty tile next to it.';
  }
  if (gen) {
    const charges = item.charges ?? gen.maxCharges;
    const recharge = charges < gen.maxCharges && item.nextRechargeAt ? `, +1 in ${formatDuration(item.nextRechargeAt - now)}` : '';
    return `${charges}/${gen.maxCharges} charges${recharge}. Tap to use.`;
  }
  return def.description;
}

export function ItemInspector({ state, now, onSell, onUndoSell, onStore, onPopBubble }: ItemInspectorProps) {
  const index = state.selectedTile;
  const item = index === null ? null : state.board[index];

  return (
    <section
      aria-label="Selected item"
      className="shrink-0 px-2 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-[#3a2318]"
    >
      <div className="flex h-20 items-center [@media(max-height:700px)]:h-16 gap-2 rounded-2xl border-2 border-[#d9b98a] bg-[#fff6e4] px-2">
        {item && index !== null ? (
          <Details item={item} index={index} now={now} onSell={onSell} onStore={onStore} onPopBubble={onPopBubble} />
        ) : (
          <p className="flex-1 px-1 text-sm text-[#7a5a44]">Tap an item to inspect it. Drag matching items together to merge.</p>
        )}
        {state.lastSold && !item && (
          <Button onClick={onUndoSell} disabled={state.coins < state.lastSold.coinsEarned}>
            <Undo2 size={16} aria-hidden /> Undo sale
          </Button>
        )}
      </div>
    </section>
  );
}

type DetailsProps = Pick<ItemInspectorProps, 'now' | 'onSell' | 'onStore' | 'onPopBubble'> & { item: BoardItem; index: number };

function Details({ item, index, now, onSell, onStore, onPopBubble }: DetailsProps) {
  const def = getItemDef(item.chain, item.level);
  const maxLevel = getMaxLevel(item.chain);
  return (
    <>
      <div className="flex shrink-0 items-center">
        <ItemIcon chain={item.chain} level={item.level} className="size-12" />
        {item.level < maxLevel && (
          <span className="hidden items-center min-[400px]:flex" title={`Merges into ${getItemDef(item.chain, item.level + 1).name}`}>
            <ChevronRight size={14} aria-hidden />
            <ItemIcon chain={item.chain} level={item.level + 1} className="size-7 opacity-70" />
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1 leading-tight">
        <h2 className="truncate text-sm font-extrabold">{def.name}</h2>
        <p className="text-xs font-bold text-[#9a5a1c]">{item.level === maxLevel ? 'Max level' : `Level ${item.level} of ${maxLevel}`}</p>
        <p className="line-clamp-2 text-xs text-[#7a5a44] [@media(max-height:700px)]:line-clamp-1">{statusText(item, now)}</p>
      </div>
      {item.bubble ? (
        <Button tone="accent" onClick={() => onPopBubble(index)}>
          Pop <Amount kind="gem" value={item.bubble.gemCost} />
        </Button>
      ) : (
        !item.locked && (
          <div className="flex shrink-0 gap-1.5">
            <Button onClick={() => onStore(index)} aria-label="Put in backpack" title="Put in backpack">
              <Backpack size={18} aria-hidden />
            </Button>
            {/* Collectables are worth tapping instead; selling them would waste energy and XP. */}
            {!isCollectable(item.chain, item.level) && (
              <Button tone="accent" onClick={onSell}>
                Sell <Amount kind="coin" value={def.sellValue} />
              </Button>
            )}
          </div>
        )
      )}
    </>
  );
}
