import type { PieceTheme } from '../../types/games';
import { getReversiValidMoves, type ReversiState } from '../reversi';

interface ReversiBoardProps {
  state: ReversiState;
  theme: PieceTheme;
  disabled: boolean;
  hint: [number, number] | null;
  onMove: (r: number, c: number) => void;
}

export function ReversiBoard({
  state,
  theme,
  disabled,
  hint,
  onMove,
}: ReversiBoardProps) {
  const validMoves = disabled || state.winner ? [] : getReversiValidMoves(state.board, state.turn);

  return (
    <div
      dir="ltr"
      className="grid w-full max-w-[min(94vw,68vh,520px)] aspect-square grid-cols-8 grid-rows-8 gap-[2px] overflow-hidden rounded-2xl border-[3px] p-[3px] shadow-[0_14px_38px_rgba(0,0,0,0.48)]"
      style={{
        backgroundColor: theme.boardBorder,
        borderColor: theme.boardBorder,
      }}
    >
      {Array.from({ length: 8 }, (_, r) =>
        Array.from({ length: 8 }, (_, c) => {
          const val = state.board[r][c];
          const isValid = validMoves.some(([vr, vc]) => vr === r && vc === c);
          const isHint = hint?.[0] === r && hint?.[1] === c;
          const isLast = state.lastMove?.[0] === r && state.lastMove?.[1] === c;

          return (
            <button
              key={`${r}-${c}`}
              type="button"
              disabled={!isValid}
              onClick={() => onMove(r, c)}
              aria-label={`صف ${r + 1} عمود ${c + 1}`}
              className="relative flex items-center justify-center transition-colors duration-150 focus-visible:outline-none"
              style={{
                backgroundColor: isHint
                  ? '#8E7328'
                  : (r + c) % 2 === 0
                    ? theme.boardFelt
                    : theme.squareDark,
              }}
            >
              {val !== 0 && (
                <span
                  className={`h-[80%] w-[80%] rounded-full border-[2.5px] shadow-[0_4px_8px_rgba(0,0,0,0.4)] transition-transform duration-200 ${
                    isLast ? 'scale-105 ring-2 ring-[#F6D365]' : ''
                  }`}
                  style={{
                    backgroundColor: val === 1 ? theme.p2Fill : theme.squareLight,
                    borderColor: val === 1 ? theme.p2Border : theme.p1Border,
                  }}
                />
              )}

              {val === 0 && isValid && (
                <span
                  className={`rounded-full transition-transform duration-150 ${
                    isHint
                      ? 'h-[38%] w-[38%] bg-[#F6D365] shadow-[0_0_10px_#F6D365]'
                      : 'h-[26%] w-[26%] bg-[#F5EFE0]/35 hover:scale-125 hover:bg-[#F6D365]'
                  }`}
                  aria-hidden="true"
                />
              )}
            </button>
          );
        }),
      )}
    </div>
  );
}
