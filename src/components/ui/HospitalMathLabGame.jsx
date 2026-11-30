import { useState } from 'react';
import CodeAwareText from '../../utils/CodeAwareText';

const LAB_PUZZLES = [
  {
    id: 1,
    title: '1. فرق درجات الحرارة (Math.abs)',
    prompt: 'تغيّر الحرارة -1.23 درجة: ما ناتج Math.abs(-1.23)؟',
    extraNote: 'ومع الأرقام الصحيحة: Math.abs(-50) بترجع 50.',
    options: ['1.23', '-1.23', '1.0', '2.0'],
    answer: '1.23',
    explain: 'دالة Math.abs بتشيل الإشارة السالبة وترجع القيمة المطلقة الموجبة 1.23.',
  },
  {
    id: 2,
    title: '2. أمبولات المضاد والمحاليل (ceil & floor)',
    prompt: 'ما ناتج Math.ceil(6.022) + Math.floor(15.9994)؟',
    extraNote: 'ceil بتقرّب لفوق، و floor بتقرّب لتحت، والاتنين بيرجعوا double.',
    options: ['22.0', '22', '21.0', '23.0'],
    answer: '22.0',
    explain: '7.0 + 15.0 = 22.0 (لاحظي وجود .0 لأن ceil و floor بيرجعوا double).',
  },
  {
    id: 3,
    title: '3. معايرة ثوابت الأشعة (round, PI, E)',
    prompt: 'ما ناتج Math.round(Math.PI) + Math.round(Math.E)؟',
    extraNote: 'PI = 3.14159... و E = 2.71828...',
    options: ['6', '6.0', '5', '7'],
    answer: '6',
    explain: 'Math.round(3.14) = 3 و Math.round(2.71) = 3، و round بترجع عدد صحيح بدون .0 إذن الناتج 6.',
  },
  {
    id: 4,
    title: '4. النبض الحرج (min / max + abs)',
    prompt: 'ما ناتج Math.abs(Math.min(-3, -5))؟',
    extraNote: 'تحدي سريع: Math.min(3, 7) + 2 = 5، و Math.max للأكبر.',
    options: ['5', '3', '-5', '2'],
    answer: '5',
    explain: 'Math.min(-3, -5) بترجع -5 (الأصغر)، وبعدها Math.abs(-5) بترجع 5.',
  },
  {
    id: 5,
    title: '5. الأسس والجذور (pow & sqrt)',
    prompt: 'ما ناتج Math.sqrt(121.0) - Math.sqrt(256.0)؟',
    extraNote: 'وكمان Math.pow(10, -2) = 0.01، و Math.pow(3, 2) = 9.0، و Math.pow(2, 4) = 16.0.',
    options: ['-5.0', '5.0', '-5', '11.0'],
    answer: '-5.0',
    explain: 'جذر 121.0 هو 11.0 وجذر 256.0 هو 16.0، إذن 11.0 - 16.0 = -5.0.',
  },
];

export default function HospitalMathLabGame({ onComplete }) {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [bonusVal, setBonusVal] = useState(null);

  const current = LAB_PUZZLES[idx];

  const handlePick = (opt) => {
    if (selected !== null) return;
    setSelected(opt);
    if (opt === current.answer) {
      setScore((s) => s + 20);
    }
  };

  const handleNext = () => {
    if (idx < LAB_PUZZLES.length - 1) {
      setIdx((i) => i + 1);
      setSelected(null);
    } else {
      setFinished(true);
    }
  };

  if (finished) {
    return (
      <div dir="rtl" className="flex h-full flex-col justify-between gap-3 overflow-y-auto p-3.5 text-[#FFF5FA]">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <span className="text-sm font-extrabold text-[#34D399]">
            ✅ تم معايرة مختبر الأجهزة الحيوية بنجاح!
          </span>
          <span className="font-mono text-xs font-bold text-[#FBBF24]">الدقة: {score}%</span>
        </div>

        <div className="coddy-glass-card space-y-2.5 p-4">
          <div className="text-xs font-extrabold text-[#F472B6]">
            🔬 لوحة المعايرة المتقدمة (الممرضة جورجينا بتشكرك يا بشمهندسة!)
          </div>
          <p className="text-xs leading-relaxed text-[#DFCFE8]">
            <CodeAwareText text="كمان في كلاس Math عندنا دوال المثلثات sin, cos, tan (بالراديان)، ودوال التحويل toDegrees و toRadians، ومعامل الحموضة باللوغاريتم Math.log10." />
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setBonusVal(Math.random().toFixed(4))}
              className="coddy-btn-primary cursor-pointer px-4 py-2 text-xs"
            >
              🎲 احسبي معامل المكافأة عبر Math.random()
            </button>
            {bonusVal !== null && (
              <span dir="ltr" className="rounded-full border border-[#34D399]/40 bg-[#34D399]/15 px-3 py-1 font-mono text-xs font-extrabold text-[#34D399]">
                Math.random() ➔ {bonusVal}
              </span>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onComplete}
            className="coddy-btn-success cursor-pointer px-5 py-2 text-xs"
          >
            يلا نكتب كود التقرير →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="flex h-full flex-col justify-between gap-3 overflow-y-auto p-3.5 text-[#FFF5FA]">
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#34D399]" />
          <h3 className="text-sm font-extrabold">💓 شاشة العناية المركزة — ألغاز Math</h3>
        </div>
        <span className="font-mono text-xs font-bold text-[#FBCFE8]">
          {idx + 1} / {LAB_PUZZLES.length} • {score} pts
        </span>
      </div>

      <div className="coddy-glass-card flex-1 space-y-3 p-4">
        <div className="text-xs font-extrabold text-[#F472B6]">{current.title}</div>
        <p className="text-sm font-bold text-[#FFF5FA]">
          <CodeAwareText text={current.prompt} />
        </p>
        <p className="text-[11px] text-[#DFCFE8]">
          <CodeAwareText text={current.extraNote} />
        </p>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          {current.options.map((opt) => {
            const isPicked = selected === opt;
            const isRight = opt === current.answer;
            let cls = 'coddy-btn-ghost';
            if (selected !== null) {
              if (isRight) cls = 'coddy-btn-success';
              else if (isPicked) cls = 'mc-btn-redstone';
            }
            return (
              <button
                key={opt}
                type="button"
                onClick={() => handlePick(opt)}
                dir="ltr"
                className={`${cls} cursor-pointer py-2.5 font-mono text-xs font-bold`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <div className="rounded-xl border border-[#34D399]/35 bg-[#34D399]/10 p-3 text-xs text-[#FFF5FA]">
            <CodeAwareText text={current.explain} />
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={selected === null}
          onClick={handleNext}
          className="coddy-btn-primary cursor-pointer px-5 py-2 text-xs"
        >
          {idx < LAB_PUZZLES.length - 1 ? 'اللغز التالي →' : 'عرض لوحة المعايرة →'}
        </button>
      </div>
    </div>
  );
}
