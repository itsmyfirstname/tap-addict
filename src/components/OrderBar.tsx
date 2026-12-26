import { Check } from 'lucide-react';
import { ItemIcon } from '../assets/icons';
import { canFulfillOrder, countUnlockedItems, getItemDef, type GameState } from '../engine';
import { CHAIN_TINT } from '../theme';
import { Avatar } from './Avatar';
import { Amount, Button } from './ui';

interface OrderBarProps {
  state: GameState;
  onFulfill(orderId: string): void;
}

export function OrderBar({ state, onFulfill }: OrderBarProps) {
  return (
    <section aria-label="Traveler orders" className="flex shrink-0 snap-x scroll-px-2 gap-1.5 overflow-x-auto px-2 py-2 [scrollbar-width:none]">
      {state.orders.map((order) => {
        const ready = canFulfillOrder(state.board, order);
        const { coins, xp, energy, bonusItem } = order.reward;
        return (
          <article
            key={order.id}
            className={`flex min-w-[8.25rem] flex-1 snap-start flex-col gap-1 rounded-2xl border-2 p-1.5 text-[#3a2318] ${
              ready ? 'border-[#5fb35a] bg-[#eefbe4]' : order.isSpecialEnergyOrder ? 'border-[#5b9bd6] bg-[#e8f4fd]' : 'border-[#d9b98a] bg-[#fff6e4]'
            }`}
          >
            <div className="flex items-center gap-1.5 [@media(max-height:700px)]:hidden">
              <Avatar name={order.customerName} className="size-7 shrink-0" />
              <div className="min-w-0 leading-tight">
                <h3 className="truncate text-xs font-extrabold">{order.customerName}</h3>
                <p className="truncate text-[11px] text-[#7a5a44]">{order.customerTitle}</p>
              </div>
            </div>

            <ul className="flex gap-1.5">
              {/* Short screens drop the name row to leave room for the board. */}
              <li className="hidden items-center [@media(max-height:700px)]:flex">
                <Avatar name={order.customerName} className="size-8" />
                <span className="sr-only">{order.customerName}</span>
              </li>
              {order.requirements.map((req) => {
                const have = Math.min(req.count, countUnlockedItems(state.board, req.chain, req.level));
                const done = have >= req.count;
                const { name } = getItemDef(req.chain, req.level);
                return (
                  <li key={`${req.chain}:${req.level}`} title={`${name} (level ${req.level})`} className="relative rounded-xl p-0.5" style={{ backgroundColor: CHAIN_TINT[req.chain] }}>
                    <ItemIcon chain={req.chain} level={req.level} className="size-10" />
                    <span className="sr-only">
                      {name}, level {req.level}: {have} of {req.count}
                    </span>
                    {done ? (
                      <Check size={16} strokeWidth={4} className="absolute -right-1 -bottom-1 rounded-full bg-[#2f7d3b] p-0.5 text-white" aria-hidden />
                    ) : (
                      req.count > 1 && (
                        <span aria-hidden className="absolute -right-1 -bottom-1 rounded-full bg-[#3a2318] px-1 text-[11px] font-bold text-white">
                          {have}/{req.count}
                        </span>
                      )
                    )}
                  </li>
                );
              })}
            </ul>

            {/* The rewards row and Serve button share one slot so cards never change height. */}
            <div className="mt-auto flex h-9 items-center">
              {ready ? (
                <Button tone="primary" className="min-h-9 w-full px-1" onClick={() => onFulfill(order.id)} aria-label={`Serve ${order.customerName}`}>
                  Serve <Amount kind="coin" value={`+${coins}`} />
                </Button>
              ) : (
                <div className="flex flex-wrap items-center gap-x-1 text-[11px]">
                  <Amount kind="coin" value={coins} />
                  <Amount kind="xp" value={xp} />
                  {energy !== undefined && <Amount kind="energy" value={energy} />}
                  {bonusItem && (
                    <span title={getItemDef(bonusItem.chain, bonusItem.level).name}>
                      <ItemIcon chain={bonusItem.chain} level={bonusItem.level} className="size-5" />
                      <span className="sr-only">{getItemDef(bonusItem.chain, bonusItem.level).name}</span>
                    </span>
                  )}
                </div>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
