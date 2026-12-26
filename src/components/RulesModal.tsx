import { HelpCircle, X } from 'lucide-react';
import { GAMES_MAP, type GameId } from '../types/games';
import { sfx } from '../utils/sound';

const GAME_RULES: Record<GameId, [string, string, string]> = {
  seega: [
    'يضع كل لاعب حجرين بالتناوب حتى تمتلئ جميع الخانات مع بقاء المربع الأوسط فارغاً.',
    'في مرحلة التحريك، حرّك حجرك خطوة واحدة أفقياً أو عمودياً لحصار حجر الخصم بين حجرين وأكله.',
    'عند أكل قطعة، إذا توفرت لنفس القطعة حركة أكل أخرى يستمر دورك بها فقط، وإلا ينتقل الدور فوراً للخصم.',
  ],
  safarjat: [
    'يمتلك كل لاعب 3 أحجار تبدأ مصفوفة في صفه الخاص على الرقعة المتصلة بخطوط.',
    'حرّك حجرك في دورك خطوة واحدة فقط عبر الخطوط المرسومة نحو موقع فارغ مجاور.',
    'يفوز أول لاعب يصطفّ له 3 أحجار في خط مستقيم (أفقي أو عمودي أو مائل) خارج صف البداية.',
  ],
  kalb_tafar: [
    'تبدأ الرقعة بـ 12 حجراً لكل لاعب ويكون المربع الأوسط فارغاً للبدء بالحركة.',
    'تحرّك خطوة لمربع فارغ مجاور أو اقفز فوق حجر الخصم المجاور نحو مربع فارغ خلفه لأكله.',
    'عند وجود سلسلة قفز متاحة لنفس الحجر، واصل القفز حتى تنتهي السلسلة وتفوز بإنهاء أحجار الخصم.',
  ],
  chess: [
    'لكل قطعة حركتها الخاصة: البيدق للأمام، الرخ بخطوط مستقيمة، الفيل مائلاً، والحصان على شكل (L).',
    'تجمع الوزيرة حركة الرخ والفيل معاً، بينما يتحرك الملك مربعاً واحداً ويجب حمايته دائماً من الكش.',
    'يفوز اللاعب الذي يضع ملك الخصم في وضعية كش مات دون أي مخرج قانوني.',
  ],
  dama: [
    'تحرّك الأقراص العادية خطوة واحدة قطرياً للأمام فوق المربعات الداكنة فقط.',
    'اقفز فوق قرص الخصم لأكله، وإذا أتيحت لك سلسلة أكل متتالية فيجب إكمالها بنفس القطعة.',
    'عند وصول القرص إلى آخر صف الخصم يتوَّج ملكاً ويتحرك للأمام والخلف قطرياً.',
  ],
  ludo: [
    'ارمِ النرد في دورك؛ وتحتاج إلى رقم 6 لإخراج أحد بيادقك من القاعدة إلى المسار.',
    'النجوم الذهبية خانات آمنة تحميك، بينما الوقوف على خانة خصم عادية يعيده إلى قاعدته.',
    'احصل على رمية إضافية عند إخراج 6 أو أكل خصم، ويفوز أول من يُدخل بيادقه الأربعة إلى المركز.',
  ],
  connect4: [
    'اختر أحد الأعمدة السبعة لإسقاط قرصك في أدنى خانة فارغة داخل الرف الخشبي.',
    'تناوب مع خصمك في وضع الأقراص ومراقبة محاولاته لبناء خط متصل.',
    'يفوز أول لاعب يكوّن صفاً من 4 أقراص متتالية أفقياً أو عمودياً أو قطرياً.',
  ],
};

interface RulesModalProps {
  open: boolean;
  gameId: GameId;
  onClose: () => void;
}

export function RulesModal({ open, gameId, onClose }: RulesModalProps) {
  if (!open) return null;
  const meta = GAMES_MAP[gameId];
  const rules = GAME_RULES[gameId];

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rules-modal-title"
        className="relative w-full max-w-sm rounded-3xl bg-[#0B2D20] border border-[#D4AF37]/45 p-6 shadow-2xl animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D4AF37]/15 text-[#E8CA68] border border-[#D4AF37]/35">
              <HelpCircle className="h-5 w-5" />
            </span>
            <h2 id="rules-modal-title" className="text-lg font-extrabold text-[#F5EFE0]">
              قوانين {meta.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              sfx.tap();
              onClose();
            }}
            aria-label="إغلاق"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#C5D3CB] hover:bg-[#134231] hover:text-[#F5EFE0]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ol className="space-y-3 text-sm leading-relaxed text-[#E3ECE7]">
          {rules.map((text, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#D4AF37] text-xs font-extrabold text-[#0A2E20] tabular-nums">
                {idx + 1}
              </span>
              <span>{text}</span>
            </li>
          ))}
        </ol>

        <button
          type="button"
          onClick={() => {
            sfx.tap();
            onClose();
          }}
          className="mt-5 w-full rounded-xl bg-[#D4AF37] py-2.5 text-sm font-extrabold text-[#0A2E20] hover:bg-[#E8CA68] transition-colors"
        >
          فهمت، لنبدأ!
        </button>
      </div>
    </div>
  );
}
