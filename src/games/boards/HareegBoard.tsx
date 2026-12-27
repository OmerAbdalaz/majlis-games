import type { GameSkin } from '../../data/skins';
import type { PlayerNum } from '../../types/games';
import {
  getHareegScore,
  getValidHareegCards,
  type HareegCard,
  type HareegState,
} from '../hareeg';

const SUIT_MARKS = {
  clubs: '♣',
  diamonds: '♦',
  hearts: '♥',
  spades: '♠',
} as const;

function rankLabel(rank: number): string {
  if (rank === 1) return 'A';
  if (rank === 11) return 'J';
  if (rank === 12) return 'Q';
  if (rank === 13) return 'K';
  return String(rank);
}

function PlayingCard({
  card,
  disabled,
  onClick,
  selected = false,
  skin,
}: {
  card: HareegCard;
  disabled: boolean;
  onClick?: () => void;
  selected?: boolean;
  skin?: GameSkin;
}) {
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`${rankLabel(card.rank)} ${SUIT_MARKS[card.suit]}`}
      className={`relative flex aspect-[0.68] w-full max-w-[4.3rem] max-[560px]:max-w-[3rem] flex-col items-center justify-center rounded-lg border bg-gradient-to-br from-white to-[#E8E4DA] p-1 font-black shadow-md transition-transform disabled:opacity-45 ${
        selected ? '-translate-y-1 ring-2 ring-[#FFE89C]' : 'hover:-translate-y-1 active:scale-95'
      }`}
      style={{ borderColor: skin?.boardBorder ?? '#D4AF37', color: isRed ? '#C62828' : '#17251D' }}
    >
      <span className="self-start text-sm leading-none">{rankLabel(card.rank)}</span>
      <span className="text-2xl leading-none">{SUIT_MARKS[card.suit]}</span>
      <span className="self-end rotate-180 text-sm leading-none">{rankLabel(card.rank)}</span>
    </button>
  );
}

function CardBack({ skin }: { skin?: GameSkin }) {
  return (
    <div
      aria-hidden="true"
      className="flex aspect-[0.68] w-8 items-center justify-center rounded-md border-2 bg-gradient-to-br from-[#7A1C24] to-[#26101A] text-[9px] font-black text-[#FFF0A6] shadow"
      style={{
        borderColor: skin?.boardBorder ?? '#F5DC84',
        background: skin
          ? `linear-gradient(145deg, ${skin.p1Fill} 0%, ${skin.boardFrame} 55%, ${skin.boardFelt} 100%)`
          : undefined,
      }}
    >
      م
    </div>
  );
}

interface HareegBoardProps {
  state: HareegState;
  disabled: boolean;
  handPlayer: PlayerNum;
  hintCardId: number | null;
  onPlay: (card: HareegCard) => void;
  skin?: GameSkin;
}

export function HareegBoard({
  state,
  disabled,
  handPlayer,
  hintCardId,
  onPlay,
  skin,
}: HareegBoardProps) {
  const hand = handPlayer === 1 ? state.hands.p1 : state.hands.p2;
  const opponentHand = handPlayer === 1 ? state.hands.p2 : state.hands.p1;
  const validIds = new Set(getValidHareegCards(state).map((card) => card.id));
  const p1Score = getHareegScore(state, 1);
  const p2Score = getHareegScore(state, 2);

  return (
    <div className="flex h-full min-h-0 w-full max-w-3xl flex-col gap-2 overflow-hidden py-1">
      <div className="grid shrink-0 grid-cols-2 gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#082419]/85 px-3 py-2 text-center text-xs font-extrabold text-[#F5EFE0]">
        <span>اللاعب ١ · {p1Score} نقطة · {state.hands.p1.length} ورقة</span>
        <span>اللاعب ٢ · {p2Score} نقطة · {state.hands.p2.length} ورقة</span>
      </div>

      <div className="flex shrink-0 items-center justify-between rounded-xl border border-[#D4AF37]/25 bg-[#082419]/70 px-3 py-1.5 max-[560px]:py-1">
        <span className="text-xs font-bold text-[#D8E5DC]">أوراق الخصم</span>
        <div className="flex -space-x-3 rtl:space-x-reverse">
          {opponentHand.slice(0, 5).map((card) => <CardBack key={card.id} skin={skin} />)}
        </div>
        <span className="text-xs font-bold text-[#D8E5DC]">{opponentHand.length} ورقة</span>
      </div>

      <section
        aria-label="أوراق الطاولة"
        className="flex min-h-16 max-[560px]:min-h-10 flex-1 flex-wrap content-center items-center justify-center gap-1.5 overflow-y-auto rounded-2xl border-2 border-[#D4AF37]/45 bg-[radial-gradient(ellipse_at_50%_35%,#20714C,#0B3627_72%)] p-2 max-[560px]:p-1 shadow-inner"
      >
        {state.table.length ? (
          state.table.map((card) => (
            <div key={card.id} className="w-10">
              <PlayingCard card={card} disabled skin={skin} />
            </div>
          ))
        ) : (
          <p className="text-sm font-bold text-[#D7E8DE]">الطاولة فارغة — ابدأ جولة جمع جديدة</p>
        )}
      </section>

      <div className="flex shrink-0 items-center justify-between text-[11px] font-bold text-[#D7E8DE]">
        <span>باقي في الرزمة: {state.drawPile.length}</span>
        <span>{state.basras.p1 + state.basras.p2} بسرة · +10 لكل بسرة</span>
      </div>

      <section className="shrink-0 rounded-2xl border border-[#D4AF37]/35 bg-[#082419]/90 p-2 max-[560px]:p-1">
        <div className="mb-1.5 max-[560px]:mb-1 flex items-center justify-between text-xs font-extrabold text-[#FFE89C]">
          <span>{disabled ? 'انتظر دورك' : `دور اللاعب ${handPlayer} · العب ورقة`}</span>
          <span>{hand.length} ورقة</span>
        </div>
        <div className="grid grid-cols-4 justify-items-center gap-1.5">
          {hand.map((card) => (
            <PlayingCard
              key={card.id}
              card={card}
              disabled={disabled || state.turn !== handPlayer || !validIds.has(card.id)}
              onClick={() => onPlay(card)}
              selected={hintCardId === card.id}
              skin={skin}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
