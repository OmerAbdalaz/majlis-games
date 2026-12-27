import { useState } from 'react';
import { Check, Coins, Gift, Lightbulb, Lock, Palette, Play, Sparkles } from 'lucide-react';
import {
  AD_COIN_REWARD,
  type GameId,
  type PieceThemeId,
} from '../types/games';
import {
  getSkinsForGame,
  getGameSkinPrice,
  STORE_GAME_TABS,
  STORE_GAME_TABS_MAP,
  type GameSkin,
} from '../data/skins';
import { sfx } from '../utils/sound';
import { SkinPreviewArt } from './SkinPreviewArt';
import { GameEmblem } from './icons/GameEmblems';

interface ShopViewProps {
  coins: number;
  hints: number;
  pieceThemeId: PieceThemeId;
  unlockedSkins: Record<GameId, string[]>;
  equippedSkins: Record<GameId, string>;
  onAddCoins: (amount: number) => void;
  onRequestRewardedAd: (onGranted: (coinsAdded: number) => void) => void;
  onBuyHints: (amount: number, cost: number) => boolean;
  onBuySkin: (gameId: GameId, skin: GameSkin) => boolean;
  onSelectTheme: (id: PieceThemeId) => void;
  onEquipSkin: (gameId: GameId, skinId: string) => void;
  onRequestSkinUnlockAd: (gameId: GameId, skin: GameSkin) => void;
}

