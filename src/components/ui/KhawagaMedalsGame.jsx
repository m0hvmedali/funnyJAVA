import { useState } from 'react';
import CodeAwareText from '../../utils/CodeAwareText';

const MEDAL_BOXES = [
  { place: 1, label: 'صندوق المركز #1', emoji: '🥇', out: 'You won the gold medal!!!', branch: 'case 1' },
  { place: 2, label: 'صندوق المركز #2', emoji: '🥈', out: 'You earned a silver medal!', branch: 'case 2' },
  { place: 3, label: 'صندوق المركز #3', emoji: '🥉', out: 'You got a bronze medal.', branch: 'case 3' },
  { place: 5, label: 'صندوق المركز #5', emoji: '📦', out: 'You did not win a medal. Sorry.', branch: 'default' },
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
 * Interactive antique medals showcase for Level 5 Station 1 (Slides 29–30):
 * Tests place = 1, 2, 3, and 5 (default), plus a comprehension check on `break;`.
 */
export default function KhawagaMedalsGame({ onComplete }) {
  const [activeBox, setActiveBox] = useState(null);
  const [testedPlaces, setTestedPlaces] = useState({});
  const [breakAnswer, setBreakAnswer] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const handleSelectBox = (box) => {
    setActiveBox(box);
    setTestedPlaces((prev) => ({ ...prev, [box.place]: true }));
    setFeedback({
      type: 'success',
      text: `قفز المؤشر إلى ${box.branch}: طبع "${box.out}" ثم خرج فوراً عند break;.`,
    });
  };

  const allTested = MEDAL_BOXES.every((b) => testedPlaces[b.place]);

  const handleBreakQuiz = (choice) => {
    setBreakAnswer(choice);
    if (choice === 'exit') {
      setFeedback({
        type: 'success',
        text: 'ممتاز يا بشمهندسة! break; تخرج فوراً من جملة switch وتكمل باقي البرنامج.',
      });
    } else {
      setFeedback({
        type: 'error',
        text: 'انتبهي: break; لا توقف البرنامج كله؛ بل تخرج من جملة switch فقط وتكمل ما بعدها.',
      });
    }
  };

  const resetAll = () => {
    setActiveBox(null);
    setTestedPlaces({});
    setBreakAnswer(null);
    setFeedback(null);
  };

  return (
    <div className="coddy-mirror-panel rounded-2xl p-5 flex flex-col gap-4 border border-amber-400/30">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 text-base">
            🏺
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              منصة فحص ميداليات المزاد — ورشة الخواجة
            </h3>
            <p className="text-xs text-amber-200/80">
              اختبري المراكز 1 و 2 و 3 و 5 لمشاهدة قفزة <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">switch (place)</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetAll}
          title="إعادة الفحص"
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
        >
          <IconReset className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 4 Antique Boxes */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {MEDAL_BOXES.map((box) => {
          const active = activeBox?.place === box.place;
          const done = Boolean(testedPlaces[box.place]);
          return (
            <button
              key={box.place}
              type="button"
              onClick={() => handleSelectBox(box)}
              className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                active
                  ? 'bg-amber-500/25 border-amber-400 text-amber-100 shadow-lg shadow-amber-500/10'
                  : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
              }`}
            >
              <span className="text-xl">{box.emoji}</span>
              <span className="text-xs font-bold">{box.label}</span>
              <div className="flex items-center gap-1 text-[11px] text-amber-200/80 font-mono" dir="ltr" style={{ unicodeBidi: 'isolate' }}>
                <span>place = {box.place}</span>
                {done && <IconCheck className="w-3.5 h-3.5 text-emerald-400" />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Live Switch Visualizer */}
      <div dir="ltr" style={{ unicodeBidi: 'isolate' }} className="bg-[#120B1C] border border-amber-400/25 rounded-xl p-3.5 space-y-1.5 font-mono text-xs">
        <div className="text-pink-300 font-bold mb-1">switch (place) {'{'}</div>
        {MEDAL_BOXES.map((box) => {
          const isMatch = activeBox?.place === box.place;
          return (
            <div
              key={box.branch}
              className={`ml-3 px-3 py-2 rounded-lg border transition-all ${
                isMatch
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                  : 'bg-white/[0.02] border-white/10 text-white/55'
              }`}
            >
              <span className="text-amber-300">{box.branch === 'default' ? 'default:' : `${box.branch}:`}</span>{' '}
              System.out.println("{box.out}");{' '}
              {box.branch !== 'default' && <span className="text-sky-300">break;</span>}
              {isMatch && <span className="ml-2 text-emerald-300">✓ MATCH &amp; EXIT</span>}
            </div>
          );
        })}
        <div className="text-pink-300 font-bold">{'}'}</div>
      </div>

      {/* Quick Comprehension Quiz */}
      {allTested && (
        <div className="coddy-glass-card p-3.5 rounded-xl border border-amber-400/35 space-y-2.5">
          <div className="text-xs font-bold text-amber-300">
            سؤال فهم سريع: ما وظيفة كلمة <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">break;</span> داخل الـ switch؟
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleBreakQuiz('exit')}
              className={`p-2.5 rounded-xl border text-xs font-bold ${
                breakAnswer === 'exit'
                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                  : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
              }`}
            >
              الخروج من جملة switch وإكمال باقي البرنامج
            </button>
            <button
              type="button"
              onClick={() => handleBreakQuiz('halt')}
              className={`p-2.5 rounded-xl border text-xs font-bold ${
                breakAnswer === 'halt'
                  ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                  : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
              }`}
            >
              إغلاق البرنامج بالكامل وإيقاف دالة main
            </button>
          </div>

          {breakAnswer === 'exit' && (
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => onComplete && onComplete()}
                className="coddy-btn-success px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>انتقلي لبرمجة RaceMedals.java</span>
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
