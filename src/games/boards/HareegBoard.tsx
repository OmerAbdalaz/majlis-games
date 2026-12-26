import { useState } from 'react';
import type { GameSkin } from '../../data/skins';
import {
  HAREEG_COLORS,
  getValidHareegCards,
  type HareegCard,
  type HareegColor,
  type HareegState,
} from '../hareeg';

const COLOR_STYLES: Record<HareegColor, { bg: string; label: string }> = {
  red: { bg: 'bg-red-600', label: 'أحمر' },
  green: { bg: 'bg-emerald-600', label: 'أخضر' },
  blue: { bg: 'bg-blue-600', label: 'أزرق' },
  yellow: { bg: 'bg-amber-400', label: 'أصفر' },
};

function cardLabel(card: HareegCard): string {
  if (typeof card.value === 'number') return String(card.value);
  if (card.value === 'draw2') return '+2';
  if (card.value === 'wildDraw4') return '+4';
  if (card.value === 'skip') return 'منع';
  if (card.value === 'reverse') return 'عكس';
  return 'لون';
}

function PlayingCard({
  card,
  disabled,
  onClick,
  className = '',
}: {
  card: HareegCard;
  disabled: boolean;
  onClick?: () => void;
  className?: string;
}) {
  const color = card.color ? COLOR_STYLES[card.color].bg : 'bg-slate-800';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`${card.color ? COLOR_STYLES[card.color].label : 'بلا لون'} ${cardLabel(card)}`}
      className={`relative flex h-24 w-[3.4rem] shrink-0 flex-col items-center justify-center rounded-xl border-2 border-white/90 text-xl font-black text-white shadow-lg transition-transform sm:h-28 sm:w-[4rem] ${
        `${color} ${className}`
      } ${
        disabled
          ? 'opacity-45'
          : 'hover:-translate-y-1 active:scale-95'
      }`}
    >
      <span className="absolute inset-1 rounded-[40%] border border-white/55" aria-hidden="true" />
      <span className="relative drop-shadow">{cardLabel(card)}</span>
    </button>
  );
}

interface HareegBoardProps {
  state: HareegState;
  disabled: boolean;
  hintCardId: number | null;
  onPlay: (card: HareegCard, color?: HareegColor) => void;
  onDraw: () => void;
  onPass: () => void;
  skin?: GameSkin;
}

export function HareegBoard({
  state,
  disabled,
  hintCardId,
  onPlay,
  onDraw,
  onPass,
  skin,
}: HareegBoardProps) {
  const [pendingWild, setPendingWild] = useState<HareegCard | null>(null);
  const hand = state.turn === 1 ? state.hands.p1 : state.hands.p2;
  const opponentHand = state.turn === 1 ? state.hands.p2 : state.hands.p1;
  const validIds = new Set(getValidHareegCards(state).map((card) => card.id));
  const top = state.discardPile[state.discardPile.length - 1];
  const canDraw = !disabled && state.drawnCardId === null && (
    state.pendingDraw > 0 || getValidHareegCards(state).length === 0
  );

  const play = (card: HareegCard) => {
    if (card.value === 'wild' || card.value === 'wildDraw4') {
      setPendingWild(card);
      return;
    }
    onPlay(card);
  };

  return (
    <div className="flex h-full w-full max-w-3xl flex-col items-center justify-between gap-4 py-3">
      <div className="flex w-full items-center justify-between rounded-2xl border border-[#D4AF37]/30 bg-[#082419]/80 px-4 py-2 text-sm font-bold text-[#F5EFE0]">
        <span>الخصم · {opponentHand.length} ورقة</span>
        <span>
          {state.pendingDraw > 0 ? `عقوبة السحب: ${state.pendingDraw}` : 'طابق اللون أو الرقم'}
        </span>
      </div>

      <div className="flex min-h-40 flex-1 items-center justify-center gap-5">
        <div className="flex -space-x-5 rtl:space-x-reverse" aria-label={`أوراق الخصم ${opponentHand.length}`}>
          {opponentHand.slice(0, Math.min(5, opponentHand.length)).map((card, index) => (
            <div
              key={card.id}
              aria-hidden="true"
              className="flex h-20 w-12 items-center justify-center rounded-lg border-2 bg-gradient-to-br from-[#7A1C24] to-[#26101A] text-xs font-black text-[#FFF0A6] shadow-lg"
              style={{
                zIndex: index,
                borderColor: skin?.boardBorder ?? '#F5DC84',
                color: skin?.p1Accent ?? '#FFF0A6',
                background: skin
                  ? `linear-gradient(145deg, ${skin.p1Fill} 0%, ${skin.boardFrame} 55%, ${skin.boardFelt} 100%)`
                  : undefined,
              }}
            >
              مجلس
            </div>
          ))}
        </div>

        <button
          type="button"
          disabled={!canDraw}
          onClick={onDraw}
          className="flex h-24 w-[3.4rem] shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-[#F5DC84] bg-[#401620] text-center text-xs font-extrabold text-[#FFF0A6] shadow-lg disabled:opacity-40 sm:h-28 sm:w-[4rem]"
          aria-label={state.pendingDraw > 0 ? `اسحب ${state.pendingDraw} ورقة` : 'اسحب ورقة'}
        >
          {state.pendingDraw > 0 ? `+${state.pendingDraw}` : 'اسحب'}
        </button>

        <div className="text-center text-xs font-bold text-[#C9D6CE]">
          <p className="mb-1">الورقة الحالية</p>
          <PlayingCard card={top} disabled />
          <p className={`mt-2 rounded-full px-3 py-1 text-white ${COLOR_STYLES[state.currentColor].bg}`}>
            {COLOR_STYLES[state.currentColor].label}
          </p>
        </div>
      </div>

      <div className="w-full rounded-2xl border border-[#D4AF37]/35 bg-[#082419]/90 p-3">
        <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-[#FFE89C]">
          <span>أوراق اللاعب {state.turn}</span>
          <span>{hand.length} ورقة</span>
        </div>
        <div className="flex min-h-28 gap-2 overflow-x-auto px-1 py-2">
          {hand.map((card) => (
            <PlayingCard
              key={card.id}
              card={card}
              disabled={disabled || !validIds.has(card.id)}
              onClick={() => play(card)}
              className={hintCardId === card.id ? 'ring-4 ring-[#FFF0A6] -translate-y-1' : ''}
            />
          ))}
        </div>
        {state.drawnCardId !== null && !disabled && (
          <button
            type="button"
            onClick={onPass}
            className="mt-2 w-full rounded-xl border border-[#D4AF37]/50 bg-[#143B2D] py-2 text-sm font-bold text-[#F5EFE0]"
          >
            احتفظ بالورقة وأنهِ دوري
          </button>
        )}
      </div>

      {pendingWild && !disabled && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-4">
          <div className="w-full max-w-xs rounded-2xl border-2 border-[#D4AF37] bg-[#0B2D20] p-5 text-center shadow-2xl">
            <h2 className="mb-4 text-lg font-extrabold text-[#FFE89C]">اختر اللون</h2>
            <div className="grid grid-cols-2 gap-3">
              {HAREEG_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => {
                    onPlay(pendingWild, color);
                    setPendingWild(null);
                  }}
                  className={`rounded-xl py-3 font-extrabold text-white ${COLOR_STYLES[color].bg}`}
                >
                  {COLOR_STYLES[color].label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPendingWild(null)}
              className="mt-4 text-sm font-bold text-[#C9D6CE]"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
