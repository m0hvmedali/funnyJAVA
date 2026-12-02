import { useState } from 'react';
import CodeAwareText from '../../utils/CodeAwareText';

const MENU_CASES = [
  { choice: 1, title: '1. Add the two numbers', out: 'The addition of the two numbers is 50', branch: 'case 1' },
  { choice: 2, title: '2. Subtract the two numbers', out: 'The subtraction of the two numbers is 10', branch: 'case 2' },
  { choice: 3, title: '3. Multiply the two numbers', out: 'The Multiplication of the two numbers is 600', branch: 'case 3' },
  { choice: 5, title: '5. Invalid choice', out: 'Wrong choice', branch: 'default' },
];

const IconCheck = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={className}>
    <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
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
 * Interactive Antique Cash Register Simulator for Level 5 Station 4 (Slides 39–41):
 * Tests choices 1, 2, 3, and 5 with numbers 30 and 20.
 */
export default function KhawagaMenuCalcGame({ onComplete }) {
  const [selectedCase, setSelectedCase] = useState(null);
  const [testedChoices, setTestedChoices] = useState({});

  const handleSelect = (item) => {
    setSelectedCase(item);
    setTestedChoices((prev) => ({ ...prev, [item.choice]: true }));
  };

  const allTested = MENU_CASES.every((c) => testedChoices[c.choice]);

  const resetAll = () => {
    setSelectedCase(null);
    setTestedChoices({});
  };

  return (
    <div className="coddy-mirror-panel rounded-2xl p-5 flex flex-col gap-4 border border-amber-400/30">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 text-base">
            🧮
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              ماكينة كاشير المزاد — Menu Calculator
            </h3>
            <p className="text-xs text-amber-200/80">
              اختبري اختيارات القائمة (<span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">1, 2, 3, 5</span>) مع الرقمين <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">30</span> و <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">20</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetAll}
          title="إعادة الكاشير"
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
        >
          <IconReset className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Menu Display */}
      <div className="coddy-glass-card p-3.5 rounded-xl border border-amber-400/25 space-y-2">
        <div className="flex items-center justify-between text-xs text-amber-200 font-mono" dir="ltr" style={{ unicodeBidi: 'isolate' }}>
          <span>number1 = 30</span>
          <span>number2 = 20</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {MENU_CASES.map((item) => (
            <button
              key={item.choice}
              type="button"
              onClick={() => handleSelect(item)}
              dir="ltr"
              style={{ unicodeBidi: 'isolate' }}
              className={`p-3 rounded-xl border font-mono text-xs font-bold flex items-center justify-between transition-all ${
                selectedCase?.choice === item.choice
                  ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                  : 'bg-[#120B1C] border-white/15 text-white hover:bg-white/10'
              }`}
            >
              <span>{item.title}</span>
              {testedChoices[item.choice] && <IconCheck className="w-4 h-4 text-emerald-400 shrink-0" />}
            </button>
          ))}
        </div>
      </div>

      {/* Cash Register Screen Output */}
      <div
        dir="ltr"
        style={{ unicodeBidi: 'isolate' }}
        className="bg-[#0B0712] border border-amber-400/30 rounded-xl p-3.5 font-mono text-xs text-emerald-300 min-h-[54px] flex items-center justify-between"
      >
        <span>
          {selectedCase
            ? `> [${selectedCase.branch}] ${selectedCase.out}`
            : '// شاشة الكاشير: اختاري عملية من القائمة أعلاه...'}
        </span>
      </div>

      <div className="text-[11px] text-amber-200/90 leading-relaxed">
        <CodeAwareText text="تذكير: نكتب (number1 + number2) بين قوسين عند دمجها مع النص حتى تُجمع حسابياً (50) ولا تُلصق كنص (3020)!" />
      </div>

      {allTested && (
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40">
          <span className="text-emerald-200 text-xs font-bold">
            ✨ تم اختبار كل اختيارات كاشير المزاد بنجاح!
          </span>
          <button
            type="button"
            onClick={() => onComplete && onComplete()}
            className="coddy-btn-success px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
          >
            <span>انتقلي لبرمجة MenuCalculator.java</span>
            <IconArrowLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
