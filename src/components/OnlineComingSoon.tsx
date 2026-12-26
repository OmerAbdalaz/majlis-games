import { ArrowRight, Globe, RefreshCw, Sparkles } from 'lucide-react';
import { sfx } from '../utils/sound';

interface OnlineComingSoonProps {
  onBackToGames: () => void;
  gameName?: string;
  compact?: boolean;
}

export function OnlineComingSoon({
  onBackToGames,
  gameName,
  compact = false,
}: OnlineComingSoonProps) {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-[28px] border-2 border-[#D4AF37]/80 shadow-[0_22px_56px_rgba(0,0,0,0.72)] ${
        compact ? '' : 'max-w-md mx-auto'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 18%, #4F260B 0%, #2E1505 56%, #1D0C02 100%)',
      }}
    >
      {/* Subtle golden inner filigree border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-[#D4AF37]/30"
      />

      {/* Luxury Walnut & Gold Top Bar */}
      <div
        className="relative flex items-center justify-center gap-2 border-b-2 border-[#D4AF37]/50 px-5 py-3.5"
        style={{
          background: 'linear-gradient(180deg, #6B3611 0%, #462108 100%)',
        }}
      >
        <Globe className="h-4.5 w-4.5 text-[#F6DF87]" aria-hidden="true" />
        <span className="text-sm sm:text-base font-black tracking-wide text-[#FFE89C]">
          {gameName ? `لعب أونلاين · ${gameName}` : 'قسم اللعب أونلاين'}
        </span>
      </div>

      {/* Main Wooden-Gold Body */}
      <div className="relative flex flex-col items-center gap-5 px-6 py-8 text-center">
        {/* Attractive Refresh Icon Medallion */}
        <div className="relative flex items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute h-28 w-28 rounded-full opacity-55 blur-xl"
            style={{
              background:
                'radial-gradient(circle, rgba(245, 212, 92, 0.55) 0%, rgba(212, 175, 55, 0) 70%)',
            }}
          />
          <div
            className="relative flex h-22 w-22 items-center justify-center rounded-full border-2 border-[#FFE699]/80 shadow-[0_10px_28px_rgba(0,0,0,0.6),inset_0_2px_8px_rgba(255,240,180,0.35)]"
            style={{
              background:
                'linear-gradient(145deg, #E6C153 0%, #B8861B 55%, #7A5208 100%)',
            }}
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#FFEFA8]/50 bg-[#2A1304]/90 shadow-inner">
              <RefreshCw
                className="h-8 w-8 text-[#FFE48A] motion-safe:animate-[spin_7s_linear_infinite]"
                strokeWidth={2.3}
                aria-hidden="true"
              />
            </div>
            <span
              aria-hidden="true"
              className="absolute -top-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border border-[#FFEFA8]/80 bg-[#5C2E0E] text-[#FFE89C] shadow-md"
            >
              <Sparkles className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>

        {/* Clear Status Message */}
        <div className="space-y-3">
          <p className="text-lg sm:text-xl font-black leading-relaxed text-[#FFF3C9] drop-shadow-[0_2px_6px_rgba(0,0,0,0.55)]">
            قيد التطوير والمراجعة وسوف يفتح قريباً.. خليك قريب
          </p>

          <div
            aria-hidden="true"
            className="mx-auto flex w-36 items-center justify-center gap-2"
          >
            <span className="h-px flex-1 bg-gradient-to-l from-[#D4AF37]/80 to-transparent" />
            <span className="h-2 w-2 rotate-45 bg-[#F5DC84]" />
            <span className="h-px flex-1 bg-gradient-to-r from-[#D4AF37]/80 to-transparent" />
          </div>
        </div>

        {/* Back to Games Gold Action Button */}
        <button
          type="button"
          onClick={() => {
            sfx.tap();
            onBackToGames();
          }}
          className="mt-1 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#FFF0A6] px-6 py-3.5 text-base font-black text-[#1A1002] shadow-[0_10px_24px_rgba(212,175,55,0.38)] transition-transform hover:scale-[1.01] active:scale-[0.98]"
          style={{
            background:
              'linear-gradient(180deg, #FFEFA8 0%, #D4AF37 68%, #A67B14 100%)',
          }}
        >
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
          <span>الرجوع للألعاب</span>
        </button>
      </div>
    </div>
  );
}
