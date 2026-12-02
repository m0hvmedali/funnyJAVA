import { useState } from 'react';
import CodeAwareText from '../../utils/CodeAwareText';

const BULB_TESTS = [
  { watts: 75, label: '75 وات', out: 'Expected lifetime is 750 hours', glow: 'bg-amber-300 shadow-amber-300/60' },
  { watts: 40, label: '40 وات', out: 'Expected lifetime is 1000 hours', glow: 'bg-amber-400 shadow-amber-400/50' },
  { watts: 25, label: '25 وات', out: 'Expected lifetime is 2500 hours', glow: 'bg-yellow-200 shadow-yellow-200/70' },
  { watts: 15, label: '15 وات', out: 'Wrong Input', glow: 'bg-rose-500/40 shadow-rose-500/30' },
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
 * Interactive Grouped-Cases showcase for Level 5 Station 3 (Slides 36–38):
 * Tests 75, 40, 25, and 15 watts + quick ordering challenge for `case 40: case 60: ... break;`.
 */
export default function VintageBulbGame({ onComplete }) {
  const [selectedBulb, setSelectedBulb] = useState(null);
  const [testedBulbs, setTestedBulbs] = useState({});
  const [orderChoice, setOrderChoice] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const handleTestBulb = (bulb) => {
    setSelectedBulb(bulb);
    setTestedBulbs((prev) => ({ ...prev, [bulb.watts]: true }));
    setFeedback({
      type: bulb.watts === 15 ? 'error' : 'success',
      text:
        bulb.watts === 15
          ? '15 وات غير موجود في الجدول ➔ دخل default وطبع "Wrong Input".'
          : `لمبة ${bulb.watts} وات ➔ "${bulb.out}"`,
    });
  };

  const allBulbsTested = BULB_TESTS.every((b) => testedBulbs[b.watts]);

  const handleOrderPick = (choice) => {
    setOrderChoice(choice);
    if (choice === 'grouped') {
      setFeedback({
        type: 'success',
        text: 'ممتاز! نكتب case 40: ثم case 60: مباشرة فوق بعضهما بدون break بينهما، ونضع break; مرة واحدة بعد الأمر المشترك!',
      });
    } else {
      setFeedback({
        type: 'error',
        text: 'لو وضعنا break; بعد case 40: مباشرة، فلن ينفذ أي طباعة عند إدخال 40!',
      });
    }
  };

  const resetAll = () => {
    setSelectedBulb(null);
    setTestedBulbs({});
    setOrderChoice(null);
    setFeedback(null);
  };

  return (
    <div className="coddy-mirror-panel rounded-2xl p-5 flex flex-col gap-4 border border-amber-400/30">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 text-base">
            💡
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              لوحة لمبات فاترينة الخواجة — Grouped Cases
            </h3>
            <p className="text-xs text-amber-200/80">
              اختبري اللمبات الأربع (<span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">75, 40, 25, 15</span>) لمطابقة سلايد 38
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

      {/* Showcase Bulb & 4 Buttons */}
      <div className="coddy-glass-card p-4 rounded-xl border border-amber-400/25 flex flex-col sm:flex-row items-center gap-4">
        <div className="flex flex-col items-center gap-2 shrink-0">
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl border border-white/20 transition-all shadow-lg ${
              selectedBulb ? selectedBulb.glow : 'bg-white/5'
            }`}
          >
            💡
          </div>
          <span className="text-[11px] font-mono text-amber-200" dir="ltr" style={{ unicodeBidi: 'isolate' }}>
            {selectedBulb ? `${selectedBulb.watts}W` : '---'}
          </span>
        </div>

        <div className="flex-1 w-full space-y-2.5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {BULB_TESTS.map((b) => (
              <button
                key={b.watts}
                type="button"
                onClick={() => handleTestBulb(b)}
                className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                  selectedBulb?.watts === b.watts
                    ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                    : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
                }`}
              >
                <span>{b.label}</span>
                {testedBulbs[b.watts] && <IconCheck className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
            ))}
          </div>

          <div dir="ltr" style={{ unicodeBidi: 'isolate' }} className="bg-[#120B1C] border border-white/15 rounded-xl px-3 py-2 font-mono text-xs text-emerald-300">
            {selectedBulb ? `> ${selectedBulb.out}` : '// اختاري قدرة اللمبة بالوات...'}
          </div>
        </div>
      </div>

      {/* Quick Grouping Order Challenge */}
      {allBulbsTested && (
        <div className="coddy-glass-card p-3.5 rounded-xl border border-amber-400/35 space-y-2.5">
          <div className="text-xs font-bold text-amber-300">
            تحدي الدمج السريع: أي صيغة تجمع <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">40</span> و <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">60</span> بناتج واحد؟
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" dir="ltr" style={{ unicodeBidi: 'isolate' }}>
            <button
              type="button"
              onClick={() => handleOrderPick('grouped')}
              className={`p-3 rounded-xl border text-left font-mono text-[11px] whitespace-pre ${
                orderChoice === 'grouped'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-[#120B1C] border-white/15 text-white hover:border-pink-400/50'
              }`}
            >{`case 40:\ncase 60:\n  System.out.println("... 1000 hours");\n  break;`}</button>

            <button
              type="button"
              onClick={() => handleOrderPick('broken')}
              className={`p-3 rounded-xl border text-left font-mono text-[11px] whitespace-pre ${
                orderChoice === 'broken'
                  ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                  : 'bg-[#120B1C] border-white/15 text-white hover:border-pink-400/50'
              }`}
            >{`case 40: break;\ncase 60:\n  System.out.println("... 1000 hours");\n  break;`}</button>
          </div>

          {orderChoice === 'grouped' && (
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => onComplete && onComplete()}
                className="coddy-btn-success px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>انتقلي لبرمجة BulbLifetime.java</span>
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
