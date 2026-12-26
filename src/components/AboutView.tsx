import { BookOpen, ExternalLink, Mail, Sparkles } from 'lucide-react';
import type { GameId } from '../types/games';
import { sfx } from '../utils/sound';
import { BrandLogo, GameEmblem } from './icons/GameEmblems';

interface HeritageEntry {
  id: GameId;
  title: string;
  originTag: string;
  story: string;
}

const HERITAGE_STORIES: HeritageEntry[] = [
  {
    id: 'seega',
    title: 'السيجة السودانية',
    originTag: 'تراث سوداني أصيل',
    story:
      'تُعد السيجة سيدة المجالس والسهرات في بوادي السودان وقراه؛ تُحفر خمس وعشرون حفرة في الرمل الدافئ ويُستخدم فيها الودع ونوى البلح أو الحصى، وتبقى الخانة الوسطى فارغة عند وضع الأحجار لكنها ليست آمنة من الأكل أثناء الحركة.',
  },
  {
    id: 'kalb_tafar',
    title: 'كلب طفر (شِدّة)',
    originTag: 'ألعاب البادية والدار',
    story:
      'من أعرق ألعاب الحنكة والمبادرة في التراث السوداني، سُمّيت بهذا الاسم لأن الحجر يطفر ويقفز في اللحظة الحاسمة ليقطع الطريق على المنافس، وتعكس روح المنافسة الشريفة وخفة البديهة في التجمعات الأهلية.',
  },
  {
    id: 'safarjat',
    title: 'صفرجت',
    originTag: 'ثلاثية الأضلاع التراثية',
    story:
      'لعبة شعبية سريعة الإيقاع تقوم على مدارات الخطوط والأقطار لإكمال الصف الثلاثي أولاً؛ اعتاد الأجداد رسم شبكتها بعصا على الرمل الناعم أو فوق مصاطب الطين لتتحول إلى تحدٍّ ذهني شيق بين الأصدقاء.',
  },
  {
    id: 'dama',
    title: 'الضامة',
    originTag: 'مجالس المدن والأحياء',
    story:
      'احتلت الضامة مكانة خاصة في مقاهي المدن السودانية والأمسيات الرمضانية، حيث تتجلى لذة التضحية الموزونة والقفزات المتتابعة حتى تتوج القطعة بـ«الشيخ» القادر على التحرك بحرية عبر الرقعة.',
  },
  {
    id: 'chess',
    title: 'الشطرنج',
    originTag: 'حكمة الملوك والندوات',
    story:
      'عرفه السودانيون عبر القرون كلعبة للتركيز والتفكير العميق في الأندية الثقافية والبيوت، ولا تزال له شعبية كبيرة تجمع بين الهواة والأساتذة في تحديات هادئة تُدار بأناقة الخشب المصقول والرخام.',
  },
  {
    id: 'ludo',
    title: 'الليدو',
    originTag: 'أنس العائلة واللمة',
    story:
      'رفيقة الأعياد واجتماعات الأسرة في السودان؛ تجمع الصغار والكبار حول رميات النرد وحماس الرقم ستة وطرافة «المطاردة» للوصول بالكلاب الأربعة إلى بيت الأمان وسط ضحكات وروح الطعرسة الودودة.',
  },
  {
    id: 'connect4',
    title: 'أربعة في صف',
    originTag: 'التحدي السريع بالأقراص',
    story:
      'لعبة سريعة تعتمد على إسقاط الأقراص في الأعمدة ومحاولة تكوين أربعة أقراص متصلة أفقياً أو عمودياً أو قطرياً.',
  },
  {
    id: 'backgammon',
    title: 'الطاولة',
    originTag: 'لعبة النرد والحركة',
    story:
      'لعبة استراتيجية يتسابق فيها اللاعبان لتحريك أحجارهما وفق رميتي النرد، مع أكل الحجر المنفرد وإدخاله من العارضة ثم إخراج جميع الأحجار.',
  },
  {
    id: 'hareeg',
    title: 'الحريق السوداني',
    originTag: 'كوتشينة سودانية',
    story:
      'تخلّص من أوراقك بمطابقة اللون أو الرقم، واستعمل أوراق +2 و+4 وتغيير اللون وعكس الاتجاه ومنع الدور، مع إمكان مراكمة أوراق العقوبة.',
  },
];

