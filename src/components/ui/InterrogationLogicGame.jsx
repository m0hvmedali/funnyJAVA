import { useState } from 'react';
import CodeAwareText from '../../utils/CodeAwareText';

const SLIDE6_GATES = [
  { id: 'g1', expr: '(2 == 3) && (-1 < 5)', expected: false },
  { id: 'g2', expr: '(2 == 3) || (-1 < 5)', expected: true },
  { id: 'g3', expr: '!(2 == 3)', expected: true },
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
 * Interactive 3-puzzle forensic logic game for Level 4 Station 3 (Slides 5–8):
 * 1. Logical gates (Slide 6): &&, ||, !
 * 2. Fix chained comparison trap (Slide 7): 2 <= x <= 10 -> x >= 2 && x <= 10 at x = 15
 * 3. Trace boolean variables (Slide 8): b1, b2, b3 -> true false true
 */
export default function InterrogationLogicGame({ onComplete }) {
  const [puzzle, setPuzzle] = useState(1);

  // Puzzle 1
  const [gateAnswers, setGateAnswers] = useState({});

  // Puzzle 2
  const [fixedChaining, setFixedChaining] = useState(false);
  const [testedAt15, setTestedAt15] = useState(false);

  // Puzzle 3 (Slide 8 trace)
  const [trace1, setTrace1] = useState(null); // b2 = false || b1 -> true
  const [trace2, setTrace2] = useState(null); // b1, b2, b3 -> true false true

  const [feedback, setFeedback] = useState(null);

  const puzzle1Done = SLIDE6_GATES.every((g) => gateAnswers[g.id] === g.expected);

  const handleGatePick = (gate, val) => {
    setGateAnswers((prev) => ({ ...prev, [gate.id]: val }));
    if (val === gate.expected) {
      setFeedback({ type: 'success', text: `صحيح! ${gate.expr} تُقيّم إلى ${String(gate.expected)}.` });
    } else {
      setFeedback({ type: 'error', text: `راجعي: ${gate.expr} ليست ${String(val)}.` });
    }
  };

  const handleFixChaining = (choice) => {
    if (choice === 'correct') {
      setFixedChaining(true);
      setFeedback({
        type: 'success',
        text: 'ممتاز! فصلنا الشرطين بـ &&: x >= 2 && x <= 10. الآن اختبري عند x = 15.',
      });
    } else {
      setFixedChaining(false);
      setFeedback({
        type: 'error',
        text: 'انتبهي! || سيعطي true لأي رقم أكبر من 2 أو أصغر من 10 (أي كل الأرقام)! النطاق المحصور يحتاج &&.',
      });
    }
  };

  const handleTestAt15 = () => {
    setTestedAt15(true);
    setFeedback({
      type: 'success',
      text: 'عند x = 15: (15 >= 2) هي true و (15 <= 10) هي false ➔ true && false تعطي false!',
    });
  };

  const handleTrace1 = (val) => {
    setTrace1(val);
    if (val === 'true') {
      setFeedback({ type: 'success', text: 'صحيح! false || true تعطي true لأن أحدهما true.' });
    } else {
      setFeedback({ type: 'error', text: 'b1 قيمتها true، و false || true تعطي true!' });
    }
  };

  const handleTrace2 = (val) => {
    setTrace2(val);
    if (val === 'true false true') {
      setFeedback({
        type: 'success',
        text: 'تتبّع احترافي 100%! b1=(3==4)||(3<=4) ➔ true، b2=(3>4) ➔ false، b3=(3>=1)&&(3<=5) ➔ true.',
      });
    } else {
      setFeedback({
        type: 'error',
        text: 'احسبيها خطوة بخطوة عند x=3, y=4: b1 هي true، و b2 هي false، و b3 هي true.',
      });
    }
  };

  const puzzle3Done = trace1 === 'true' && trace2 === 'true false true';

  const resetAll = () => {
    setPuzzle(1);
    setGateAnswers({});
    setFixedChaining(false);
    setTestedAt15(false);
    setTrace1(null);
    setTrace2(null);
    setFeedback(null);
  };

  return (
    <div className="coddy-mirror-panel rounded-2xl p-5 flex flex-col gap-4 border border-pink-400/25">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center text-amber-300 text-base">
            🕵️
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              جهاز كشف الكذب وتقاطع الأعذار
            </h3>
            <p className="text-xs text-pink-200/75">
              3 ألغاز منطقية مطابقة لسلايدات المحاضرة (5–8)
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
                setPuzzle(num);
              }}
              className={`w-7 h-7 rounded-lg text-xs font-bold border transition-colors ${
                puzzle === num
                  ? 'bg-pink-500 text-white border-pink-300'
                  : num < puzzle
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
            title="إعادة الألغاز"
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
          >
            <IconReset className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Puzzle 1: Slide 6 */}
      {puzzle === 1 && (
        <div className="flex flex-col gap-3">
          <div className="coddy-glass-card p-3.5 rounded-xl border border-amber-400/25">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
              لغز 1 — تحدي البوابات المنطقية (Slide 6)
            </span>
            <p className="text-xs sm:text-sm text-white/90 mt-2">
              قيّمي التعبيرات الثلاثة التالية (<span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-emerald-300">true</span> أم <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-rose-300">false</span>):
            </p>
          </div>

          <div className="space-y-2.5">
            {SLIDE6_GATES.map((g) => {
              const picked = gateAnswers[g.id];
              return (
                <div
                  key={g.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#120B1C] border border-white/15"
                >
                  <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-xs sm:text-sm text-amber-300 font-bold">
                    {g.expr}
                  </code>
                  <div className="flex items-center gap-2">
                    {[true, false].map((val) => {
                      const isPicked = picked === val;
                      const isCorrect = val === g.expected;
                      return (
                        <button
                          key={String(val)}
                          type="button"
                          onClick={() => handleGatePick(g, val)}
                          dir="ltr"
                          style={{ unicodeBidi: 'isolate' }}
                          className={`px-3 py-1 rounded-lg font-mono text-xs font-bold border ${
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

          {puzzle1Done && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setPuzzle(2);
                }}
                className="coddy-btn-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>اللغز 2: فخ الـ Chaining</span>
                <IconArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Puzzle 2: Slide 7 Chaining Trap */}
      {puzzle === 2 && (
        <div className="flex flex-col gap-4">
          <div className="coddy-glass-card p-3.5 rounded-xl border border-rose-400/30">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/30">
              لغز 2 — تصحيح شرط الكاميرات (فخ الـ Chaining — Slide 7)
            </span>
            <p className="text-xs sm:text-sm text-white/90 mt-2">
              <CodeAwareText text="الكود المكسور يكتب 2 <= x <= 10 ❌ وهي مرفوضة في جافا! اختاري الإصلاح الصحيح:" />
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleFixChaining('correct')}
              dir="ltr"
              style={{ unicodeBidi: 'isolate' }}
              className={`p-3.5 rounded-xl border font-mono text-xs sm:text-sm ${
                fixedChaining
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-[#120B1C] border-white/15 text-white hover:border-pink-400/50'
              }`}
            >
              x &gt;= 2 &amp;&amp; x &lt;= 10
            </button>
            <button
              type="button"
              onClick={() => handleFixChaining('or')}
              dir="ltr"
              style={{ unicodeBidi: 'isolate' }}
              className="p-3.5 rounded-xl border font-mono text-xs sm:text-sm bg-[#120B1C] border-white/15 text-white hover:border-pink-400/50"
            >
              x &gt;= 2 || x &lt;= 10
            </button>
          </div>

          {fixedChaining && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#120B1C] border border-emerald-400/30">
              <button
                type="button"
                onClick={handleTestAt15}
                className="coddy-btn-primary px-4 py-2 rounded-xl text-xs font-bold"
              >
                اختبري الشرط عند <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">x = 15</span>
              </button>
              {testedAt15 && (
                <button
                  type="button"
                  onClick={() => {
                    setFeedback(null);
                    setPuzzle(3);
                  }}
                  className="coddy-btn-success px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <span>اللغز 3: تتبع كود غرفة الاستجواب</span>
                  <IconArrowLeft className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Puzzle 3: Slide 8 Trace */}
      {puzzle === 3 && (
        <div className="flex flex-col gap-3">
          <div className="coddy-glass-card p-3.5 rounded-xl border border-amber-400/25">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
              لغز 3 — تتبّع كود غرفة الاستجواب (Slide 8)
            </span>
            <pre
              dir="ltr"
              style={{ unicodeBidi: 'isolate' }}
              className="mt-2 bg-[#120B1C] border border-white/10 rounded-xl p-3 font-mono text-[11px] text-sky-200 leading-relaxed"
            >{`boolean b1 = true;
boolean b2 = false || b1;
System.out.println(b2); // الخطوة 1

int x = 3, y = 4;
b1 = (x == y) || (x <= y);
b2 = x > y;
boolean b3 = (x >= 1) && (x <= 5);
System.out.println(b1 + " " + b2 + " " + b3); // الخطوة 2`}</pre>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
              <div className="text-xs font-bold text-pink-200">الخطوة 1: ما ناتج طباعة b2؟</div>
              <div className="flex gap-2">
                {['true', 'false'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleTrace1(opt)}
                    dir="ltr"
                    style={{ unicodeBidi: 'isolate' }}
                    className={`flex-1 py-1.5 rounded-lg font-mono text-xs font-bold border ${
                      trace1 === opt
                        ? opt === 'true'
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                          : 'bg-rose-500/25 border-rose-400 text-rose-200'
                        : 'bg-[#120B1C] border-white/15 text-white hover:bg-white/10'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
              <div className="text-xs font-bold text-pink-200">الخطوة 2: ما الناتج النهائي؟</div>
              <div className="flex flex-col gap-1.5">
                {['true false true', 'false false true'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleTrace2(opt)}
                    dir="ltr"
                    style={{ unicodeBidi: 'isolate' }}
                    className={`py-1.5 px-2 rounded-lg font-mono text-xs font-bold border ${
                      trace2 === opt
                        ? opt === 'true false true'
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                          : 'bg-rose-500/25 border-rose-400 text-rose-200'
                        : 'bg-[#120B1C] border-white/15 text-white hover:bg-white/10'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {puzzle3Done && (
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40">
              <span className="text-emerald-200 text-xs font-bold">
                ✨ فككتِ كل أعذار غرفة الاستجواب بنجاح!
              </span>
              <button
                type="button"
                onClick={() => onComplete && onComplete()}
                className="coddy-btn-success px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>انتقلي لتحدي RangeCheck.java</span>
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
