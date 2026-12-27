import { HelpCircle, X } from 'lucide-react';
import { GAMES_MAP, type GameId } from '../types/games';
import { sfx } from '../utils/sound';

const GAME_RULES: Record<GameId, string[]> = {
  seega: [
    'يضع كل لاعب حجرين في كل دور حتى يضع 12 حجراً؛ تبقى الخانة الوسطى فارغة في مرحلة الوضع.',
    'حرّك حجراً خطوة أفقية أو عمودية. تأكل حجر الخصم بحصاره بين حجرين من حجارتك، حتى لو كان في الوسط.',
    'بعد الأكل يستمر دورك، ويمكنك اختيار أي حركة قانونية. تفوز فوراً إذا بقي للخصم حجر واحد أو لم يبقَ له حجر.',
  ],
  safarjat: [
    'يمتلك كل لاعب 3 أحجار تبدأ مصفوفة في صفه الخاص على الرقعة المتصلة بخطوط.',
    'حرّك حجرك في دورك خطوة واحدة فقط عبر الخطوط المرسومة نحو موقع فارغ مجاور.',
    'يفوز أول لاعب يصطفّ له 3 أحجار أفقياً أو عمودياً أو قطرياً، بما في ذلك صف البداية.',
  ],
  kalb_tafar: [
    'تبدأ الرقعة بـ 12 حجراً لكل لاعب ويكون المربع الأوسط فارغاً للبدء بالحركة.',
    'تحرّك خطوة أفقية أو عمودية إلى مربع فارغ، أو اقفز فوق حجر خصم مجاور إلى مربع فارغ خلفه لأكله.',
    'الأكل إجباري عند توفره، ويجب إكمال سلسلة القفز بالحجر نفسه. تفوز بأكل أحجار الخصم أو منعه من الحركة.',
  ],
  chess: [
    'لكل قطعة حركتها المعروفة؛ لا يجوز تعريض الملك للكش أو تركه فيه. تشمل القواعد التبييت والأخذ بالتجاوز.',
    'عند وصول البيدق إلى آخر صف يُرقّى إلى وزيرة أو رخ أو فيل أو حصان. يفوز اللاعب بكش مات؛ والجمود تعادل.',
    'تُعلن المباراة تعادلاً أيضاً بعد 50 نقلة لكل لاعب دون تحريك بيدق أو أخذ قطعة.',
  ],
  dama: [
    'تبدأ كل جهة بـ12 قطعة على المربعات الداكنة؛ تتحرك القطعة العادية قطرياً للأمام خطوة واحدة.',
    'الأكل بالقفز القطري إجباري، ويجب إكمال سلسلة القفزات بالحجر نفسه. القطعة العادية تأكل للأمام فقط.',
    'عند بلوغ آخر صف تصبح القطعة ملكاً وتتحرك وتأكل قطرياً للأمام والخلف؛ يفوز من يأكل قطع الخصم أو يمنع حركته.',
  ],
  ludo: [
    'ارمِ النرد في دورك؛ وتحتاج إلى رقم 6 لإخراج أحد بيادقك من القاعدة إلى المسار.',
    'حرّك بيدقاً بعدد النرد، ولا يمكن دخول البيت إلا بالعدد الدقيق. الخانات الآمنة تحميك وأكل الخصم يعيده للقاعدة.',
    'تحصل على رمية إضافية عند الستة أو الأكل أو دخول البيت؛ ثلاث ستات متتالية تفوّت دورك. يفوز من يُدخل بيادقه الأربعة إلى المركز.',
  ],
  connect4: [
    'اختر أحد الأعمدة السبعة لإسقاط قرصك في أدنى خانة فارغة داخل الرف الخشبي.',
    'تناوب مع خصمك في وضع الأقراص ومراقبة محاولاته لبناء خط متصل.',
    'يفوز أول لاعب يكوّن صفاً من 4 أقراص متتالية أفقياً أو عمودياً أو قطرياً.',
  ],
  backgammon: [
    'ارمِ نردين، واستعمل كل رقم نقلةً مستقلة. إذا أمكن استعمال الرقمين وجب ذلك؛ وإذا أمكن رقم واحد فقط وجب استعمال الأكبر.',
    'أدخل أحجارك من العارضة أولاً. لا تهبط على نقطة يشغلها حجران أو أكثر للخصم؛ وأكل الحجر المنفرد يعيده إلى العارضة.',
    'بعد دخول جميع أحجارك إلى بيتك، أخرجها بالنرد. أول من يخرج أحجاره الخمسة عشر يفوز.',
  ],
  hareeg: [
    'تُلعب بصرة بكوتشينة كلاسيكية من 52 ورقة؛ يأخذ كل لاعب أربع أوراق وتوضع أربع أوراق مكشوفة على الطاولة.',
    'في دورك العب ورقة: اجمع بها ورقة أو أكثر من الطاولة إذا طابق رقمها ورقةً مكشوفة أو ساوى مجموع قيم الأوراق المختارة. الآس = 1، والأوراق من 2 إلى 10 بقيمتها.',
    'الولد (J) يلتقط كل أوراق الطاولة. لا تُجمع أوراق البنت والملك إلا بمطابقة الرتبة. إذا أفرغت الطاولة بورقة غير الولد تُسجّل «بسرة» وتساوي 10 نقاط؛ وإلا تبقى الورقة على الطاولة.',
    'بعد نفاد أوراق السحب يفوز صاحب أعلى نقاط: الآس والولد نقطة لكل منهما، 7 و10 الديناري (♦) = 10 لكل منهما، و2 النوادي (♣) = نقطتان، وكل بسرة = 10. صاحب أكبر عدد من الأوراق يأخذ 30 نقطة إضافية.',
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

        <ol className="max-h-[62dvh] space-y-3 overflow-y-auto text-sm leading-relaxed text-[#E3ECE7]">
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