export function ShopView({
  coins,
  hints,
  onAddCoins,
  unlockedSkins,
  equippedSkins,
  onRequestRewardedAd,
  onBuyHints,
  onBuySkin,
  onEquipSkin,
  onRequestSkinUnlockAd,
}: ShopViewProps) {
  const [selectedGameTab, setSelectedGameTab] = useState<GameId>('chess');
  const [feedback, setFeedback] = useState<string | null>(null);

  const showMsg = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => {
      setFeedback((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const activeSkins = getSkinsForGame(selectedGameTab);
  const unlockedSet = new Set(unlockedSkins[selectedGameTab] ?? []);
  const equippedId = equippedSkins[selectedGameTab] ?? activeSkins[0]?.id;
  const activeTabInfo = STORE_GAME_TABS_MAP[selectedGameTab];
  const unlockedCount = activeSkins.filter((s) => s.free || unlockedSet.has(s.id)).length;

  return (
    <div className="min-h-full heritage-surface-pattern pb-24">
      <div className="mx-auto max-w-4xl px-4 pt-safe sm:px-6">
        {/* Clean Header with Live Coin & Hint Counters */}
        <header className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-b from-[#FFF0B3] to-[#D4AF37] text-[#0A2E20] shadow-md">
              <Palette className="h-5 w-5" strokeWidth={2.3} />
            </span>
            <div>
              <h1 className="text-xl font-extrabold text-[#F5EFE0]">المتجر والتشكيلات</h1>
              <p className="text-xs font-semibold text-[#B6C5BC]">
                اختر تشكيلتك المفضلة لكل لعبة · ٣ مجانية والبقية بالكوينز
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-xl bg-[#0D3627] border border-[#D4AF37]/35 px-3 py-1.5 text-sm font-extrabold text-[#F5DC84] tabular-nums">
              <Coins className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
              <span>{coins}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl bg-[#0D3627] border border-[#D4AF37]/35 px-3 py-1.5 text-sm font-extrabold text-[#D1FAE5] tabular-nums">
              <Lightbulb className="h-4 w-4 text-[#6EE7B7]" aria-hidden="true" />
              <span>{hints}</span>
            </div>
          </div>
        </header>

        {feedback && (
          <div className="mb-3 rounded-xl bg-[#134A35] border border-[#F5DC84]/55 px-4 py-2.5 text-center text-sm font-bold text-[#FFF0B3] animate-pop-in">
            {feedback}
          </div>
        )}

        {/* Compact Quick Coins & Hints Strip */}
        <section
          aria-label="الرصيد والتلميحات"
          className="mb-4 grid grid-cols-2 gap-2.5 sm:gap-3"
        >
          <button
            type="button"
            onClick={() => {
              sfx.tap();
              onRequestRewardedAd((amt) => {
                onAddCoins(amt);
                showMsg(`تمت إضافة +${amt} كوينز لرصيدك!`);
              });
            }}
            className="flex items-center justify-between gap-2 rounded-2xl bg-gradient-to-l from-[#18583F] to-[#0D3827] px-3.5 py-2.5 border border-[#F5DC84]/40 text-right hover:border-[#FFE89C] active:scale-[0.98] transition-all"
          >
            <div className="min-w-0">
              <span className="block text-xs sm:text-sm font-extrabold text-[#FFF0B3] truncate">
              كوينز مجاني (+{AD_COIN_REWARD})
              </span>
              <span className="block text-[11px] font-semibold text-[#C9D6CE]">
                شاهد إعلاناً داخل التطبيق
              </span>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D4AF37] text-[#0A2E20] shadow">
              <Gift className="h-4.5 w-4.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onBuyHints(3, 30)) {
                sfx.coin();
                showMsg('تمت إضافة +3 تلميحات!');
              } else {
                sfx.tap();
                showMsg('تحتاج 30 كوينز لشراء 3 تلميحات');
              }
            }}
            className="flex items-center justify-between gap-2 rounded-2xl bg-[#0D3627] px-3.5 py-2.5 border border-[#D4AF37]/30 text-right hover:border-[#D4AF37]/60 active:scale-[0.98] transition-all"
          >
            <div className="min-w-0">
              <span className="block text-xs sm:text-sm font-extrabold text-[#F5EFE0] truncate">
                +3 تلميحات (30 كوينز)
              </span>
              <span className="block text-[11px] font-semibold text-[#B6C5BC]">
                لديك {hints} تلميح حالياً
              </span>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#134D38] text-[#6EE7B7] border border-[#6EE7B7]/35">
              <Lightbulb className="h-4.5 w-4.5" />
            </span>
          </button>
        </section>

        {/* Organized 7 Game Tabs */}
        <section aria-label="تبويبات الألعاب السبع" className="mb-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
            {STORE_GAME_TABS.map((tab) => {
              const active = selectedGameTab === tab.gameId;
              return (
                <button
                  key={tab.gameId}
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    setSelectedGameTab(tab.gameId);
                  }}
                  className={`flex shrink-0 items-center gap-2 rounded-2xl px-3.5 py-2 text-xs sm:text-sm font-extrabold transition-all border ${
                    active
                      ? 'bg-gradient-to-b from-[#FFF0B3] via-[#D4AF37] to-[#B0861C] text-[#0A2E20] border-[#FFF8D6] shadow-[0_6px_16px_rgba(212,175,55,0.35)]'
                      : 'bg-[#0D3627] text-[#E5E7EB] border-[#D4AF37]/25 hover:border-[#D4AF37]/60'
                  }`}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center">
                    <GameEmblem gameId={tab.gameId} size={24} />
                  </span>
                  <span className="whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section Title for Active Game Tab */}
        <div className="mb-3 flex items-center justify-between gap-2 rounded-2xl bg-[#0B2D20]/90 border border-[#D4AF37]/25 px-4 py-2.5">
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-extrabold text-[#F5DC84]">
              تشكيلات {activeTabInfo.label}
            </h2>
            <p className="text-[11px] font-semibold text-[#B6C5BC] truncate">
              {activeTabInfo.sectionHint}
            </p>
          </div>
          <span className="shrink-0 rounded-xl bg-[#134A35] border border-[#D4AF37]/30 px-2.5 py-1 text-xs font-extrabold text-[#FFF0B3] tabular-nums">
            {unlockedCount} / 100 متاح
          </span>
        </div>

        {/* 10 Skins Grid (First 3 Free + 7 Ad-Locked) */}
        <section
          aria-label={`شبكة تشكيلات ${activeTabInfo.label}`}
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5"
        >
          {activeSkins.map((skin) => {
            const isUnlocked = skin.free || unlockedSet.has(skin.id);
            const isEquipped = equippedId === skin.id;
            const price = getGameSkinPrice(skin);

            return (
              <div
                key={skin.id}
                className={`relative flex flex-col justify-between gap-2.5 rounded-2xl p-2.5 sm:p-3 border transition-all ${
                  isEquipped
                    ? 'bg-gradient-to-b from-[#17583F] to-[#0C3123] border-[#F5DC84] shadow-[0_10px_24px_rgba(212,175,55,0.22)]'
                    : isUnlocked
                      ? 'bg-[#0D3627] border-[#D4AF37]/35 hover:border-[#F5DC84]/70'
                      : 'bg-[#09271C] border-[#D4AF37]/25'
                }`}
              >
                {/* Skin Miniature Visual Preview */}
                <div className="relative">
                  <SkinPreviewArt skin={skin} />

                  {/* Top-Right Status Badge: مُفعّل / متاح / Lock */}
                  {isEquipped ? (
                    <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-1 rounded-lg bg-[#D4AF37] px-2 py-0.5 text-[10px] font-extrabold text-[#0A2E20] shadow">
                      <Check className="h-3 w-3" strokeWidth={2.8} />
                      <span>مُفعّل</span>
                    </span>
                  ) : isUnlocked ? (
                    <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-1 rounded-lg bg-[#0F4C36]/95 border border-[#6EE7B7]/45 px-2 py-0.5 text-[10px] font-extrabold text-[#D1FAE5] shadow">
                      <Sparkles className="h-2.5 w-2.5 text-[#6EE7B7]" />
                      <span>متاح</span>
                    </span>
                  ) : (
                    <span
                      aria-label="تشكيلة مقفلة"
                      className="absolute top-1.5 right-1.5 flex h-6.5 w-6.5 items-center justify-center rounded-lg bg-gradient-to-b from-[#FFE993] to-[#C8941C] text-[#0A2E20] shadow-md"
                    >
                      <Lock className="h-3.5 w-3.5" strokeWidth={2.6} />
                    </span>
                  )}

                  {/* Skin index */}
                  <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/55 px-1.5 py-0.5 text-[10px] font-bold text-[#F5EFE0] tabular-nums">
                    #{skin.index}
                  </span>
                </div>

                {/* Title & Subtitle */}
                <div className="min-w-0 text-right">
                  <h3 className="truncate text-xs sm:text-sm font-extrabold text-[#F5EFE0]">
                    {skin.name}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-[10.5px] font-medium text-[#B6C5BC]">
                    {skin.subtitle}
                  </p>
                </div>

                {/* Bottom Action Button */}
                {isEquipped ? (
                  <button
                    type="button"
                    disabled
                    className="flex w-full items-center justify-center gap-1 rounded-xl bg-[#D4AF37]/20 border border-[#F5DC84]/55 py-2 text-xs font-extrabold text-[#FFF0B3]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>مُفعّلة حالياً</span>
                  </button>
                ) : isUnlocked ? (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.coin();
                      onEquipSkin(skin.gameId, skin.id);
                      showMsg(`تم تفعيل تشكيلة «${skin.name}»`);
                    }}
                    className="w-full rounded-xl bg-[#14523B] border border-[#6EE7B7]/35 py-2 text-xs font-extrabold text-[#D1FAE5] hover:bg-[#1A684B] active:scale-[0.98] transition-all"
                  >
                    تفعيل
                  </button>
                ) : (
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (coins < price) {
                          sfx.tap();
                          showMsg(`تحتاج ${price} كوينز لشراء هذه التشكيلة`);
                        } else if (onBuySkin(skin.gameId, skin)) {
                          sfx.coin();
                          showMsg(`تم شراء وتفعيل «${skin.name}»`);
                        }
                      }}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-[#FFF0B3] via-[#D4AF37] to-[#B0861C] py-2 text-xs font-extrabold text-[#0A2E20] shadow-[0_4px_12px_rgba(212,175,55,0.3)] hover:brightness-105 active:scale-[0.98] transition-all"
                    >
                      <Coins className="h-3.5 w-3.5" />
                      <span>شراء · {price.toLocaleString('en-US')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.tap();
                        onRequestSkinUnlockAd(skin.gameId, skin);
                      }}
                      className="flex w-full items-center justify-center gap-1 text-[10px] font-bold text-[#B6C5BC] hover:text-[#FFF0B3]"
                    >
                      <Play className="h-3 w-3 fill-current" />
                      <span>أو افتح بإعلان</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
