import { useState } from 'react';
import CodeAwareText from '../../utils/CodeAwareText';

function diagnoseLine(actual, expected) {
  const trimmed = actual.trim();
  if (!trimmed) return 'اكتبي السطر البرمجي الأول يا بشمهندسة!';
  if (!trimmed.endsWith(';')) {
    return 'نسيتي الفاصلة المنقوطة ; في آخر السطر!';
  }
  if (expected.includes('Scanner') && trimmed.toLowerCase().includes('scanner') && !trimmed.includes('Scanner')) {
    return 'خدي بالك! حرف S في Scanner لازم يكون Capital.';
  }
  if (expected.includes('System.in') && trimmed.toLowerCase().includes('system.in') && !trimmed.includes('System.in')) {
    return 'خدي بالك! حرف S في System.in لازم يكون Capital.';
  }
  const normActual = trimmed.replace(/\s+/g, ' ');
  const normExpected = expected.replace(/\s+/g, ' ');
  if (normActual === normExpected) return null;
  return 'تأكدي من كتابة السطر حرفياً بالمسافات والحروف الصحيحة.';
}

export default function ScannerMuscleMemoryDrill({ onComplete }) {
  const [drill, setDrill] = useState(1);
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [feedback, setFeedback] = useState('');
  const [done, setDone] = useState(false);

  const handleCheck = (e) => {
    e.preventDefault();
    if (drill === 1) {
      const err = diagnoseLine(line1, 'import java.util.Scanner;');
      if (err) {
        setFeedback(err);
        return;
      }
      setFeedback('ممتاز! تم استدعاء مكتبة Scanner لمكتب الاستقبال ✅');
      setTimeout(() => {
        setDrill(2);
        setLine1('');
        setFeedback('');
      }, 650);
      return;
    }

    if (drill === 2) {
      const err = diagnoseLine(line1, 'Scanner input = new Scanner(System.in);');
      if (err) {
        setFeedback(err);
        return;
      }
      setFeedback('عاش! كيبورد الممرضة جورجينا اتوصل بـ System.in ✅');
      setTimeout(() => {
        setDrill(3);
        setLine1('');
        setLine2('');
        setFeedback('');
      }, 650);
      return;
    }

    const err1 = diagnoseLine(line1, 'import java.util.Scanner;');
    if (err1) {
      setFeedback(`السطر الأول: ${err1}`);
      return;
    }
    const err2 = diagnoseLine(line2, 'Scanner console = new Scanner(System.in);');
    if (err2) {
      setFeedback(`السطر الثاني: ${err2}`);
      return;
    }
    setDone(true);
    setFeedback('شاشة المستشفى نورت! الكيبورد اتصل بالنظام رسمياً 🏥✨');
  };

  return (
    <div dir="rtl" className="flex h-full flex-col justify-between gap-3 overflow-y-auto p-3.5 text-[#FFF5FA]">
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#34D399]" />
          <h3 className="text-sm font-extrabold sm:text-base">
            ⌨️ تدريب توصيل لوحة المفاتيح (كتابة يدوية)
          </h3>
        </div>
        <span className="rounded-full border border-[#F472B6]/40 bg-[#F472B6]/15 px-2.5 py-0.5 font-mono text-xs font-bold text-[#FBCFE8]">
          التدريب {drill} / 3
        </span>
      </div>

      <form onSubmit={handleCheck} className="coddy-glass-card flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="space-y-3">
          {drill === 1 && (
            <>
              <div className="text-xs font-extrabold text-[#F472B6]">
                التدريب 1 (تفعيل مكتب الاستقبال):
              </div>
              <p className="text-xs text-[#DFCFE8]">
                <CodeAwareText text="اكتبي سطر الاستدعاء الكامل لجلب Scanner من حزمة java.util:" />
              </p>
              <code dir="ltr" className="block rounded-lg bg-[#1E162B] px-3 py-1.5 text-left font-mono text-xs text-[#34D399]">
                import java.util.Scanner;
              </code>
              <input
                dir="ltr"
                type="text"
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                placeholder="اكتبي السطر هنا..."
                className="mc-input w-full px-3 py-2.5 font-mono text-xs"
                autoFocus
              />
            </>
          )}

          {drill === 2 && (
            <>
              <div className="text-xs font-extrabold text-[#F472B6]">
                التدريب 2 (توصيل كيبورد الممرضة جورجينا):
              </div>
              <p className="text-xs text-[#DFCFE8]">
                <CodeAwareText text="اكتبي سطر إنشاء كائن Scanner جديد باسم input متصل بـ System.in:" />
              </p>
              <code dir="ltr" className="block rounded-lg bg-[#1E162B] px-3 py-1.5 text-left font-mono text-xs text-[#7DD3FC]">
                Scanner input = new Scanner(System.in);
              </code>
              <input
                dir="ltr"
                type="text"
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                placeholder="اكتبي السطر هنا..."
                className="mc-input w-full px-3 py-2.5 font-mono text-xs"
                autoFocus
              />
            </>
          )}

          {drill === 3 && (
            <>
              <div className="text-xs font-extrabold text-[#FBBF24]">
                التدريب 3 (تثبيت المهارة — غرفة الطوارئ بدون تلميح):
              </div>
              <p className="text-xs text-[#DFCFE8]">
                <CodeAwareText text="اكتبي السطرين معاً لإنشاء كائن Scanner جديد باسم console (لتثبيت إن الاسم اختياري):" />
              </p>
              <div className="space-y-2">
                <input
                  dir="ltr"
                  type="text"
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="السطر الأول: استدعاء المكتبة..."
                  className="mc-input w-full px-3 py-2 font-mono text-xs"
                  autoFocus
                />
                <input
                  dir="ltr"
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  placeholder="السطر الثاني: إنشاء كائن console..."
                  className="mc-input w-full px-3 py-2 font-mono text-xs"
                />
              </div>
            </>
          )}

          {feedback && (
            <p
              className={`text-xs font-bold ${
                feedback.includes('✅') || feedback.includes('🏥') ? 'text-[#34D399]' : 'text-[#FBBF24]'
              }`}
            >
              {feedback}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2">
          {!done ? (
            <button type="submit" className="coddy-btn-primary cursor-pointer px-5 py-2 text-xs">
              فحص الكتابة ✓
            </button>
          ) : (
            <button
              type="button"
              onClick={onComplete}
              className="coddy-btn-success cursor-pointer px-5 py-2 text-xs"
            >
              التالي: اختبار بطاقة الطاقم →
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
