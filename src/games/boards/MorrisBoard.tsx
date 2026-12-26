import { useEffect, useState } from 'react';
import type { PieceTheme } from '../../types/games';
import {
  getMorrisPhase,
  getMorrisValidMoves,
  MORRIS_EDGES,
  MORRIS_NODES,
  type MorrisMove,
  type MorrisState,
} from '../morris';

interface MorrisBoardProps {
  state: MorrisState;
  theme: PieceTheme;
  disabled: boolean;
  hint: MorrisMove | null;
  onMove: (move: MorrisMove) => void;
}

export function MorrisBoard({
  state,
  theme,
  disabled,
  hint,
  onMove,
}: MorrisBoardProps) {
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    setSelected(null);
  }, [state.turn, state.mustRemove]);

  const validMoves = disabled || state.winner ? [] : getMorrisValidMoves(state);
  const phase = getMorrisPhase(state, state.turn);

  const handleNodeClick = (idx: number) => {
    if (disabled || state.winner) return;

    if (state.mustRemove) {
      const rm = validMoves.find((m) => m.type === 'remove' && m.remove === idx);
      if (rm) onMove(rm);
      return;
    }

    if (phase === 'place') {
      const pl = validMoves.find((m) => m.type === 'place' && m.to === idx);
      if (pl) onMove(pl);
      return;
    }

    if (selected !== null) {
      const mv = validMoves.find(
        (m) => m.type === 'move' && m.from === selected && m.to === idx,
      );
      if (mv) {
        onMove(mv);
        setSelected(null);
        return;
      }
    }

    if (state.board[idx] === state.turn) {
      setSelected(idx);
    } else {
      setSelected(null);
    }
  };

  const toCoord = (v: number) => 40 + v * 52;

  return (
    <div className="flex w-full max-w-[min(94vw,66vh,480px)] flex-col items-center gap-2.5">
      <div className="text-xs font-bold text-[#E8CA68]">
        {state.mustRemove
          ? 'مطحنة! اختر حجراً للخصم لحذفه'
          : phase === 'place'
            ? `وضع الأحجار · المتبقي: ${state.turn === 1 ? state.toPlace.p1 : state.toPlace.p2}`
            : phase === 'fly'
              ? 'مرحلة الطيران (3 أحجار)'
              : 'تحريك الأحجار'}
      </div>

      <div
        className="w-full aspect-square overflow-hidden rounded-2xl border-[3px] shadow-[0_14px_38px_rgba(0,0,0,0.48)]"
        style={{
          backgroundColor: theme.boardFelt,
          borderColor: theme.boardBorder,
        }}
      >
        <svg viewBox="0 0 392 392" className="h-full w-full select-none">
          {/* Board lines */}
          {MORRIS_EDGES.map(([a, b], i) => (
            <line
              key={i}
              x1={toCoord(MORRIS_NODES[a][0])}
              y1={toCoord(MORRIS_NODES[a][1])}
              x2={toCoord(MORRIS_NODES[b][0])}
              y2={toCoord(MORRIS_NODES[b][1])}
              stroke={theme.boardBorder}
              strokeOpacity="0.65"
              strokeWidth="4"
              strokeLinecap="round"
            />
          ))}

          {/* Interactive nodes */}
          {MORRIS_NODES.map(([gx, gy], idx) => {
            const cx = toCoord(gx);
            const cy = toCoord(gy);
            const val = state.board[idx];
            const isSelected = selected === idx;
            const isTarget =
              selected !== null &&
              validMoves.some(
                (m) => m.type === 'move' && m.from === selected && m.to === idx,
              );
            const isRemovable =
              state.mustRemove &&
              validMoves.some((m) => m.type === 'remove' && m.remove === idx);
            const isHint =
              hint?.to === idx || hint?.from === idx || hint?.remove === idx;

            return (
              <g
                key={idx}
                onClick={() => handleNodeClick(idx)}
                className="cursor-pointer"
              >
                {/* Generous invisible hit area */}
                <circle cx={cx} cy={cy} r={24} fill="transparent" />

                {/* Hint / Target ring */}
                {(isHint || isTarget || isRemovable) && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={val === 0 ? 15 : 22}
                    fill={isTarget ? 'rgba(246, 211, 101, 0.28)' : 'none'}
                    stroke={isRemovable ? '#EF4444' : '#F6D365'}
                    strokeWidth="3.5"
                  />
                )}

                {/* Empty junction dot */}
                {val === 0 && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isTarget ? 9 : 6.5}
                    fill={isTarget ? '#F6D365' : theme.boardBorder}
                    fillOpacity={isTarget ? 1 : 0.75}
                  />
                )}

                {/* Placed piece */}
                {val !== 0 && (
                  <g>
                    <circle
                      cx={cx}
                      cy={cy + 3}
                      r={16}
                      fill="rgba(0,0,0,0.38)"
                    />
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 18 : 16}
                      fill={val === 1 ? theme.p1Fill : theme.p2Fill}
                      stroke={
                        isSelected
                          ? '#FFF3BF'
                          : isRemovable
                            ? '#EF4444'
                            : val === 1
                              ? theme.p1Border
                              : theme.p2Border
                      }
                      strokeWidth={isSelected ? 3.5 : 3}
                    />
                    <circle
                      cx={cx}
                      cy={cy}
                      r={8}
                      fill="none"
                      stroke={val === 1 ? theme.p1Border : theme.p2Border}
                      strokeOpacity="0.55"
                      strokeWidth="1.5"
                    />
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
