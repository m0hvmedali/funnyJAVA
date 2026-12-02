import { useState } from 'react';
import CodeAwareText from '../../utils/CodeAwareText';

const SLIDE_EXPRESSIONS = [
  { id: 'e1', expr: '2 < 2', expected: false },
  { id: 'e2', expr: '3 != 2', expected: true },
  { id: 'e3', expr: '2 <= 2', expected: true },
  { id: 'e4', expr: '2 >= 3', expected: false },
];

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

/**
 * Interactive 4-stage forensic scanner game for Level 4 Station 1 (Slides 1–14):
 * 1. Evaluate 4 slide relational expressions (2 < 2, 3 != 2, 2 <= 2, 2 >= 3).
 * 2. Differentiate = (assignment) vs == (comparison) in the vault lock.
 * 3. Test simple `if (mark >= 50)`: 75 prints "you succeed", 40 prints nothing.
 * 4. Test Even/Odd room numbers (4 -> Even, 9 -> odd) via `number % 2 == 0`.
 */
export default function CrimeSceneOperatorsGame({ onComplete }) {
  const [stage, setStage] = useState(1);

  // Stage 1: 4 slide expressions
  const [answers1, setAnswers1] = useState({});

  // Stage 2: = vs ==
  const [stage2Choice, setStage2Choice] = useState(null);
  const [stage2Solved, setStage2Solved] = useState(false);

  // Stage 3: simple if (75 vs 40)
  const [selectedMark, setSelectedMark] = useState(null);
  const [testedMarks, setTestedMarks] = useState({ pass: false, fail: false });

  // Stage 4: Even / Odd (4 vs 9)
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [testedRooms, setTestedRooms] = useState({ even: false, odd: false });

  const [feedback, setFeedback] = useState(null);

  const stage1AllCorrect = SLIDE_EXPRESSIONS.every(
    (item) => answers1[item.id] === item.expected
  );

  const handleStage1Pick = (item, val) => {
    setAnswers1((prev) => ({ ...prev, [item.id]: val }));
    if (val === item.expected) {
      setFeedback({
        type: 'success',
        text: `صحيح! ${item.expr} تُرجع ${String(item.expected)}.`,
      });
    } else {
      setFeedback({
        type: 'error',
        text: `راجعي المقارنة: ${item.expr} ليست ${String(val)}.`,
      });
    }
  };

  const handleStage2Pick = (choice) => {
    setStage2Choice(choice);
    if (choice === '==') {
      setStage2Solved(true);
      setFeedback({
        type: 'success',
        text: 'ممتاز! a == b تقارن القيمتين دون تعديلهما، أما a = b فتضع قيمة b داخل a!',
      });
    } else {
      setStage2Solved(false);
      setFeedback({
        type: 'error',
        text: 'انتبهي! a = b تضع قيمة b داخل a، أما للمقارنة هل يساويه أم لا نستخدم ==.',
      });
    }
  };

  const handleTestMark = (key, val) => {
    setSelectedMark(val);
    setTestedMarks((prev) => ({ ...prev, [key]: true }));
    if (val >= 50) {
      setFeedback({
        type: 'success',
        text: 'لأن 75 >= 50 (true)، طبع البرنامج "you succeed".',
      });
    } else {
      setFeedback({
        type: 'success',
        text: 'لأن 40 >= 50 (false) ولا يوجد else، لا يطبع البرنامج شيئاً على الشاشة!',
      });
    }
  };

  const handleTestRoom = (key, num) => {
    setSelectedRoom(num);
    setTestedRooms((prev) => ({ ...prev, [key]: true }));
    if (num % 2 === 0) {
      setFeedback({
        type: 'success',
        text: `4 % 2 = 0 (true) ➔ "The number is Even"`,
      });
    } else {
      setFeedback({
        type: 'success',
        text: `9 % 2 = 1 != 0 (false) ➔ ينتقل إلى else ويطبع "The number is odd"`,
      });
    }
  };

  const stage3Done = testedMarks.pass && testedMarks.fail;
  const stage4Done = testedRooms.even && testedRooms.odd;

  const resetAll = () => {
    setStage(1);
    setAnswers1({});
    setStage2Choice(null);
    setStage2Solved(false);
    setSelectedMark(null);
    setTestedMarks({ pass: false, fail: false });
    setSelectedRoom(null);
    setTestedRooms({ even: false, odd: false });
    setFeedback(null);
  };

  return (
    <div className="coddy-mirror-panel rounded-2xl p-5 flex flex-col gap-4 border border-pink-400/25">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center text-amber-300 text-base">
            ⚖️
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              جهاز فحص مسرح الجريمة — بوابة الأدلة
            </h3>
            <p className="text-xs text-pink-200/75">
              4 تحديات سريعة مطابقة لسلايدات المحاضرة (1–14)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {[1, 2, 3, 4].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => {
                setFeedback(null);
                setStage(num);
              }}
              className={`w-7 h-7 rounded-lg text-xs font-bold transition-colors border ${
                stage === num
                  ? 'bg-pink-500 text-white border-pink-300'
                  : num < stage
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
            title="إعادة الفحص"
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
          >
            <IconReset className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Stage 1: Evaluate 4 slide relational expressions */}
      {stage === 1 && (
        <div className="flex flex-col gap-3">
          <div className="coddy-glass-card p-3.5 rounded-xl border border-amber-400/25">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
              تحدي 1 — تقييم معاملات المقارنة (Relational Operators)
            </span>
            <p className="text-xs sm:text-sm text-white/90 mt-2">
              حدّدي ناتج كل تعبير مقارنة (<span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-emerald-300">true</span> أو <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-rose-300">false</span>):
            </p>
          </div>

          <div className="space-y-2.5">
            {SLIDE_EXPRESSIONS.map((item) => {
              const picked = answers1[item.id];
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#120B1C] border border-white/15"
                >
                  <code
                    dir="ltr"
                    style={{ unicodeBidi: 'isolate' }}
                    className="font-mono text-sm font-bold text-amber-300"
                  >
                    {item.expr}
                  </code>
                  <div className="flex items-center gap-2">
                    {[true, false].map((val) => {
                      const isPicked = picked === val;
                      const isCorrect = val === item.expected;
                      return (
                        <button
                          key={String(val)}
                          type="button"
                          onClick={() => handleStage1Pick(item, val)}
                          dir="ltr"
                          style={{ unicodeBidi: 'isolate' }}
                          className={`px-3 py-1 rounded-lg font-mono text-xs font-bold border transition-all ${
                            isPicked
                              ? isCorrect
                                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                                : 'bg-rose-500/25 border-rose-400 text-rose-200'
                              : 'bg-white/5 border-white/15 text-white/80 hover:bg-white/10'
                          }`}
                        >
                          {String(val)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {stage1AllCorrect && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setStage(2);
                }}
                className="coddy-btn-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>التحدي التالي</span>
                <IconArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Stage 2: = vs == */}
      {stage === 2 && (
        <div className="flex flex-col gap-4">
          <div className="coddy-glass-card p-4 rounded-xl border border-amber-400/25">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
              تحدي 2 — قفل الخزنة: الفرق بين = و ==
            </span>
            <p className="text-xs sm:text-sm text-white/90 mt-2 leading-relaxed">
              <CodeAwareText text="نريد فحص تطابق الرمز المدخل pin مع الرمز السري 404 داخل شرط if دون تغيير قيمة pin. أي شرط نختاره؟" />
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleStage2Pick('==')}
              dir="ltr"
              style={{ unicodeBidi: 'isolate' }}
              className={`p-4 rounded-xl border font-mono text-sm transition-all ${
                stage2Choice === '=='
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-[#120B1C] border-white/15 text-white hover:border-pink-400/50'
              }`}
            >
              if (pin == 404)
            </button>
            <button
              type="button"
              onClick={() => handleStage2Pick('=')}
              dir="ltr"
              style={{ unicodeBidi: 'isolate' }}
              className={`p-4 rounded-xl border font-mono text-sm transition-all ${
                stage2Choice === '='
                  ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                  : 'bg-[#120B1C] border-white/15 text-white hover:border-pink-400/50'
              }`}
            >
              if (pin = 404)
            </button>
          </div>

          {stage2Solved && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setStage(3);
                }}
                className="coddy-btn-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>التحدي التالي</span>
                <IconArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Stage 3: Simple if (75 -> you succeed, 40 -> nothing printed) */}
      {stage === 3 && (
        <div className="flex flex-col gap-4">
          <div className="coddy-glass-card p-4 rounded-xl border border-amber-400/25">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
              تحدي 3 — اختبار جملة if البسيطة (بدون else)
            </span>
            <p className="text-xs sm:text-sm text-white/90 mt-2">
              جرّبي إدخال الدرجتين <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-emerald-300">75</span> و <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-rose-300">40</span> في الكود التالي:
            </p>
            <pre
              dir="ltr"
              style={{ unicodeBidi: 'isolate' }}
              className="mt-2 bg-[#120B1C] border border-white/10 rounded-xl p-3 font-mono text-xs text-sky-200"
            >{`if (mark >= 50) {\n    System.out.println("you succeed");\n}`}</pre>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleTestMark('pass', 75)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 ${
                selectedMark === 75
                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                  : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
              }`}
            >
              <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">
                mark = 75
              </span>
              {testedMarks.pass && <IconCheck className="w-3.5 h-3.5 text-emerald-400" />}
            </button>

            <button
              type="button"
              onClick={() => handleTestMark('fail', 40)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 ${
                selectedRoom === 40 || selectedMark === 40
                  ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                  : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
              }`}
            >
              <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">
                mark = 40
              </span>
              {testedMarks.fail && <IconCheck className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
          </div>

          <div
            dir="ltr"
            style={{ unicodeBidi: 'isolate' }}
            className="bg-[#0B0712] border border-pink-400/25 rounded-xl p-3 font-mono text-xs text-emerald-300 min-h-[48px] flex items-center"
          >
            {selectedMark === null
              ? '// Output Console: اختاري قيمة للاختبار...'
              : selectedMark >= 50
              ? '> you succeed'
              : '// (لم يُطبع أي شيء لأن الشرط false ولا يوجد else)'}
          </div>

          {stage3Done && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setStage(4);
                }}
                className="coddy-btn-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>التحدي الرابع: الزوجي والفردي</span>
                <IconArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Stage 4: Even / Odd suspect room numbers */}
      {stage === 4 && (
        <div className="flex flex-col gap-4">
          <div className="coddy-glass-card p-4 rounded-xl border border-amber-400/25">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
              تحدي 4 — فحص أرقام غرف المشتبهين (Even / Odd)
            </span>
            <p className="text-xs sm:text-sm text-white/90 mt-2">
              <CodeAwareText text="اختبري الغرفة رقم 4 والغرفة رقم 9 عبر الشرط number % 2 == 0:" />
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleTestRoom('even', 4)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 ${
                selectedRoom === 4
                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                  : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
              }`}
            >
              <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">
                number = 4
              </span>
              {testedRooms.even && <IconCheck className="w-3.5 h-3.5 text-emerald-400" />}
            </button>

            <button
              type="button"
              onClick={() => handleTestRoom('odd', 9)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 ${
                selectedRoom === 9
                  ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                  : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
              }`}
            >
              <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">
                number = 9
              </span>
              {testedRooms.odd && <IconCheck className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" dir="ltr" style={{ unicodeBidi: 'isolate' }}>
            <div
              className={`p-3 rounded-xl border font-mono text-xs ${
                selectedRoom === 4
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                  : 'bg-[#120B1C] border-white/10 text-white/50'
              }`}
            >
              <div className="text-amber-300 font-bold mb-1">if (number % 2 == 0)</div>
              <div>System.out.println("The number is Even");</div>
            </div>
            <div
              className={`p-3 rounded-xl border font-mono text-xs ${
                selectedRoom === 9
                  ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                  : 'bg-[#120B1C] border-white/10 text-white/50'
              }`}
            >
              <div className="text-pink-300 font-bold mb-1">else</div>
              <div>System.out.println("The number is odd");</div>
            </div>
          </div>

          {stage4Done && (
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40">
              <span className="text-emerald-200 text-xs font-bold">
                ✨ أتممتِ كل فحوصات المحطة بنجاح!
              </span>
              <button
                type="button"
                onClick={() => onComplete && onComplete()}
                className="coddy-btn-success px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>انتقلي لتحدي EvenOddGate.java</span>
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