export function AboutView() {
  return (
    <div className="min-h-full heritage-surface-pattern pb-24">
      <div className="mx-auto max-w-4xl px-4 pt-safe sm:px-6">
        {/* Header */}
        <header className="flex items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo size={38} />
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#F5EFE0] truncate">
                عن المطور وتراثنا
              </h1>
              <p className="text-[11px] font-semibold text-[#C9D6CE]">
                أصالة الألعاب السودانية بروح عصرية
              </p>
            </div>
          </div>

          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0D3627] border border-[#D4AF37]/35 text-[#E8CA68]">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
        </header>

        {/* Developer Intro & Direct Email Contact Card */}
        <section
          aria-label="عن المطور"
          className="mb-6 rounded-3xl border border-[#D4AF37]/45 bg-gradient-to-br from-[#124532] via-[#0D3426] to-[#082218] p-5 shadow-[0_14px_30px_rgba(0,0,0,0.38)]"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/35 px-3 py-1 text-[11px] font-extrabold text-[#F5DC84]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>تطوير وإشراف تطبيق مجلس الألعاب</span>
              </div>
              <h2 className="text-lg font-extrabold text-[#F5EFE0] pt-1">
                رسالة المطور
              </h2>
              <p className="text-sm font-black text-[#FFF0B3]">
                المطور: عمر عبد العزيز عبد الله الوسيلة
              </p>
              <p dir="rtl" className="text-sm font-extrabold text-[#E8CA68]">
                اللهم صلِّ وسلم على نبينا محمد ﷺ
              </p>
              <p className="text-xs sm:text-sm font-medium leading-relaxed text-[#D2E0D8]">
                صُمّم تطبيق «مجلس الألعاب» ليكون بيتاً جامعاً لأجمل الألعاب السودانية التراثية
                والكلاسيكية العالمية، بأسلوب عملي مريح يعمل بدون إنترنت ويحفظ ذكريات الجلسات الطيبة.
                نسعد دائماً بملاحظاتكم ومقترحاتكم لتطوير المجلس.
              </p>
            </div>

            <a
              href="mailto:omerabdw457@gmail.com"
              onClick={() => sfx.tap()}
              aria-label="تواصل عبر البريد الإلكتروني omerabdw457@gmail.com"
              className="group flex shrink-0 items-center justify-center gap-2.5 rounded-2xl border border-[#F5DC84]/55 bg-gradient-to-b from-[#17583F] to-[#0C3526] px-4 py-3 text-right shadow-[0_8px_20px_rgba(212,175,55,0.22)] transition-all hover:border-[#FFE89C] hover:brightness-110 active:scale-[0.98]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4AF37]/20 border border-[#F5DC84]/45 text-[#FFE89C]">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col">
                <span className="text-xs font-extrabold text-[#FFF0B3] flex items-center gap-1">
                  <span>تواصل عبر البريد الإلكتروني</span>
                  <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
                </span>
                <span
                  dir="ltr"
                  className="text-xs font-bold tracking-wide text-[#E6EFEA]"
                >
                  omerabdw457@gmail.com
                </span>
              </div>
            </a>
          </div>
        </section>

        {/* Heritage History Section */}
        <section aria-label="تراثنا وتاريخ الألعاب السبعة">
          <div className="mb-3.5 flex items-center gap-2 text-xs font-extrabold text-[#E8CA68]">
            <span>تاريخ الألعاب في السودان</span>
            <span className="h-px flex-1 bg-[#D4AF37]/25" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {HERITAGE_STORIES.map((item) => (
              <article
                key={item.id}
                className="flex items-start gap-3.5 rounded-2xl border border-[#D4AF37]/25 bg-[#0D3627]/95 p-4 shadow-[0_8px_18px_rgba(0,0,0,0.28)]"
              >
                <div className="shrink-0 pt-0.5">
                  <GameEmblem gameId={item.id} size={58} />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <h3 className="text-base font-extrabold text-[#FFF0B3]">
                      {item.title}
                    </h3>
                    <span className="rounded-lg bg-[#082419] border border-[#D4AF37]/25 px-2 py-0.5 text-[10px] font-bold text-[#C9D6CE]">
                      {item.originTag}
                    </span>
                  </div>
                  <p className="text-xs font-medium leading-relaxed text-[#D2E0D8]">
                    {item.story}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
