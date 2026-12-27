import { Check, Coins, Lock, Trophy, X } from 'lucide-react';
import { GAME_LEVELS_12, GAMES_MAP, type GameId } from '../types/games';
import { sfx } from '../utils/sound';

interface LevelPickerModalProps {
  open: boolean;
  gameId: GameId;
  selectedLevel: number;
  completedLevels: number[];
  onSelect: (level: number) => void;
  onClose: () => void;
}

export function LevelPickerModal({
  open,
  gameId,
  selectedLevel,
  completedLevels,
  onSelect,
  onClose,
}: LevelPickerModalProps) {
  if (!open) return null;
  const meta = GAMES_MAP[gameId];
  const completedSet = new Set(completedLevels);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="level-modal-title"
        className="relative flex max-h-[85vh] w-full max-w-md flex-col gap-4 rounded-3xl bg-[#0C3324] border border-[#D4AF37]/50 p-5 shadow-2xl animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D4AF37]/20 text-[#F5DC84] border border-[#D4AF37]/40">
              <Trophy className="h-5 w-5" />
            </span>
            <div>
              <h2 id="level-modal-title" className="text-base font-extrabold text-[#F5EFE0]">
                مستويات {meta.name} (1 - 12)
              </h2>
              <p className="text-xs font-semibold text-[#B6C5BC] tabular-nums">
                التقدم المحفوظ: {completedLevels.length} / 12 مستوى
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.tap();
              onClose();
            }}
            aria-label="إغلاق"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#C5D3CB] hover:bg-[#164D38]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Visual progress bar */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#071E15]">
          <div
            className="h-full rounded-full bg-gradient-to-l from-[#FFF0B3] via-[#D4AF37] to-[#9D7C1F] transition-all duration-300"
            style={{ width: `${Math.round((completedLevels.length / 12) * 100)}%` }}
          />
        </div>

        {/* 12 Progressive Levels Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 overflow-y-auto pl-0.5 pr-0.5 pb-1">
          {GAME_LEVELS_12.map((lv) => {
            const active = selectedLevel === lv.level;
            const done = completedSet.has(lv.level);
            const unlocked = lv.level === 1 || done || completedSet.has(lv.level - 1);
            return (
              <button
                key={lv.level}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  if (!unlocked) return;
                  sfx.tap();
                  onSelect(lv.level);
                  onClose();
                }}
                className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl p-3 text-center border transition-all duration-150 active:scale-[0.97] ${
                  active
                    ? 'bg-gradient-to-b from-[#D4AF37] to-[#A67E1A] border-[#FFF3BF] text-[#09241A] shadow-lg'
                    : done
                      ? 'bg-[#15503A] border-[#34D399]/55 text-[#F5EFE0] hover:border-[#F5DC84]'
                      : unlocked
                        ? 'bg-[#09261B] border-[#D4AF37]/25 text-[#F5EFE0] hover:border-[#D4AF37]/65 hover:bg-[#103D2C]'
                        : 'bg-[#071E15] border-white/10 text-[#77877D] cursor-not-allowed'
                }`}
              >
                {done && (
                  <span
                    className={`absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full ${
                      active ? 'bg-[#0A2E20] text-[#FFF0B3]' : 'bg-[#10B981] text-[#062118]'
                    }`}
                    title="مكتمل"
                  >
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                )}
                <span className="text-xs font-extrabold tabular-nums">
                  المستوى {lv.level}
                </span>
                {!unlocked && <Lock className="h-3.5 w-3.5" aria-label="مقفل" />}
                <span
                  className={`text-xs font-bold leading-tight ${
                    active ? 'text-[#0A2E20]' : 'text-[#F5DC84]'
                  }`}
                >
                  {lv.title}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-extrabold tabular-nums ${
                    active ? 'text-[#1F1704]' : 'text-[#B6C5BC]'
                  }`}
                >
                  <Coins className="h-3 w-3" />
                  <span>+{lv.rewardCoins}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
