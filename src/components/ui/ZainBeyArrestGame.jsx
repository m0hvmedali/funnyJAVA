import { useState } from 'react';
import CodeAwareText from '../../utils/CodeAwareText';

const ID_CARDS = [
  { id: 'c1', num: -24, label: 'بطاقة #-24', role: 'شخص خارج القصر (مستبعَد)' },
  { id: 'c2', num: 25, label: 'بطاقة #25', role: 'ضيف في القصر (ليس السارق)' },
  { id: 'c3', num: 24, label: 'بطاقة #24', role: 'الجناح الخاص — أخو زين بيه!' },
];

const IconCheck = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={className}>
    <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconArrowLeft = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={className}>
    <path d="M19 12H5m7 7l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconReset = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8M3 3v5h5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Interactive Nested-if forensic ID scanner for Level 4 Station 4 (Slides 20–21):
 * Scans -24, 25, and 24 to reveal the culprit (Zain Bey's brother).
 */
export default function ZainBeyArrestGame({ onComplete }) {
  const [selectedCard, setSelectedCard] = useState(null);
  const [scannedCards, setScannedCards] = useState({});

  const handleScan = (card) => {
    setSelectedCard(card);
    setScannedCards((prev) => ({ ...prev, [card.id]: true }));
  };

  const allScanned = ID_CARDS.every((c) => scannedCards[c.id]);
  const isCulprit24 = selectedCard?.num === 24;

  const resetAll = () => {
    setSelectedCard(null);
    setScannedCards({});
  };

  return (
    <div
      className={`coddy-mirror-panel rounded-2xl p-5 flex flex-col gap-4 border transition-colors ${
        isCulprit24 ? 'border-rose-500/70 bg-rose-950/30' : 'border-pink-400/25'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center text-rose-300 text-base">
            ⚖️
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              جهاز كشف هوية الجاني — Nested if
            </h3>
            <p className="text-xs text-pink-200/75">
              مرّري البطاقات الثلاث (<span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">-24, 25, 24</span>) لكشف السارق الحقيقي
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

      {/* 3 ID Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {ID_CARDS.map((card) => {
          const active = selectedCard?.id === card.id;
          const done = Boolean(scannedCards[card.id]);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleScan(card)}
              className={`p-3 rounded-xl border text-right transition-all flex items-center justify-between ${
                active
                  ? card.num === 24
                    ? 'bg-rose-500/25 border-rose-400 text-rose-100'
                    : 'bg-amber-400/20 border-amber-400 text-amber-100'
                  : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
              }`}
            >
              <div>
                <div className="text-xs font-bold">{card.label}</div>
                <div className="text-[11px] text-pink-200/75 mt-0.5">
                  <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">
                    number = {card.num}
                  </span>
                </div>
              </div>
              {done && <IconCheck className="w-4 h-4 text-emerald-400 shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Nested if Flowchart Trace */}
      <div dir="ltr" style={{ unicodeBidi: 'isolate' }} className="bg-[#120B1C] border border-pink-400/25 rounded-xl p-3.5 space-y-2 font-mono text-xs">
        <div
          className={`px-3 py-2 rounded-lg border ${
            selectedCard && selectedCard.num > 0
              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
              : selectedCard && selectedCard.num <= 0
              ? 'bg-rose-500/15 border-rose-400/40 text-rose-200'
              : 'bg-white/[0.02] border-white/10 text-white/60'
          }`}
        >
          1. Outer: if (number &gt; 0) →{' '}
          {selectedCard
            ? selectedCard.num > 0
              ? 'true → "The number is positive"'
              : 'false (تُهمل الـ if الداخلية تماماً!)'
            : '...'}
        </div>

        <div
          className={`ml-4 px-3 py-2 rounded-lg border ${
            selectedCard && selectedCard.num > 0
              ? selectedCard.num % 2 === 0
                ? 'bg-rose-500/25 border-rose-400 text-rose-200 font-bold'
                : 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
              : 'bg-white/[0.02] border-white/5 text-white/30'
          }`}
        >
          2. Inner: if (number % 2 == 0) →{' '}
          {selectedCard && selectedCard.num > 0
            ? selectedCard.num % 2 === 0
              ? 'true → "The number is Even" 🚨'
              : 'false → else → "The number is odd"'
            : '(لا يُختبر إلا إذا كان الرقم موجباً)'}
        </div>

        <div
          className={`px-3 py-2 rounded-lg border ${
            selectedCard && selectedCard.num <= 0
              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
              : 'bg-white/[0.02] border-white/10 text-white/50'
          }`}
        >
          3. Outer else →{' '}
          {selectedCard && selectedCard.num <= 0 ? '"The number is negative" ✓' : '(skipped)'}
        </div>
      </div>

      {/* Dramatic Reveal for 24 */}
      {isCulprit24 && (
        <div className="p-3.5 rounded-xl bg-rose-500/25 border border-rose-400 text-rose-100 text-xs leading-relaxed">
          <div className="font-extrabold text-rose-300 mb-1">
            🚨 صدمة المحقق زين بيه — تم كشف الجاني!
          </div>
          <CodeAwareText text="الرقم 24 يخص أخي! لكن القانون لا يعرف قرابة... ابرمجي أمر القبض فوراً يا بشمهندسة!" />
        </div>
      )}

      {selectedCard && !isCulprit24 && (
        <div className="p-3 rounded-xl bg-white/5 border border-white/15 text-xs text-pink-100">
          {selectedCard.role}
        </div>
      )}

      {allScanned && (
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40">
          <span className="text-emerald-200 text-xs font-bold">
            ⚖️ تم فحص البطاقات الثلاث! جاهزة لبرمجة أمر القبض العادل.
          </span>
          <button
            type="button"
            onClick={() => onComplete && onComplete()}
            className="coddy-btn-success px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
          >
            <span>انتقلي إلى JusticeCheck.java</span>
            <IconArrowLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
