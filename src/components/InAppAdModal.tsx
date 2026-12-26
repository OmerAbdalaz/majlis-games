import { useEffect, useState } from 'react';
import { Clock, Coins, Sparkles, WifiOff, X } from 'lucide-react';
import { AD_COIN_REWARD } from '../types/games';
import { sfx } from '../utils/sound';

const CLICKADILLA_SCRIPT_ID = 'clickadilla-sdk';
const CLICKADILLA_SRC = 'https://wpadmngr.com';
const CLICKADILLA_ADMP_ID = '477570';
const CLICKADILLA_BANNER_ID = '1511041';

function isAiStudioPreview(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    if (window.self !== window.top) return true;
  } catch {
    return true;
  }
  const host = window.location?.hostname ?? '';
  if (/^ais-(dev|pre)-.*\.run\.app$/i.test(host)) return true;
  if (/aistudio\.google\.com$/i.test(host)) return true;
  return false;
}

function ensureClickAdillaLoaded(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (isAiStudioPreview()) return;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;
  if (document.getElementById(CLICKADILLA_SCRIPT_ID)) return;

  const s = document.createElement('script');
  s.id = CLICKADILLA_SCRIPT_ID;
  s.async = true;
  s.src = CLICKADILLA_SRC;
  s.setAttribute('data-admpid', CLICKADILLA_ADMP_ID);
  document.head.appendChild(s);
}

export interface InAppAdModalProps {
  open: boolean;
  isRewarded: boolean;
  rewardAmount?: number;
  skinName?: string;
  onClose: (earnedReward: boolean) => void;
}

/**
 * ClickAdilla-only sponsor modal:
 * - Strictly skipped if navigator.onLine is false (never opens blank offline screens)
 * - Displays the exact 300x250 ClickAdilla banner container `<div data-banner-id="1511041"></div>` centered inside the emerald modal
 * - No iframes, no external direct links, and no external navigation
 * - Keeps the 5-second countdown transforming into the claim/close button
 */
