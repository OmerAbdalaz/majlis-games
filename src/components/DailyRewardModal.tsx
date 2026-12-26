import { Coins, Gift, Sparkles } from 'lucide-react';
import { AD_COIN_REWARD, DAILY_REWARD_COINS } from '../types/games';
import { sfx } from '../utils/sound';

interface DailyRewardModalProps {
  open: boolean;
  onClaimFree: (coins: number) => void;
  onClaimBonus: (freeCoins: number, bonusCoins: number) => void;
  onRequestBonusAd: (onGranted: (bonusCoins: number) => void) => void;
  onClose: () => void;
}

export function DailyRewardModal({
  open,
  onClaimFree,
  onClaimBonus,
  onRequestBonusAd,
  onClose,
}: DailyRewardModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[105] flex items-center justify-center bg-black/72 backdrop-blur-[3px] p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="daily-reward-title"
        className="relative flex w-full max-w-xs flex-col items-center gap-4 overflow-hidden rounded-3xl bg-gradient-to-b from-[#15523B] via-[#0E3A29] to-[#082419] border-2 border-[#F5DC84]/65 p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.65)] animate-pop-in"
      >
        {/* Decorative top golden aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 left-1/2 h-32 w-56 -translate-x-1/2 rounded-full bg-[#D4AF37]/25 blur-2xl"
        />

        <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-b from-[#FFF2B8] via-[#D4AF37] to-[#8C6411] text-[#0A2E20] border-2 border-[#FFF8D6] shadow-[0_0_28px_rgba(245,220,132,0.5)]">
          <Gift className="h-10 w-10" strokeWidth={2.2} />
        </div>

        <div className="relative z-10 space-y-1.5">
          <div className="inline-flex items-center gap-1 text-xs font-bold text-[#F5DC84]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>هدية يومية</span>
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <h2 id="daily-reward-title" className="text-xl font-extrabold text-[#F5EFE0]">
            مكافأة الدخول اليومي
          </h2>
          <p className="text-xs font-medium text-[#C9D6CE]">
            أهلاً بعودتك لمجلس الألعاب! استلم مكافأتك اليومية
          </p>
        </div>

        {/* Reward amount highlight card */}
        <div className="relative z-10 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#072016]/85 border border-[#D4AF37]/40 py-3 px-4">
          <Coins className="h-6 w-6 text-[#F5DC84]" />
          <span className="text-2xl font-extrabold text-[#FFF2B8] tabular-nums">
            +{DAILY_REWARD_COINS}
          </span>
          <span className="text-sm font-bold text-[#E8CA68]">كوينز مجاناً</span>
        </div>

        {/* Primary free claim + Optional in-app ad (+50 coins bonus on close) */}
        <div className="relative z-10 flex w-full flex-col gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              sfx.coin();
              onClaimFree(DAILY_REWARD_COINS);
              onClose();
            }}
            className="w-full rounded-xl bg-gradient-to-b from-[#F8E291] to-[#D4AF37] py-3 text-sm font-extrabold text-[#0A2E20] shadow-lg hover:brightness-105 active:scale-[0.98] transition-all"
          >
            استلام المكافأة (+{DAILY_REWARD_COINS} كوينز)
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.tap();
              onRequestBonusAd((bonusCoins) => {
                onClaimBonus(DAILY_REWARD_COINS, bonusCoins);
                onClose();
              });
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#F5DC84] via-[#D4AF37] to-[#B0861C] px-4 py-3 text-sm font-extrabold text-[#0A2E20] shadow-[0_8px_20px_rgba(212,175,55,0.28)] active:scale-[0.98] transition-transform"
          >
            <Gift className="h-4.5 w-4.5 shrink-0" />
            <span>مضاعفة المكافأة (+{AD_COIN_REWARD} كوينز)</span>
          </button>

          <span className="text-[10px] font-semibold text-[#9EB3A7]">
            اختياري: شاهد إعلاناً داخل التطبيق وضاعف مكافأتك اليومية
          </span>
        </div>
      </div>
    </div>
  );
}
