import { Box, Check, Lock, Play, Sparkles, X } from 'lucide-react';
import type { GameId } from '../types/games';
import { getSkinsForGame, STORE_GAME_TABS_MAP, type GameSkin } from '../data/skins';
import { sfx } from '../utils/sound';
import { SkinPreviewArt } from './SkinPreviewArt';

interface PiecesSheetProps {
  open: boolean;
  gameId: GameId;
  unlockedIds: string[];
  equippedSkinId: string;
  is3DView: boolean;
  onSelectSkin: (skinId: string) => void;
  onRequestSkinUnlockAd: (skin: GameSkin) => void;
  onToggle3D: (value: boolean) => void;
  onClose: () => void;
}

export function PiecesSheet({
  open,
  gameId,
  unlockedIds,
  equippedSkinId,
  is3DView,
  onSelectSkin,
  onRequestSkinUnlockAd,
  onToggle3D,
  onClose,
}: PiecesSheetProps) {
  if (!open) return null;

  const skins = getSkinsForGame(gameId);
  const unlockedSet = new Set(unlockedIds);
  const gameTitle = STORE_GAME_TABS_MAP[gameId]?.label ?? 'اللعبة';

  return (
    <div
      className="fixed inset-0 z-[75] flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`أشكال وتشكيلات ${gameTitle}`}
        className="flex max-h-[86dvh] w-full max-w-lg flex-col rounded-t-3xl sm:rounded-3xl bg-[#0D3627] border border-[#D4AF37]/45 p-5 shadow-2xl animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex shrink-0 items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-[#F5EFE0]">
              أشكال وتشكيلات {gameTitle}
            </h2>
            <p className="text-xs font-medium text-[#B6C5BC]">
              ٣ تشكيلات مجانية · افتح البقية بإعلان داخل التطبيق
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              sfx.tap();
              onClose();
            }}
            aria-label="إغلاق"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#082419] text-[#C9D6CE] border border-[#D4AF37]/25 hover:text-[#F5EFE0]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 2.5D / 2D Toggle (non-Chess boards) */}
        {gameId !== 'chess' && (
          <div className="mb-3 flex shrink-0 items-center justify-between rounded-2xl bg-[#082419] p-3 border border-[#D4AF37]/25">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#F5DC84] border border-[#D4AF37]/30">
                <Box className="h-4.5 w-4.5" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-[#F5EFE0]">عرض ثلاثي الأبعاد 2.5D</p>
                <p className="text-[11px] font-medium text-[#B6C5BC]">
                  {is3DView ? 'طاولة مائلة مع مجسمات بارزة' : 'عرض علوي مسطح كلاسيكي'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                sfx.tap();
                onToggle3D(!is3DView);
              }}
              aria-pressed={is3DView}
              className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition-colors ${
                is3DView
                  ? 'bg-[#D4AF37] text-[#0A2E20]'
                  : 'bg-[#124532] text-[#F5EFE0] border border-[#D4AF37]/30'
              }`}
            >
              {is3DView ? 'مُفعّل 2.5D' : 'مسطّح 2D'}
            </button>
          </div>
        )}

        {/* Scrollable Grid of 10 Skins for Current Game */}
        <div className="grid flex-1 grid-cols-2 gap-2.5 overflow-y-auto pr-0.5 pb-1">
          {skins.map((skin) => {
            const isUnlocked = skin.free || unlockedSet.has(skin.id);
            const isEquipped = equippedSkinId === skin.id;

            return (
              <div
                key={skin.id}
                className={`flex flex-col justify-between gap-2 rounded-2xl p-2.5 border transition-all ${
                  isEquipped
                    ? 'bg-[#15523B] border-[#F5DC84] shadow-[0_6px_16px_rgba(212,175,55,0.22)]'
                    : isUnlocked
                      ? 'bg-[#082419] border-[#D4AF37]/30 hover:border-[#F5DC84]/60'
                      : 'bg-[#071D15] border-[#D4AF37]/20'
                }`}
              >
                <div className="relative">
                  <SkinPreviewArt skin={skin} className="!h-20" />
                  {isEquipped ? (
                    <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-0.5 rounded-md bg-[#D4AF37] px-1.5 py-0.5 text-[10px] font-extrabold text-[#0A2E20]">
                      <Check className="h-3 w-3" strokeWidth={2.8} />
                      <span>مُفعّل</span>
                    </span>
                  ) : isUnlocked ? (
                    <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-0.5 rounded-md bg-[#0F4C36]/95 border border-[#6EE7B7]/45 px-1.5 py-0.5 text-[10px] font-extrabold text-[#D1FAE5]">
                      <Sparkles className="h-2.5 w-2.5 text-[#6EE7B7]" />
                      <span>متاح</span>
                    </span>
                  ) : (
                    <span className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-b from-[#FFE993] to-[#C8941C] text-[#0A2E20] shadow">
                      <Lock className="h-3 w-3" strokeWidth={2.5} />
                    </span>
                  )}
                </div>

                <div className="min-w-0 text-right">
                  <p className="truncate text-xs font-extrabold text-[#F5EFE0]">{skin.name}</p>
                  <p className="truncate text-[10px] font-medium text-[#B6C5BC]">{skin.subtitle}</p>
                </div>

                {isEquipped ? (
                  <button
                    type="button"
                    disabled
                    className="w-full rounded-xl bg-[#D4AF37]/20 border border-[#F5DC84]/50 py-1.5 text-[11px] font-extrabold text-[#FFF0B3]"
                  >
                    مُفعّلة
                  </button>
                ) : isUnlocked ? (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.coin();
                      onSelectSkin(skin.id);
                      onClose();
                    }}
                    className="w-full rounded-xl bg-[#14523B] border border-[#6EE7B7]/35 py-1.5 text-[11px] font-extrabold text-[#D1FAE5] hover:bg-[#1B6B4D]"
                  >
                    تفعيل
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.tap();
                      onRequestSkinUnlockAd(skin);
                    }}
                    className="flex w-full items-center justify-center gap-1 rounded-xl bg-gradient-to-b from-[#FFF0B3] to-[#D4AF37] py-1.5 text-[11px] font-extrabold text-[#0A2E20] hover:brightness-105"
                  >
                    <Play className="h-2.5 w-2.5 fill-current" />
                    <span>افتح بإعلان</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
