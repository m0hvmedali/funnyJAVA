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

const SUSPECTS = [
  { id: 's1', name: 'المشتبه #1 — حارس البوابة', score: 15, expected: 'CLEARED', label: 'براءة' },
  { id: 's2', name: 'المشتبه #2 — فني الكاميرات', score: 50, expected: 'WATCH', label: 'مراقبة' },
  { id: 's3', name: 'المشتبه #3 — أمين المخزن', score: 75, expected: 'INTERROGATE', label: 'استجواب' },
  { id: 's4', name: 'المشتبه #4 — هوية مشفرة', score: 96, expected: 'ARREST', label: 'قبض فوري' },
];

const INITIAL_BROKEN_LADDER = [
  { id: 'watch', threshold: 40, keyword: 'if', verdict: 'WATCH', code: '(score >= 40)', verdictAr: 'مراقبة' },
  { id: 'interrogate', threshold: 70, keyword: 'else if', verdict: 'INTERROGATE', code: '(score >= 70)', verdictAr: 'استجواب' },
  { id: 'arrest', threshold: 90, keyword: 'else if', verdict: 'ARREST', code: '(score >= 90)', verdictAr: 'قبض فوري' },
];

function classifyScore(score, ladder) {
  for (let i = 0; i < ladder.length; i += 1) {
    if (score >= ladder[i].threshold) {
      return ladder[i].verdict;
    }
  }
  return 'CLEARED';
}

/**
 * Interactive 2-challenge forensic suspect classifier game for Level 4 Station 2:
 * 1. Waterfall simulator passing all 4 suspects through `if / else if / else`.
 * 2. Fix inverted condition ladder (`>= 40` before `>= 90`) by reordering highest-to-lowest.
 */
