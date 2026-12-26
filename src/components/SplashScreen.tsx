import { useEffect } from 'react';
import { BrandLogo } from './icons/GameEmblems';

interface SplashScreenProps {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  useEffect(() => {
    const timer = window.setTimeout(onFinish, 1500);
    return () => window.clearTimeout(timer);
  }, [onFinish]);

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center heritage-pattern px-6 select-none"
      role="status"
      aria-label="جاري تحميل مجلس الألعاب"
    >
      <div className="flex flex-col items-center gap-5 animate-pop-in">
        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-[#D4AF37]/15 blur-2xl scale-150" />
          <BrandLogo size={104} />
        </div>

        <div className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#F5EFE0]">
            مجلس الألعاب
          </h1>
          <p className="mt-1.5 text-sm font-semibold text-[#E8CA68]/90">
            سبع ألعاب لوحية وشعبية
          </p>
        </div>

        <div className="mt-6 w-56 flex flex-col items-center gap-2.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#061A12] border border-[#D4AF37]/30">
            <div className="h-full w-full rounded-full bg-gradient-to-l from-[#F5DC84] via-[#D4AF37] to-[#9A7618] animate-splash-fill" />
          </div>
          <span className="text-xs font-semibold text-[#D9C791]">
            جاري التحميل...
          </span>
        </div>
      </div>
    </div>
  );
}
