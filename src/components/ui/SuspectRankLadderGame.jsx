import { useState } from 'react';
import CodeAwareText from '../../utils/CodeAwareText';

const IconCheck = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={className}>
    <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconAlert = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconReset = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8M3 3v5h5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconArrowLeft = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={className}>
    <path d="M19 12H5m7 7l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const COMPARE_CASES = [
  { id: 'eq', n1: 24, n2: 24, out: 'The two numbers are equal' },
  { id: 'gt', n1: 24, n2: 20, out: 'number 1 is greater than number 2' },
  { id: 'lt', n1: 20, n2: 24, out: 'number 1 is less than number 2' },
];

/**
 * Interactive 3-task forensic evidence sorting game for Level 4 Station 2 (Slides 15–28):
 * 1. Positive / Negative / Zero sensor reading with glowing Flowchart path.
 * 2. Two-suspect comparison scale (number1 vs number2 — Slide 22 verbatim).
 * 3. "How many paths will execute?" visual quiz (else if ladder vs 3 independent ifs).
 */
export default function SuspectRankLadderGame({ onComplete }) {
  const [task, setTask] = useState(1);

  // Task 1: Positive / Negative / Zero
  const [sensorX, setSensorX] = useState(null);
  const [testedSensor, setTestedSensor] = useState({ pos: false, neg: false, zero: false });

  // Task 2: Compare two numbers (Slide 22)
  const [activeCase, setActiveCase] = useState(null);
  const [testedCases, setTestedCases] = useState({});

  // Task 3: How many paths quiz (for score = 95)
  const [quizAnswers, setQuizAnswers] = useState({ ladder: null, independent: null });

  const [feedback, setFeedback] = useState(null);

  const handleTestSensor = (key, val) => {
    setSensorX(val);
    setTestedSensor((prev) => ({ ...prev, [key]: true }));
    if (val > 0) {
      setFeedback({ type: 'success', text: `x = ${val} > 0 (true) ➔ يتنفذ المسار الأول: "Positive"` });
    } else if (val < 0) {
      setFeedback({ type: 'success', text: `x = ${val} < 0 (true) ➔ يتنفذ المسار الثاني: "Negative"` });
    } else {
      setFeedback({ type: 'success', text: `x = 0 (الشرطان false) ➔ يتنفذ فرع else: "Zero"` });
    }
  };

  const task1Done = testedSensor.pos && testedSensor.neg && testedSensor.zero;

  const handleTestCompare = (c) => {
    setActiveCase(c);
    setTestedCases((prev) => ({ ...prev, [c.id]: true }));
    setFeedback({
      type: 'success',
      text: `number1 = ${c.n1}, number2 = ${c.n2} ➔ "${c.out}"`,
    });
  };

  const task2Done = COMPARE_CASES.every((c) => testedCases[c.id]);

  const handleQuizPick = (kind, val) => {
    setQuizAnswers((prev) => ({ ...prev, [kind]: val }));
    const correct = kind === 'ladder' ? val === '1' : val === '3';
    if (correct) {
      setFeedback({
        type: 'success',
        text:
          kind === 'ladder'
            ? 'دقيق! في سلم else if يتنفذ مسار واحد بالضبط (exactly 1 path) ثم يتوقف.'
            : 'أحسنتِ! في 3 جمل if مستقلة لـ score = 95، تتحقق الشروط الثلاثة فتطبع 3 مسارات!',
      });
    } else {
      setFeedback({
        type: 'error',
        text:
          kind === 'ladder'
            ? 'راجعي السلايد: سلم if / else if / else ينفذ مساراً واحداً بالضبط عند أول شرط صحيح.'
            : 'انتبهي: هنا 3 جمل if منفصلة (independent tests)، و 95 تحقق >=90 و >=70 و >=40 كلها!',
      });
    }
  };

  const task3Done = quizAnswers.ladder === '1' && quizAnswers.independent === '3';

  const resetAll = () => {
    setTask(1);
    setSensorX(null);
    setTestedSensor({ pos: false, neg: false, zero: false });
    setActiveCase(null);
    setTestedCases({});
    setQuizAnswers({ ladder: null, independent: null });
    setFeedback(null);
  };

  return (
    <div className="coddy-mirror-panel rounded-2xl p-5 flex flex-col gap-4 border border-pink-400/25">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center text-amber-300 text-base">
            🔍
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              مكتب فرز الأدلة والمشتبهين
            </h3>
            <p className="text-xs text-pink-200/75">
              3 مهام تفاعلية مطابقة لسلايدات المحاضرة (15–28)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {[1, 2, 3].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => {
                setFeedback(null);
                setTask(num);
              }}
              className={`w-7 h-7 rounded-lg text-xs font-bold border transition-colors ${
                task === num
                  ? 'bg-pink-500 text-white border-pink-300'
                  : num < task
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                  : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10'
              }`}
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            onClick={resetAll}
            title="إعادة المهام"
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
          >
            <IconReset className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Task 1: Positive / Negative / Zero */}
      {task === 1 && (
        <div className="flex flex-col gap-4">
          <div className="coddy-glass-card p-3.5 rounded-xl border border-amber-400/25">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
              مهمة 1 — فحص قراءة حساس الخزنة (Positive / Negative / Zero)
            </span>
            <p className="text-xs sm:text-sm text-white/90 mt-2">
              جرّبي القيم الثلاث لمتابعة المسار المضيء في سلم <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-amber-300">if / else if / else</span>:
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {[
              { key: 'pos', val: 12, label: 'x = 12 (موجب)' },
              { key: 'neg', val: -5, label: 'x = -5 (سالب)' },
              { key: 'zero', val: 0, label: 'x = 0 (صفر)' },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => handleTestSensor(item.key, item.val)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 ${
                  sensorX === item.val
                    ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                    : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
                }`}
              >
                <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">
                  {item.label}
                </span>
                {testedSensor[item.key] && <IconCheck className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
            ))}
          </div>

          <div dir="ltr" style={{ unicodeBidi: 'isolate' }} className="bg-[#120B1C] border border-pink-400/25 rounded-xl p-3 space-y-2 font-mono text-xs">
            {[
              { code: 'if (x > 0)', out: 'Positive', active: sensorX !== null && sensorX > 0 },
              { code: 'else if (x < 0)', out: 'Negative', active: sensorX !== null && sensorX < 0 },
              { code: 'else', out: 'Zero', active: sensorX === 0 },
            ].map((row) => (
              <div
                key={row.out}
                className={`flex items-center justify-between px-3 py-2 rounded-lg border ${
                  row.active
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                    : 'bg-white/[0.02] border-white/10 text-white/55'
                }`}
              >
                <span>{row.code}</span>
                <span>→ "{row.out}" {row.active ? '✓' : ''}</span>
              </div>
            ))}
          </div>

          {task1Done && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setTask(2);
                }}
                className="coddy-btn-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>المهمة 2: ميزان مقارنة مشتبهَين</span>
                <IconArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Task 2: Compare two numbers (Slide 22) */}
      {task === 2 && (
        <div className="flex flex-col gap-4">
          <div className="coddy-glass-card p-3.5 rounded-xl border border-amber-400/25">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
              مهمة 2 — ميزان المقارنة بين مشتبهَين (Slide 22)
            </span>
            <p className="text-xs sm:text-sm text-white/90 mt-2">
              <CodeAwareText text="اختبري حالات المقارنة الثلاث بين number1 و number2:" />
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {COMPARE_CASES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handleTestCompare(c)}
                className={`p-3 rounded-xl border text-center font-mono text-xs transition-all flex items-center justify-center gap-2 ${
                  activeCase?.id === c.id
                    ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                    : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
                }`}
              >
                <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>
                  {c.n1} vs {c.n2}
                </span>
                {testedCases[c.id] && <IconCheck className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
            ))}
          </div>

          <div dir="ltr" style={{ unicodeBidi: 'isolate' }} className="bg-[#120B1C] border border-pink-400/25 rounded-xl p-3 space-y-1.5 font-mono text-xs">
            {[
              { id: 'eq', code: 'if (number1 == number2)', out: 'The two numbers are equal' },
              { id: 'gt', code: 'else if (number1 > number2)', out: 'number 1 is greater than number 2' },
              { id: 'lt', code: 'else', out: 'number 1 is less than number 2' },
            ].map((row) => {
              const isMatch = activeCase?.id === row.id;
              return (
                <div
                  key={row.id}
                  className={`px-3 py-2 rounded-lg border ${
                    isMatch
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                      : 'bg-white/[0.02] border-white/10 text-white/50'
                  }`}
                >
                  <div>{row.code}</div>
                  <div className="text-[11px] text-amber-300 mt-0.5">→ "{row.out}"</div>
                </div>
              );
            })}
          </div>

          {task2Done && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setTask(3);
                }}
                className="coddy-btn-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>المهمة 3: كم مسار سيتنفذ؟</span>
                <IconArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Task 3: How many paths will execute? (Slide 17) */}
      {task === 3 && (
        <div className="flex flex-col gap-4">
          <div className="coddy-glass-card p-3.5 rounded-xl border border-amber-400/25">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
              مهمة 3 — اختبار «كم مسار سيتنفذ؟» للرقم score = 95
            </span>
            <p className="text-xs text-white/85 mt-1.5">
              قارني بين الهيكلين لنفس القيمة <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-amber-300">score = 95</span>:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Structure A: if / else if / else */}
            <div className="p-3 rounded-xl bg-[#120B1C] border border-white/15 space-y-2.5">
              <pre dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-[11px] text-emerald-200">{`if (score >= 90) ...
else if (score >= 70) ...
else ...`}</pre>
              <div className="text-[11px] text-pink-200">كم مسار يتنفذ هنا؟</div>
              <div className="flex gap-2">
                {['1', '3'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleQuizPick('ladder', opt)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold border ${
                      quizAnswers.ladder === opt
                        ? opt === '1'
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                          : 'bg-rose-500/25 border-rose-400 text-rose-200'
                        : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
                    }`}
                  >
                    {opt === '1' ? 'مسار 1 بالضبط' : '3 مسارات'}
                  </button>
                ))}
              </div>
            </div>

            {/* Structure B: 3 independent ifs */}
            <div className="p-3 rounded-xl bg-[#120B1C] border border-white/15 space-y-2.5">
              <pre dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-[11px] text-rose-200">{`if (score >= 90) ...
if (score >= 70) ...
if (score >= 40) ...`}</pre>
              <div className="text-[11px] text-pink-200">كم مسار يتنفذ هنا؟</div>
              <div className="flex gap-2">
                {['1', '3'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleQuizPick('independent', opt)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold border ${
                      quizAnswers.independent === opt
                        ? opt === '3'
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                          : 'bg-rose-500/25 border-rose-400 text-rose-200'
                        : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
                    }`}
                  >
                    {opt === '1' ? 'مسار 1 فقط' : '3 مسارات معاً'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {task3Done && (
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40">
              <span className="text-emerald-200 text-xs font-bold">
                ✨ ممتاز! فهمتِ هياكل المسارات بدقة 100%!
              </span>
              <button
                type="button"
                onClick={() => onComplete && onComplete()}
                className="coddy-btn-success px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>انتقلي لتحدي SuspectGrade.java</span>
                <IconArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Feedback */}
      {feedback && (
        <div
          className={`p-3 rounded-xl border text-xs leading-relaxed flex items-start gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
              : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <IconCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
          ) : (
            <IconAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
          )}
          <span>
            <CodeAwareText text={feedback.text} />
          </span>
        </div>
      )}
    </div>
  );
}
