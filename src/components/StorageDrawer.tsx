import { ItemIcon } from '../assets/icons';
import { getItemDef, getNextStorageSlotCost, type GameState } from '../engine';
import { Sheet } from './Sheet';
import { Amount, Button } from './ui';

interface StorageDrawerProps {
  open: boolean;
  state: GameState;
  onClose(): void;
  onRetrieve(storageIndex: number): void;
  onBuySlot(): void;
}

export function StorageDrawer({ open, state, onClose, onRetrieve, onBuySlot }: StorageDrawerProps) {
  if (!open) return null;
  const cost = getNextStorageSlotCost(state.storageCapacity);
  const emptySlots = Math.max(0, state.storageCapacity - state.storage.length);
  const boardFull = state.board.every((tile) => tile !== null);

  return (
    <Sheet title="Backpack" subtitle={`${state.storage.length} of ${state.storageCapacity} slots used`} onClose={onClose}>
      <p className="mb-3 text-sm text-[#7a5a44]">
        {boardFull ? 'The board is full. Clear a tile before taking items out.' : 'Tap an item to put it back on the board.'}
      </p>
      <ul className="grid grid-cols-4 gap-2">
        {state.storage.map((item, i) => {
          const { name } = getItemDef(item.chain, item.level);
          return (
            <li key={item.id}>
              <button
                type="button"
                disabled={boardFull}
                onClick={() => onRetrieve(i)}
                className="flex w-full flex-col items-center rounded-xl border-2 border-[#d9b98a] bg-white p-1 active:scale-95 disabled:opacity-60"
              >
                <ItemIcon chain={item.chain} level={item.level} className="size-14" />
                <span className="w-full truncate text-[11px] font-semibold">{name}</span>
              </button>
            </li>
          );
        })}
        {Array.from({ length: emptySlots }, (_, i) => (
          <li key={`empty-${i}`} className="min-h-20 rounded-xl border-2 border-dashed border-[#d9b98a]">
            <span className="sr-only">Empty slot</span>
          </li>
        ))}
      </ul>
      {cost !== null && (
        <Button tone="primary" className="mt-4 w-full" disabled={state.coins < cost} onClick={onBuySlot}>
          Add a slot <Amount kind="coin" value={cost} />
        </Button>
      )}
    </Sheet>
  );
}
