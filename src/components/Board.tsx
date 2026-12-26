import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ItemIcon } from '../assets/icons';
import {
  BOARD_COLS,
  BOARD_ROWS,
  findMergeHint,
  getItemDef,
  getMaxLevel,
  isActiveGenerator,
  isAutoSpawner,
  itemKey,
  type BoardItem,
  type GameEvent,
  type GameState,
} from '../engine';
import { CHAIN_TINT, CITY_THEME, generatorColors } from '../theme';

interface BoardProps {
  state: GameState;
  now: number;
  onTapTile: (index: number) => void;
  onMoveOrMerge: (fromIndex: number, toIndex: number) => void;
  floatingEvents: GameEvent[];
}

interface DragState {
  fromIndex: number;
  item: BoardItem;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  active: boolean;
  hoverIndex: number | null;
}

const DRAG_THRESHOLD_PX = 8;

export const Board: React.FC<BoardProps> = ({
  state,
  now,
  onTapTile,
  onMoveOrMerge,
  floatingEvents,
}) => {
  const theme = CITY_THEME[state.activeDestinationId];
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [lastInteractionAt, setLastInteractionAt] = useState<number>(() => Date.now());

  // Track which item keys are currently needed by any active order
  const neededKeys = useMemo(() => {
    const set = new Set<string>();
    for (const order of state.orders) {
      for (const req of order.requirements) {
        set.add(itemKey(req.chain, req.level));
      }
    }
    return set;
  }, [state.orders]);

  // Idle merge hint after 4s of inactivity
  const showHint = !drag?.active && now - lastInteractionAt >= 4_000;
  const hintPair = useMemo(() => {
    if (!showHint) return null;
    return findMergeHint(state.board);
  }, [showHint, state.board]);

  const getTileIndexFromPoint = (clientX: number, clientY: number): number | null => {
    const el = gridRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      return null;
    }
    const col = Math.min(
      BOARD_COLS - 1,
      Math.max(0, Math.floor(((clientX - rect.left) / rect.width) * BOARD_COLS)),
    );
    const row = Math.min(
      BOARD_ROWS - 1,
      Math.max(0, Math.floor(((clientY - rect.top) / rect.height) * BOARD_ROWS)),
    );
    return row * BOARD_COLS + col;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const idx = getTileIndexFromPoint(e.clientX, e.clientY);
    if (idx === null) return;
    setLastInteractionAt(Date.now());

    const item = state.board[idx];
    if (!item) {
      onTapTile(idx);
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({
      fromIndex: idx,
      item,
      startX: e.clientX,
      startY: e.clientY,
      currentX: e.clientX,
      currentY: e.clientY,
      active: false,
      hoverIndex: idx,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    const dist = Math.hypot(dx, dy);

    const canDrag = !drag.item.locked && !drag.item.bubble;
    const active = drag.active || (canDrag && dist >= DRAG_THRESHOLD_PX);
    const hoverIndex = active ? getTileIndexFromPoint(e.clientX, e.clientY) : drag.hoverIndex;

    setDrag({
      ...drag,
      currentX: e.clientX,
      currentY: e.clientY,
      active,
      hoverIndex,
    });
  };

  const finishPointer = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    if (!drag) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (!cancelled) {
      setLastInteractionAt(Date.now());
      if (drag.active) {
        const dropIdx = getTileIndexFromPoint(e.clientX, e.clientY);
        if (dropIdx !== null && dropIdx !== drag.fromIndex) {
          onMoveOrMerge(drag.fromIndex, dropIdx);
        } else {
          onTapTile(drag.fromIndex);
        }
      } else {
        onTapTile(drag.fromIndex);
      }
    }
    setDrag(null);
  };

  // Reset idle hint timer when board changes
  useEffect(() => {
    setLastInteractionAt(Date.now());
  }, [state.stats.totalMerges, state.stats.tapsCount, state.stats.ordersCompleted]);

  const getHoverStatus = (idx: number): 'merge' | 'move' | 'blocked' | null => {
    if (!drag?.active || drag.hoverIndex !== idx || drag.fromIndex === idx) return null;
    const target = state.board[idx];
    if (!target) return 'move';
    if (target.bubble) return 'blocked';
    if (
      target.chain === drag.item.chain &&
      target.level === drag.item.level &&
      drag.item.level < getMaxLevel(drag.item.chain)
    ) {
      return 'merge';
    }
    if (target.locked) return 'blocked';
    return 'move';
  };

  return (
    <div className="relative flex-1 min-h-0 w-full px-2 py-1">
      <div className="w-full h-full flex items-center justify-center [container-type:size]">
        <div
          ref={gridRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishPointer(e, false)}
          onPointerCancel={(e) => finishPointer(e, true)}
          style={{
            width: 'min(100cqw, calc(100cqh * 7 / 9), 420px)',
            height: 'min(100cqh, calc(100cqw * 9 / 7), 540px)',
            backgroundColor: theme.frame,
            borderColor: theme.frameBorder,
          }}
          className="relative grid grid-cols-7 grid-rows-9 gap-[3px] p-1.5 rounded-2xl shadow-[inset_0_3px_8px_rgba(0,0,0,0.45),0_8px_24px_rgba(0,0,0,0.4)] border-2 touch-none select-none"
        >
        {state.board.map((item, idx) => {
          const row = Math.floor(idx / BOARD_COLS);
          const col = idx % BOARD_COLS;
          const isEven = (row + col) % 2 === 0;
          const isSelected = state.selectedTile === idx;
          const isDraggingSource = drag?.active && drag.fromIndex === idx;
          const hoverStatus = getHoverStatus(idx);
          const isHinted = hintPair !== null && (hintPair[0] === idx || hintPair[1] === idx);

          const isMax = item ? item.level >= getMaxLevel(item.chain) : false;
          const isGen = item && !item.locked && !item.bubble && isActiveGenerator(item.chain, item.level);
          const isAuto = item && !item.locked && !item.bubble && isAutoSpawner(item.chain, item.level);
          const isProducer = Boolean(isGen || isAuto);
          const [genLight, genDark] = item ? generatorColors(item.chain) : ['', ''];
          const def = item ? getItemDef(item.chain, item.level) : null;
          const isNeeded =
            item && !item.locked && !item.bubble && neededKeys.has(itemKey(item.chain, item.level));

          const charges = item?.charges ?? def?.generator?.maxCharges ?? 0;
          const maxCharges = def?.generator?.maxCharges ?? 0;
          const isEmptyGen = Boolean(isGen && charges <= 0);
          const rechargeSecs =
            isEmptyGen && item?.nextRechargeAt
              ? Math.max(1, Math.ceil((item.nextRechargeAt - now) / 1000))
              : 0;

          const bubbleSecs = item?.bubble
            ? Math.max(0, Math.ceil((item.bubble.expiresAt - now) / 1000))
            : 0;

          const isFreshPop = Boolean(item?.spawnedAt && now - item.spawnedAt < 320);
          const isFreshMerge = Boolean(item?.mergedAt && now - item.mergedAt < 400);

          const tileEvents = floatingEvents.filter((ev) => ev.tileIndex === idx && ev.text);
          // Show at most one floating label per tile (preferring discovery > unlock > latest)
          const topEvent =
            tileEvents.find((ev) => ev.type === 'discovery') ??
            tileEvents.find((ev) => ev.type === 'unlock') ??
            tileEvents[tileEvents.length - 1] ??
            null;

          return (
            <div
              key={idx}
              style={{
                backgroundColor:
                  item && !item.locked && !item.bubble && !isDraggingSource
                    ? CHAIN_TINT[item.chain]
                    : theme.tiles[isEven ? 0 : 1],
              }}
              className={[
                'relative rounded-lg flex items-center justify-center transition-colors duration-100',
                isSelected ? 'ring-[3px] ring-amber-400 z-20' : '',
                hoverStatus === 'merge' ? 'ring-2 ring-emerald-400 scale-[1.04] z-10' : '',
                hoverStatus === 'move' ? 'ring-2 ring-amber-300/80' : '',
                hoverStatus === 'blocked' ? 'ring-2 ring-rose-400/80' : '',
              ].join(' ')}
            >
              {item && (
                <div
                  className={[
                    'relative w-full h-full flex items-center justify-center p-0.5 rounded-lg',
                    isDraggingSource ? 'opacity-25 scale-90' : '',
                    isHinted ? 'animate-hint-pulse' : '',
                    isFreshMerge ? 'animate-merge-burst' : isFreshPop ? 'animate-pop-in' : '',
                    item.bubble ? 'animate-bubble-bob' : '',
                  ].join(' ')}
                >
                  {isProducer && (
                    <div
                      data-ready={!isEmptyGen}
                      className="generator-tile pointer-events-none absolute inset-0 rounded-lg"
                      style={{ '--gen-light': genLight, '--gen-dark': genDark } as React.CSSProperties}
                    />
                  )}
                  <div
                    className={[
                      'relative flex items-center justify-center transition-transform',
                      isProducer ? 'w-[96%] h-[96%]' : 'w-[86%] h-[86%]',
                      isProducer && !isEmptyGen ? 'animate-generator' : '',
                      item.locked ? 'opacity-55 grayscale-[35%]' : '',
                      isEmptyGen ? 'opacity-70' : '',
                    ].join(' ')}
                  >
                    <ItemIcon chain={item.chain} level={item.level} className="w-full h-full drop-shadow-sm" />
                  </div>

                  {/* Cobweb / Crate Overlay for Locked Tiles */}
                  {item.locked && (
                    <div className="pointer-events-none absolute inset-0 rounded-lg bg-[#9c8266]/35 border border-[#7a5d42]/50 flex items-center justify-center overflow-hidden">
                      <svg viewBox="0 0 40 40" className="w-full h-full opacity-55 stroke-[#fff8ec] fill-none">
                        <path d="M0 0 L40 40 M40 0 L0 40 M20 0 L20 40 M0 20 L40 20" strokeWidth="0.9" />
                        <circle cx="20" cy="20" r="10" strokeWidth="0.8" />
                        <circle cx="20" cy="20" r="17" strokeWidth="0.7" />
                      </svg>
                    </div>
                  )}

                  {/* Bonus Bubble Overlay */}
                  {item.bubble && (
                    <div className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-br from-sky-200/55 via-fuchsia-200/35 to-cyan-300/55 border-2 border-white/80 shadow-[inset_0_2px_6px_rgba(255,255,255,0.85)] flex flex-col items-center justify-between py-0.5">
                      <span className="text-[9px] font-extrabold text-sky-950 bg-white/80 px-1 rounded-full leading-tight">
                        {bubbleSecs}s
                      </span>
                      <span className="text-[9px] font-extrabold text-fuchsia-900 bg-white/85 px-1 rounded-full leading-tight">
                        💎{item.bubble.gemCost}
                      </span>
                    </div>
                  )}

                  {/* Active Generator Lightning Badge / Recharge */}
                  {isGen && (
                    <div
                      className={[
                        'pointer-events-none absolute -top-0.5 -left-0.5 rounded-full px-1 py-0.5 text-[9px] font-black leading-none shadow flex items-center justify-center',
                        isEmptyGen
                          ? 'bg-slate-800 text-amber-200 border border-slate-600'
                          : 'bg-[#3a1f10] text-amber-300 border border-amber-400/90',
                      ].join(' ')}
                    >
                      {isEmptyGen ? (
                        `${rechargeSecs}s`
                      ) : (
                        <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 fill-amber-300" aria-hidden="true">
                          <path d="M7.2 0.8L2.2 6.8h3.2L4.8 11.2l5-6H6.6l0.6-4.4z" />
                        </svg>
                      )}
                    </div>
                  )}

                  {/* Auto-Spawner Free Badge */}
                  {isAuto && (
                    <div className="pointer-events-none absolute -top-0.5 -left-0.5 rounded-full px-1 text-[9px] font-black leading-tight bg-emerald-500 text-white shadow border border-emerald-100">
                      ✦
                    </div>
                  )}

                  {/* Order Needed Checkmark Indicator */}
                  {isNeeded && (
                    <div
                      title="Needed for an active order!"
                      className="pointer-events-none absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border border-white text-white text-[9px] font-black flex items-center justify-center shadow"
                    >
                      ✓
                    </div>
                  )}

                  {/* Generator Charge Bar */}
                  {isGen && maxCharges > 0 && (
                    <div className="pointer-events-none absolute bottom-0.5 left-1 right-4 h-1.5 bg-black/55 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#ffe14d] transition-all duration-150"
                        style={{ width: `${Math.round((charges / maxCharges) * 100)}%` }}
                      />
                    </div>
                  )}

                  {/* Level Badge */}
                  {!item.bubble && (
                    <div
                      className={[
                        'pointer-events-none absolute bottom-0 right-0 px-1 rounded-tl-md rounded-br-md text-[8px] font-black leading-tight',
                        isMax
                          ? 'bg-amber-500 text-white'
                          : item.locked
                            ? 'bg-stone-700/80 text-stone-200'
                            : 'bg-[#5c3218]/80 text-[#fff3de]',
                      ].join(' ')}
                    >
                      {isMax ? 'MAX' : item.level}
                    </div>
                  )}
                </div>
              )}

              {/* Per-tile Floating Feedback (max 1 per tile, edge-clamped on outer columns) */}
              {topEvent && (
                <div
                  key={topEvent.id}
                  className={[
                    'pointer-events-none absolute top-0 z-30 whitespace-nowrap px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#3a1f10]/95 text-amber-200 shadow-md border border-amber-400/60',
                    col === 0
                      ? 'left-0 animate-float-up-edge'
                      : col === BOARD_COLS - 1
                        ? 'right-0 animate-float-up-edge'
                        : 'left-1/2 animate-float-up',
                  ].join(' ')}
                >
                  {topEvent.text}
                </div>
              )}
            </div>
          );
        })}
        </div>
      </div>

      {/* Floating Drag Ghost */}
      {drag?.active && (
        <div
          className="fixed pointer-events-none z-50 w-14 h-14 -translate-x-1/2 -translate-y-1/2 scale-110 drop-shadow-[0_12px_16px_rgba(0,0,0,0.45)]"
          style={{ left: drag.currentX, top: drag.currentY }}
        >
          <ItemIcon chain={drag.item.chain} level={drag.item.level} className="w-full h-full" />
        </div>
      )}
    </div>
  );
};
