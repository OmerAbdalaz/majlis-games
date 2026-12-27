import { WifiOff } from 'lucide-react';
import { sfx } from '../utils/sound';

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
        onClick={(event) => event.stopPropagation()}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#D4AF37]/15 text-[#E8CA68] border border-[#D4AF37]/30">
          <WifiOff className="h-6 w-6" />
        </span>
        <p role="alert" className="text-sm font-bold leading-relaxed text-[#F5EFE0]">
          {message}
        </p>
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