export function InAppAdModal({
  open,
  isRewarded,
  rewardAmount = AD_COIN_REWARD,
  skinName,
  onClose,
}: InAppAdModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(5);
  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;
  const inPreview = isAiStudioPreview();

  useEffect(() => {
    if (!open || !isOnline) {
      setSecondsLeft(5);
      return;
    }

    ensureClickAdillaLoaded();
    setSecondsLeft(5);

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, [open, isOnline]);

  // Never render the modal when offline
  if (!open || !isOnline) return null;

  const canClose = secondsLeft <= 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="إعلان الراعي"
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/82 backdrop-blur-[4px] p-3 sm:p-5"
    >
      <div className="relative flex w-full max-w-[360px] flex-col overflow-hidden rounded-3xl bg-gradient-to-b from-[#134B36] via-[#0C3324] to-[#071E15] border-2 border-[#D4AF37]/60 shadow-[0_26px_70px_rgba(0,0,0,0.75)] animate-pop-in">
        {/* Top bar: Sponsor title + Reward badge + 5s Countdown / Close button */}
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#D4AF37]/25 bg-[#071E15]/95 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            {skinName ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37]/20 border border-[#F5DC84]/45 px-2.5 py-1 text-xs font-extrabold text-[#FFF0B3] truncate">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#F5DC84]" />
                <span className="truncate">فتح: {skinName}</span>
              </span>
            ) : isRewarded ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37]/20 border border-[#F5DC84]/45 px-2.5 py-1 text-xs font-extrabold text-[#FFF0B3] tabular-nums">
                {rewardAmount > 0 ? (
                  <>
                    <Coins className="h-3.5 w-3.5 text-[#F5DC84]" />
                    <span>+{rewardAmount} كوينز عند الإكمال</span>
                  </>
                ) : (
                  <span>أكمل الإعلان للحصول على الميزة</span>
                )}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#F5DC84]">
                <Sparkles className="h-4 w-4 text-[#D4AF37]" />
                <span>إعلان الراعي</span>
              </span>
            )}
          </div>

          {canClose ? (
            <button
              type="button"
              onClick={() => {
                sfx.tap();
                onClose(isRewarded || Boolean(skinName));
              }}
              aria-label={skinName ? 'استلام التشكيلة' : 'إغلاق الإعلان'}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#FFF2B8] to-[#D4AF37] text-[#0A2E20] border border-[#FFF8D6] shadow-[0_0_16px_rgba(245,220,132,0.55)] hover:brightness-105 active:scale-95 transition-all"
            >
              <X className="h-5 w-5" strokeWidth={2.7} />
            </button>
          ) : (
            <div
              aria-live="polite"
              aria-label={`يمكنك الإغلاق بعد ${secondsLeft} ثوانٍ`}
              className="inline-flex h-9 min-w-[3.4rem] shrink-0 items-center justify-center gap-1 rounded-full bg-[#0E3828] border border-[#D4AF37]/45 px-2.5 text-xs font-extrabold text-[#F5DC84] tabular-nums"
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{secondsLeft}ث</span>
            </div>
          )}
        </header>

        {/* Centered 300x250 ClickAdilla Banner Container */}
        <div className="flex w-full items-center justify-center px-4 py-6">
          <div className="relative flex h-[250px] w-[300px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#D4AF37]/35 bg-[#071F16] shadow-inner">
            <div data-banner-id={CLICKADILLA_BANNER_ID} className="h-[250px] w-[300px]" />
            {inPreview && (
              <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 px-4 text-center text-xs font-bold text-[#9EB3A7]">
                <span>مساحة بانر ClickAdilla (300×250)</span>
                <span className="text-[11px] font-semibold text-[#7A9486]">
                  معطّل داخل معاينة AI Studio ويعمل تلقائياً في التطبيق الفعلي / APK
                </span>
              </span>
            )}
          </div>
        </div>

        {/* Footer guidance */}
        <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-[#D4AF37]/20 bg-[#071E15]/95 px-4 py-2.5 text-[11px] font-bold text-[#B6C5BC]">
          <span className="truncate">
            {canClose
              ? skinName
                ? 'اضغط استلام التشكيلة لتفعيلها فوراً'
                : isRewarded
                  ? rewardAmount > 0
                    ? `اضغط (✕) لاستلام +${rewardAmount} كوينز`
                    : 'أكمل الإعلان لتفعيل الميزة المطلوبة'
                  : 'اضغط (✕) للعودة إلى اللعب'
              : `سيظهر زر ${skinName ? 'الاستلام' : 'الإغلاق'} بعد ${secondsLeft} ${secondsLeft === 1 ? 'ثانية' : 'ثوانٍ'}...`}
          </span>

          {canClose && (
            <button
              type="button"
              onClick={() => {
                sfx.tap();
                onClose(isRewarded || Boolean(skinName));
              }}
              className={`rounded-lg px-3.5 py-1.5 text-[11px] font-extrabold transition-all whitespace-nowrap ${
                skinName
                  ? 'bg-gradient-to-b from-[#FFF2B8] to-[#D4AF37] text-[#0A2E20] shadow-[0_4px_12px_rgba(212,175,55,0.45)] hover:brightness-105'
                  : 'bg-[#D4AF37]/20 border border-[#D4AF37]/45 text-[#F5DC84] hover:bg-[#D4AF37] hover:text-[#0A2E20]'
              }`}
            >
              {skinName ? 'استلام التشكيلة' : 'إغلاق ✕'}
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}

export function OfflineAdNotice({
  message,
  onClose,
}: {
  message: string | null;
  onClose: () => void;
}) {
  if (!message) return null;
  return (
    <div
      className="fixed inset-0 z-[135] flex items-center justify-center bg-black/65 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        className="flex w-full max-w-xs flex-col items-center gap-4 rounded-3xl bg-[#0D3627] border border-[#D4AF37]/45 p-6 text-center shadow-2xl animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#D4AF37]/15 text-[#E8CA68] border border-[#D4AF37]/30">
          <WifiOff className="h-6 w-6" />
        </span>
        <p className="text-sm font-bold leading-relaxed text-[#F5EFE0]">{message}</p>
        <button
          type="button"
          onClick={() => {
            sfx.tap();
            onClose();
          }}
          className="w-full rounded-xl bg-[#D4AF37] py-2.5 text-sm font-extrabold text-[#0A2E20]"
        >
          حسناً
        </button>
      </div>
    </div>
  );
}
