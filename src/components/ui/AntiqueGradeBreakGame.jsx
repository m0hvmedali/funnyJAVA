import { useState } from 'react';
import CodeAwareText from '../../utils/CodeAwareText';

const PART1_CASES = [
  { grade: 'A', label: "'A' — تحفة ممتازة", out: 'Excellent', branch: "case 'A'" },
  { grade: 'C', label: "'C' — تحفة جيدة", out: 'Good', branch: "case 'C'" },
  { grade: 'M', label: "'M' — رمز خاطئ", out: 'Wrong Input', branch: 'default' },
];

const FALLTHROUGH_TESTS = [
  {
    grade: 'A',
    lines: ['Excellent', 'Very Good', 'Good'],
    options: [
      { id: '1', label: 'Excellent فقط (سطر 1)' },
      { id: '3', label: 'Excellent ثم Very Good ثم Good (3 سطور)' },
    ],
    correctId: '3',
  },
  {
    grade: 'B',
    lines: ['Very Good', 'Good'],
    options: [
      { id: '2', label: 'Very Good ثم Good (سطران)' },
      { id: '1', label: 'Very Good فقط (سطر 1)' },
    ],
    correctId: '2',
  },
  {
    grade: 'C',
    lines: ['Good'],
    options: [
      { id: '1', label: 'Good فقط (سطر 1)' },
      { id: '2', label: 'Good ثم Failed (سطران)' },
    ],
    correctId: '1',
  },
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
 * 2-part interactive lab for Level 5 Station 2 (Slides 31–35):
 * Part 1: char switch with break ('A' -> Excellent, 'C' -> Good, 'M' -> Wrong Input).
 * Part 2: Program without break fall-through quiz ('A' -> 3 lines, 'B' -> 2 lines, 'C' -> 1 line).
 */
export default function AntiqueGradeBreakGame({ onComplete }) {
  const [part, setPart] = useState(1);

  // Part 1
  const [activeGrade, setActiveGrade] = useState(null);
  const [testedGrades, setTestedGrades] = useState({});

  // Part 2
  const [fallIdx, setFallIdx] = useState(0);
  const [fallAnswers, setFallAnswers] = useState({});

  const [feedback, setFeedback] = useState(null);

  const handlePart1 = (item) => {
    setActiveGrade(item);
    setTestedGrades((prev) => ({ ...prev, [item.grade]: true }));
    setFeedback({
      type: 'success',
      text: `إدخال '${item.grade}' دخل ${item.branch} وطبع "${item.out}".`,
    });
  };

  const part1Done = PART1_CASES.every((c) => testedGrades[c.grade]);

  const currentFall = FALLTHROUGH_TESTS[fallIdx];
  const handleFallPick = (optId) => {
    setFallAnswers((prev) => ({ ...prev, [currentFall.grade]: optId }));
    if (optId === currentFall.correctId) {
      setFeedback({
        type: 'success',
        text: `دقيق! مع '${currentFall.grade}' يطبع: ${currentFall.lines.join(' ➔ ')} ثم يتوقف عند break بتاع 'C'!`,
      });
    } else {
      setFeedback({
        type: 'error',
        text: 'انتبهي لغياب break;! البرنامج يستمر في السقوط (Fall-through) للـ cases التالية حتى يجد أول break;.',
      });
    }
  };

  const part2Done = FALLTHROUGH_TESTS.every((t) => fallAnswers[t.grade] === t.correctId);

  const resetAll = () => {
    setPart(1);
    setActiveGrade(null);
    setTestedGrades({});
    setFallIdx(0);
    setFallAnswers({});
    setFeedback(null);
  };

  return (
    <div className="coddy-mirror-panel rounded-2xl p-5 flex flex-col gap-4 border border-amber-400/30">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 text-base">
            🔎
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              معمل تقييم التحف وكشف فخ غياب break
            </h3>
            <p className="text-xs text-amber-200/80">
              الجزء 1: <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">char switch</span> • الجزء 2: فخ السقوط المتتالي
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {[1, 2].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => {
                setFeedback(null);
                setPart(num);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                part === num
                  ? 'bg-pink-500 text-white border-pink-300'
                  : num < part
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                  : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10'
              }`}
            >
              جزء {num}
            </button>
          ))}
          <button
            type="button"
            onClick={resetAll}
            title="إعادة المعمل"
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
          >
            <IconReset className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Part 1: With break */}
      {part === 1 && (
        <div className="flex flex-col gap-4">
          <div className="coddy-glass-card p-3.5 rounded-xl border border-amber-400/25">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
              الجزء 1 — switch مع الحروف char (بوجود break;)
            </span>
            <p className="text-xs sm:text-sm text-white/90 mt-2">
              اختبري إدخال التقييمات الثلاثة (<span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-amber-300">'A', 'C', 'M'</span>) لمطابقة النتائج:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {PART1_CASES.map((item) => (
              <button
                key={item.grade}
                type="button"
                onClick={() => handlePart1(item)}
                className={`p-3 rounded-xl border text-center text-xs font-bold flex items-center justify-center gap-2 ${
                  activeGrade?.grade === item.grade
                    ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                    : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
                }`}
              >
                <span>{item.label}</span>
                {testedGrades[item.grade] && <IconCheck className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
            ))}
          </div>

          <div dir="ltr" style={{ unicodeBidi: 'isolate' }} className="bg-[#120B1C] border border-amber-400/25 rounded-xl p-3 font-mono text-xs text-emerald-300 min-h-[46px] flex items-center">
            {activeGrade
              ? `> Output (${activeGrade.branch}): ${activeGrade.out}`
              : '// اختاري حرفاً لعرض نتيجة switch (Grade)...'}
          </div>

          {part1Done && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setPart(2);
                }}
                className="coddy-btn-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>الجزء 2: فخ الامتحان (Program without break)</span>
                <IconArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Part 2: Program without break (Slides 34-35) */}
      {part === 2 && (
        <div className="flex flex-col gap-4">
          <div className="coddy-glass-card p-3.5 rounded-xl border border-rose-400/35">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/30">
              الجزء 2 — فخ غياب break; (Slides 34–35)
            </span>
            <p className="text-xs text-white/90 mt-1.5">
              حذفنا <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-rose-300">break;</span> من تحت <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">'A'</span> و <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">'B'</span>! توقعي الناتج لكل حرف:
            </p>
            <pre
              dir="ltr"
              style={{ unicodeBidi: 'isolate' }}
              className="mt-2 bg-[#120B1C] border border-white/10 rounded-xl p-3 font-mono text-[11px] leading-relaxed"
            >
              <span className="text-pink-300">switch (Grade) {'{'}</span>{'\n'}
              <span className={currentFall.grade === 'A' ? 'text-rose-300 font-bold' : 'text-white/70'}>
                {'  '}case 'A': System.out.println("Excellent");  // ❌ no break!
              </span>{'\n'}
              <span className={currentFall.grade === 'A' || currentFall.grade === 'B' ? 'text-amber-300 font-bold' : 'text-white/70'}>
                {'  '}case 'B': System.out.println("Very Good");  // ❌ no break!
              </span>{'\n'}
              <span className="text-emerald-300 font-bold">
                {'  '}case 'C': System.out.println("Good"); break; // ✅ stops here!
              </span>{'\n'}
              <span className="text-white/50">
                {'  '}case 'F': System.out.println("Failed"); break;
              </span>{'\n'}
              <span className="text-pink-300">{'}'}</span>
            </pre>
          </div>

          {/* Tabs for A, B, C */}
          <div className="flex gap-2">
            {FALLTHROUGH_TESTS.map((t, idx) => (
              <button
                key={t.grade}
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setFallIdx(idx);
                }}
                className={`flex-1 py-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${
                  fallIdx === idx
                    ? 'bg-pink-500/25 border-pink-400 text-white'
                    : 'bg-white/5 border-white/15 text-white/75 hover:bg-white/10'
                }`}
              >
                <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">
                  Grade = '{t.grade}'
                </span>
                {fallAnswers[t.grade] === t.correctId && <IconCheck className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-amber-300">
              ماذا سيُطبع عند إدخال <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">'{currentFall.grade}'</span>؟
            </div>
            <div className="grid grid-cols-1 gap-2">
              {currentFall.options.map((opt) => {
                const picked = fallAnswers[currentFall.grade] === opt.id;
                const isCorrect = opt.id === currentFall.correctId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleFallPick(opt.id)}
                    className={`p-3 rounded-xl border text-right text-xs font-bold ${
                      picked
                        ? isCorrect
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : 'bg-rose-500/20 border-rose-400 text-rose-200'
                        : 'bg-[#120B1C] border-white/15 text-white hover:bg-white/10'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {part2Done && (
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40">
              <span className="text-emerald-200 text-xs font-bold">
                ✨ أتقنتِ فخ غياب break بنجاح 100%!
              </span>
              <button
                type="button"
                onClick={() => onComplete && onComplete()}
                className="coddy-btn-success px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>انتقلي لبرمجة LetterGrade.java</span>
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
