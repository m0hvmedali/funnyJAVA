import { useState } from 'react';
import CodeAwareText from '../../utils/CodeAwareText';

export default function HospitalPharmacyCastGame({ onComplete }) {
  const [step, setStep] = useState(1);
  const [promoted, setPromoted] = useState(false);
  const [truncInput, setTruncInput] = useState('');
  const [truncErr, setTruncErr] = useState('');
  const [powCastDone, setPowCastDone] = useState(false);

  const dripFill = step === 1 ? (promoted ? 76 : 60) : 76;

  return (
    <div dir="rtl" className="flex h-full flex-col justify-between gap-3 overflow-y-auto p-3.5 text-[#FFF5FA]">
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <h3 className="text-sm font-extrabold sm:text-base">
          💉 صيدلية الجرعات و Type Casting
        </h3>
        <span className="rounded-full border border-[#F472B6]/40 bg-[#F472B6]/15 px-2.5 py-0.5 font-mono text-xs font-bold text-[#FBCFE8]">
          الخطوة {step} / 3
        </span>
      </div>

      {/* Animated IV Drip Visualization */}
      <div className="coddy-glass-card flex items-center justify-around gap-3 p-3">
        {[1, 2, 3, 4, 5].map((bag) => (
          <div key={bag} className="flex flex-col items-center gap-1">
            <div className="relative h-16 w-10 overflow-hidden rounded-lg border border-[#38BDF8]/50 bg-[#1E162B]">
              <div
                className="absolute inset-x-0 bottom-0 transition-all duration-500"
                style={{
                  height: `${dripFill}%`,
                  background: promoted || step > 1 ? '#34D399' : '#FBBF24',
                }}
              />
            </div>
            <span dir="ltr" className="font-mono text-[10px] font-bold text-[#DFCFE8]">
              {promoted || step > 1 ? '3.8L' : '3L'}
            </span>
          </div>
        ))}
      </div>

      {/* Step Controls */}
      <div className="coddy-glass-card flex-1 space-y-3 p-4">
        {step === 1 && (
          <>
            <div className="text-xs font-extrabold text-[#F472B6]">
              1. الترقية العشرية (Promotion):
            </div>
            <p className="text-xs text-[#DFCFE8]">
              <CodeAwareText text="القسمة العادية 19 / 5 بتدي 3 بس! اختاري الطريقة الصح عشان نرقّي البسط لـ double وتبقى 3.8:" />
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPromoted(true)}
                dir="ltr"
                className={`${promoted ? 'coddy-btn-success' : 'coddy-btn-primary'} cursor-pointer px-4 py-2 font-mono text-xs`}
              >
                (double) 19 / 5
              </button>
              <button
                type="button"
                dir="ltr"
                className="coddy-btn-ghost cursor-pointer px-4 py-2 font-mono text-xs"
              >
                19 / 5
              </button>
            </div>
            {promoted && (
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-bold text-[#34D399]">
                  ممتاز! امتلت أجهزة التقطير بـ 3.8 لتر بدقة ✅
                </span>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="coddy-btn-primary cursor-pointer px-4 py-1.5 text-xs"
                >
                  التالي →
                </button>
              </div>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <div className="text-xs font-extrabold text-[#F472B6]">
              2. حذف الكسور (Truncation):
            </div>
            <p className="text-xs text-[#DFCFE8]">
              <CodeAwareText text="تقرير المخزن عايز اللترات الصحيحة الكاملة بدون تقريب لأعلى. ما ناتج (int) 3.8؟" />
            </p>
            <div className="flex items-center gap-2">
              <input
                dir="ltr"
                type="text"
                value={truncInput}
                onChange={(e) => {
                  setTruncInput(e.target.value);
                  setTruncErr('');
                }}
                placeholder="اكتبي الناتج..."
                className="mc-input w-32 px-3 py-2 font-mono text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (truncInput.trim() === '3') {
                    setStep(3);
                  } else {
                    setTruncErr('خدي بالك! (int) بتقصّ الكسر تماماً ومش بتقربه لـ 4.');
                  }
                }}
                className="coddy-btn-primary cursor-pointer px-4 py-2 text-xs"
              >
                تحقق ✓
              </button>
            </div>
            {truncErr && <p className="text-xs font-bold text-[#FBBF24]">{truncErr}</p>}
          </>
        )}

        {step === 3 && (
          <>
            <div className="text-xs font-extrabold text-[#F472B6]">
              3. تحويل ناتج Math.pow لعدد صحيح:
            </div>
            <p className="text-xs text-[#DFCFE8]">
              <CodeAwareText text="مخزون الكبسولات Math.pow(10, 3) بيرجع 1000.0 (double). اضغطي لتحويله لعدد صحيح (int):" />
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setPowCastDone(true)}
                dir="ltr"
                className="coddy-btn-primary cursor-pointer px-4 py-2 font-mono text-xs"
              >
                (int) Math.pow(10, 3)
              </button>
              {powCastDone && (
                <span dir="ltr" className="font-mono text-sm font-extrabold text-[#34D399]">
                  1000.0 ➔ 1000 كبسولة ✅
                </span>
              )}
            </div>
            {powCastDone && (
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={onComplete}
                  className="coddy-btn-success cursor-pointer px-5 py-2 text-xs"
                >
                  يلا للتحدي الختامي →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