export default function EvidenceClassifierGame({ onComplete }) {
  const [challenge, setChallenge] = useState(1);

  // Challenge 1: Waterfall simulator
  const [selectedSuspect, setSelectedSuspect] = useState(SUSPECTS[0]);
  const [testedSuspects, setTestedSuspects] = useState({});

  // Challenge 2: Reorder ladder
  const [ladder, setLadder] = useState(INITIAL_BROKEN_LADDER);
  const [ladderTested, setLadderTested] = useState(false);
  const [ladderSolved, setLadderSolved] = useState(false);

  const [feedback, setFeedback] = useState(null);

  const orderedCorrectly =
    ladder[0].threshold === 90 &&
    ladder[1].threshold === 70 &&
    ladder[2].threshold === 40;

  const handleSelectSuspect = (suspect) => {
    setSelectedSuspect(suspect);
    setTestedSuspects((prev) => ({ ...prev, [suspect.id]: true }));
    setFeedback(null);
  };

  const allSuspectsTested = SUSPECTS.every((s) => testedSuspects[s.id]);

  const moveRow = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= ladder.length) return;
    const next = [...ladder];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    setLadder(
      next.map((item, idx) => ({
        ...item,
        keyword: idx === 0 ? 'if' : 'else if',
      }))
    );
    setLadderTested(false);
    setLadderSolved(false);
    setFeedback(null);
  };

  const runLadderTest = () => {
    setLadderTested(true);
    const s4Verdict = classifyScore(96, ladder);
    if (orderedCorrectly && s4Verdict === 'ARREST') {
      setLadderSolved(true);
      setFeedback({
        type: 'success',
        text: 'تم إصلاح السلم الشرطي! الترتيب من الأكبر (90) للأصغر (40) أعطى المشتبه #4 (96%) قرار ARREST بدقة!',
      });
    } else {
      setLadderSolved(false);
      setFeedback({
        type: 'error',
        text: `الترتيب الحالي مازال يظلم العدالة! المشتبه #4 (96%) أخذ قرار ${s4Verdict} لأن الشرط الأوسع جاء أولاً. رتبي الشروط من الأعلى (90) إلى الأقل (40).`,
      });
    }
  };

  const resetGame = () => {
    setChallenge(1);
    setSelectedSuspect(SUSPECTS[0]);
    setTestedSuspects({});
    setLadder(INITIAL_BROKEN_LADDER);
    setLadderTested(false);
    setLadderSolved(false);
    setFeedback(null);
  };

  // Determine which waterfall step matches the selected suspect
  const waterfallMatchIdx =
    selectedSuspect.score >= 90
      ? 0
      : selectedSuspect.score >= 70
      ? 1
      : selectedSuspect.score >= 40
      ? 2
      : 3;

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
              لوحة تصنيف الأدلة والمشتبه بهم
            </h3>
            <p className="text-xs text-pink-200/75">
              تحدي 1: محاكاة الشلال الشرطي • تحدي 2: إصلاح السلم المقلوب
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
                setChallenge(num);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                challenge === num
                  ? 'bg-pink-500 text-white border-pink-300'
                  : num < challenge
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                  : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10'
              }`}
            >
              تحدي {num}
            </button>
          ))}
          <button
            type="button"
            onClick={resetGame}
            title="إعادة اللعبة"
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
          >
            <IconReset className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Challenge 1: Waterfall Simulator */}
      {challenge === 1 && (
        <div className="flex flex-col gap-4">
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
            اضغطي على ملفات المشتبه بهم الأربعة لتمرير كل ملف داخل شلال{' '}
            <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-amber-300">
              if / else if / else
            </span>{' '}
            ومشاهدة أين يتوقف الحكم:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SUSPECTS.map((s) => {
              const active = selectedSuspect.id === s.id;
              const done = Boolean(testedSuspects[s.id]);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectSuspect(s)}
                  className={`p-3 rounded-xl border text-right transition-all flex items-center justify-between ${
                    active
                      ? 'bg-amber-400/15 border-amber-400 text-white'
                      : 'bg-white/5 border-white/15 text-white/85 hover:bg-white/10'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold">{s.name}</div>
                    <div className="text-[11px] text-pink-200/80 mt-0.5">
                      نسبة التطابق: <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-amber-300">{s.score}%</span>
                    </div>
                  </div>
                  {done && <IconCheck className="w-4 h-4 text-emerald-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Waterfall visualization */}
          <div
            dir="ltr"
            style={{ unicodeBidi: 'isolate' }}
            className="bg-[#120B1C] border border-pink-400/25 rounded-xl p-3.5 space-y-2 font-mono text-xs"
          >
            {[
              { code: 'if (score >= 90)', out: 'ARREST' },
              { code: 'else if (score >= 70)', out: 'INTERROGATE' },
              { code: 'else if (score >= 40)', out: 'WATCH' },
              { code: 'else', out: 'CLEARED' },
            ].map((step, idx) => {
              const isMatched = idx === waterfallMatchIdx;
              const isSkipped = idx > waterfallMatchIdx;
              return (
                <div
                  key={step.out}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg border transition-all ${
                    isMatched
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                      : isSkipped
                      ? 'bg-white/[0.02] border-white/5 text-white/30 line-through'
                      : 'bg-rose-500/10 border-rose-400/20 text-rose-200/70'
                  }`}
                >
                  <span>{step.code}</span>
                  <span>
                    → {step.out}{' '}
                    {isMatched ? '✓ STOP' : isSkipped ? '(skipped)' : '✗ false'}
                  </span>
                </div>
              );
            })}
          </div>

          {allSuspectsTested && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setChallenge(2);
                }}
                className="coddy-btn-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>انتقلي للتحدي 2: إصلاح السلم المقلوب</span>
                <IconArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Challenge 2: Fix inverted ladder */}
      {challenge === 2 && (
        <div className="flex flex-col gap-4">
          <div className="coddy-glass-card p-3.5 rounded-xl border border-rose-400/30">
            <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
              <CodeAwareText text="كارثة برمجية! المبرمج السابق بدأ السلم بـ >= 40 قبل >= 90، فالمشتبه #4 (96%) دخل في WATCH بدلاً من ARREST! استخدمي الأسهم لترتيب الشروط من الأعلى للأقل:" />
            </p>
          </div>

          <div className="space-y-2">
            {ladder.map((row, idx) => (
              <div
                key={row.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#120B1C] border border-pink-400/25"
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveRow(idx, -1)}
                    className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/15 disabled:opacity-30 text-white border border-white/10 text-xs font-bold"
                    title="تحريك لأعلى"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    disabled={idx === ladder.length - 1}
                    onClick={() => moveRow(idx, 1)}
                    className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/15 disabled:opacity-30 text-white border border-white/10 text-xs font-bold"
                    title="تحريك لأسفل"
                  >
                    ▼
                  </button>
                </div>

                <div
                  dir="ltr"
                  style={{ unicodeBidi: 'isolate' }}
                  className="font-mono text-xs sm:text-sm text-amber-300 flex-1 text-left"
                >
                  <span className="text-pink-300">{idx === 0 ? 'if' : 'else if'}</span>{' '}
                  {row.code} → <span className="text-emerald-300">{row.verdict}</span>
                </div>

                <span className="text-xs text-pink-200/80 font-bold">{row.verdictAr}</span>
              </div>
            ))}

            <div
              dir="ltr"
              style={{ unicodeBidi: 'isolate' }}
              className="p-2.5 rounded-xl bg-white/5 border border-white/10 font-mono text-xs text-white/60"
            >
              else → CLEARED (ثابت في النهاية)
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={runLadderTest}
              className="coddy-btn-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <span>▶</span>
              <span>اختبار السلم على المشتبه #4 (96%)</span>
            </button>

            {ladderTested && ladderSolved && (
              <button
                type="button"
                onClick={() => onComplete && onComplete()}
                className="coddy-btn-success px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>✨</span>
                <span>انتقلي لبرمجة المصنّف</span>
                <IconArrowLeft className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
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
