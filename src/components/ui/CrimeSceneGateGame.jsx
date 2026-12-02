import { useState } from 'react';
import CodeAwareText from '../../utils/CodeAwareText';

const IconScale = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M12 3v18M5 7h14M5 7l-2 7h4l-2-7zm14 0l-2 7h4l-2-7zM8 21h8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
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
 * Interactive 4-stage forensic logic game for Level 4 Station 1:
 * 1. Relational operator check (`weight != 500`)
 * 2. Equality vs assignment (`pin == 404` vs `pin = 404`)
 * 3. Intrusive semicolon bug removal (`if (alarmTime == 12);`)
 * 4. Interactive `if-else` dual-branch simulator (test both branches)
 */
export default function CrimeSceneGateGame({ onComplete }) {
  const [stage, setStage] = useState(1);

  // Stage 1 state
  const [stage1Choice, setStage1Choice] = useState(null);
  const [stage1Solved, setStage1Solved] = useState(false);

  // Stage 2 state
  const [stage2Choice, setStage2Choice] = useState(null);
  const [stage2Solved, setStage2Solved] = useState(false);

  // Stage 3 state (click the intrusive `;`)
  const [semicolonRemoved, setSemicolonRemoved] = useState(false);
  const [stage3WrongClick, setStage3WrongClick] = useState(false);

  // Stage 4 state (toggle both values to verify if and else branches)
  const [selectedWeight, setSelectedWeight] = useState(null);
  const [testedValues, setTestedValues] = useState({ under: false, exact: false });

  const [feedback, setFeedback] = useState(null);

  const handleStage1 = (choice) => {
    setStage1Choice(choice);
    if (choice === 'true') {
      setStage1Solved(true);
      setFeedback({
        type: 'success',
        text: 'صحيح! بما أن weight = 0 و 0 != 500 فإن الشرط يُقيّم إلى true — أُضيء إنذار: الماسة اختفت!',
      });
    } else {
      setStage1Solved(false);
      setFeedback({
        type: 'error',
        text: 'راجعي القيمة: الوزن الحالي 0 جرام، والوزن الأصلي للماسة 500 جرام. هل 0 لا يساوي 500؟',
      });
    }
  };

  const handleStage2 = (choice) => {
    setStage2Choice(choice);
    if (choice === '==') {
      setStage2Solved(true);
      setFeedback({
        type: 'success',
        text: 'دقة جنائية ممتازة! == للمقارنة داخل الشرط، بينما = للتعيين فقط.',
      });
    } else {
      setStage2Solved(false);
      setFeedback({
        type: 'error',
        text: 'فخ خطير! علامة = واحدة تحاول تغيير قيمة pin بدلاً من مقارنتها وترفضها جافا داخل if.',
      });
    }
  };

  const handleSemicolonClick = () => {
    setSemicolonRemoved(true);
    setStage3WrongClick(false);
    setFeedback({
      type: 'success',
      text: 'ممتاز! حذفتِ الفاصلة المنقوطة الدخيلة، والآن كتلة الإغلاق { ... } تابعة للشرط فعلياً.',
    });
  };

  const handleWrongTokenClick = () => {
    if (semicolonRemoved) return;
    setStage3WrongClick(true);
    setFeedback({
      type: 'error',
      text: 'ليست هذه المشكلة! ابحثي عن الرمز الدخيل بعد قوس الشرط مباشرة والذي يُنهي الجملة قبل أوانها.',
    });
  };

  const handleTestFlowValue = (key, weightValue) => {
    setSelectedWeight(weightValue);
    setTestedValues((prev) => ({ ...prev, [key]: true }));
    setFeedback(null);
  };

  const stage4Completed = testedValues.under && testedValues.exact;

  const goNextStage = () => {
    setFeedback(null);
    if (stage < 4) {
      setStage((s) => s + 1);
    } else if (onComplete) {
      onComplete();
    }
  };

  const resetAll = () => {
    setStage(1);
    setStage1Choice(null);
    setStage1Solved(false);
    setStage2Choice(null);
    setStage2Solved(false);
    setSemicolonRemoved(false);
    setStage3WrongClick(false);
    setSelectedWeight(null);
    setTestedValues({ under: false, exact: false });
    setFeedback(null);
  };

  return (
    <div className="coddy-mirror-panel rounded-2xl p-5 flex flex-col gap-4 border border-pink-400/25">
      {/* Header & Progress */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center text-amber-300">
            <IconScale className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              محاكاة مسرح الجريمة — بوابة الأدلة
            </h3>
            <p className="text-xs text-pink-200/75">
              اختبري 4 أدلة جنائية لضبط منطق <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-amber-300">if / else</span> بدون أخطاء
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
                  ? 'bg-pink-500 text-white border-pink-300 shadow-sm'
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
            title="إعادة المحاكاة"
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 border border-white/10"
          >
            <IconReset className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Stage 1 */}
      {stage === 1 && (
        <div className="flex flex-col gap-4">
          <div className="coddy-glass-card p-4 rounded-xl border border-amber-400/25">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                دليل #1 — مستشعر وزن الماسة
              </span>
              <span className="text-xs font-mono text-pink-200/80" dir="ltr" style={{ unicodeBidi: 'isolate' }}>
                int weight = 0;
              </span>
            </div>
            <p className="text-sm text-white/90 leading-relaxed mb-3">
              <CodeAwareText text="عند الساعة 12:00 منتصف الليل سجل الحساس weight = 0. ما نتيجة التعبير المنطقي التالي؟" />
            </p>
            <div
              dir="ltr"
              style={{ unicodeBidi: 'isolate' }}
              className="bg-[#120B1C] border border-pink-400/25 rounded-xl px-4 py-3 font-mono text-sm text-amber-300 text-center"
            >
              weight != 500
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'true', label: 'true (الماسة اختفت!)', tone: 'rose' },
              { id: 'false', label: 'false (الماسة في مكانها)', tone: 'slate' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleStage1(opt.id)}
                className={`p-3.5 rounded-xl border text-sm font-bold transition-all ${
                  stage1Choice === opt.id
                    ? opt.id === 'true'
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : 'bg-rose-500/20 border-rose-400 text-rose-200'
                    : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {stage1Solved && (
            <div className="p-3.5 rounded-xl bg-rose-500/20 border border-rose-400/50 flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-rose-200 font-bold text-sm">
                <span className="text-rose-400 animate-pulse">🚨</span>
                <span>إنذار القصر مُفعّل: الماسة اختفت!</span>
              </div>
              <button
                type="button"
                onClick={goNextStage}
                className="coddy-btn-primary px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5"
              >
                <span>الدليل التالي</span>
                <IconArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Stage 2 */}
      {stage === 2 && (
        <div className="flex flex-col gap-4">
          <div className="coddy-glass-card p-4 rounded-xl border border-amber-400/25">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                دليل #2 — فحص رمز الخزنة
              </span>
              <span className="text-xs font-mono text-pink-200/80" dir="ltr" style={{ unicodeBidi: 'isolate' }}>
                int pin = 404;
              </span>
            </div>
            <p className="text-sm text-white/90 leading-relaxed">
              <CodeAwareText text="نريد التحقق داخل if هل المتغير pin يساوي 404. أي صيغة يقبلها مترجم جافا؟" />
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleStage2('==')}
              className={`p-4 rounded-xl border text-center font-mono text-sm transition-all ${
                stage2Choice === '=='
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-[#120B1C] border-white/15 text-white hover:border-pink-400/50'
              }`}
              dir="ltr"
              style={{ unicodeBidi: 'isolate' }}
            >
              if (pin == 404)
            </button>

            <button
              type="button"
              onClick={() => handleStage2('=')}
              className={`p-4 rounded-xl border text-center font-mono text-sm transition-all ${
                stage2Choice === '='
                  ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                  : 'bg-[#120B1C] border-white/15 text-white hover:border-pink-400/50'
              }`}
              dir="ltr"
              style={{ unicodeBidi: 'isolate' }}
            >
              if (pin = 404)
            </button>
          </div>

          {stage2Solved && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={goNextStage}
                className="coddy-btn-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>الدليل التالي</span>
                <IconArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Stage 3 */}
      {stage === 3 && (
        <div className="flex flex-col gap-4">
          <div className="coddy-glass-card p-4 rounded-xl border border-rose-400/30">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/30">
                دليل #3 — صيد الفخ القاتل في الكود
              </span>
              <span className="text-xs text-amber-300 flex items-center gap-1">
                🔍 اضغطي على الخطأ لإزالته
              </span>
            </div>
            <p className="text-sm text-white/90 leading-relaxed mb-3">
              نظام الإغلاق ينفّذ <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-amber-300">Lockdown</span> دائماً حتى لو لم تكن الساعة 12! اضغطي مباشرة على الرمز الدخيل داخل السطر لحذفه:
            </p>

            <div
              dir="ltr"
              style={{ unicodeBidi: 'isolate' }}
              className="bg-[#120B1C] border border-pink-400/30 rounded-xl p-4 font-mono text-sm flex flex-wrap items-center gap-1.5 select-none"
            >
              <button
                type="button"
                onClick={handleWrongTokenClick}
                className="px-1.5 py-0.5 rounded hover:bg-white/10 text-pink-300"
              >
                if
              </button>
              <button
                type="button"
                onClick={handleWrongTokenClick}
                className="px-1.5 py-0.5 rounded hover:bg-white/10 text-sky-200"
              >
                (alarmTime == 12)
              </button>
              {!semicolonRemoved && (
                <button
                  type="button"
                  onClick={handleSemicolonClick}
                  title="اضغطي لحذف الفاصلة المنقوطة الدخيلة"
                  className="px-2 py-0.5 rounded-md bg-rose-500/30 border border-rose-400 text-rose-200 font-extrabold hover:bg-rose-500/50 animate-pulse cursor-pointer"
                >
                  ;
                </button>
              )}
              <button
                type="button"
                onClick={handleWrongTokenClick}
                className="px-1.5 py-0.5 rounded hover:bg-white/10 text-amber-300"
              >
                {'{'}
              </button>
              <span className="text-emerald-300">System.out.println("Lockdown");</span>
              <button
                type="button"
                onClick={handleWrongTokenClick}
                className="px-1.5 py-0.5 rounded hover:bg-white/10 text-amber-300"
              >
                {'}'}
              </button>
            </div>

            {stage3WrongClick && !semicolonRemoved && (
              <p className="text-xs text-rose-300 mt-2">
                ركّزي على ما يأتي مباشرة بعد <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">(alarmTime == 12)</span>!
              </p>
            )}
          </div>

          {semicolonRemoved && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={goNextStage}
                className="coddy-btn-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>الدليل الرابع والأخير</span>
                <IconArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Stage 4 */}
      {stage === 4 && (
        <div className="flex flex-col gap-4">
          <div className="coddy-glass-card p-4 rounded-xl border border-amber-400/25">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                دليل #4 — اختبار مساري if و else
              </span>
              <span className="text-xs text-pink-200/80">
                جرّبي القيمتين لتشغيل المسارين
              </span>
            </div>
            <p className="text-sm text-white/90 leading-relaxed mb-3">
              اضغطي على قيمتي الوزن لاختبار متى يدخل البرنامج فرع <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-rose-300">if</span> ومتى يتحول إلى <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-emerald-300">else</span>:
            </p>

            <div className="flex flex-wrap gap-3 mb-4">
              <button
                type="button"
                onClick={() => handleTestFlowValue('under', 0)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
                  selectedWeight === 0
                    ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                    : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
                }`}
              >
                <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">
                  weight = 0
                </span>
                {testedValues.under && <IconCheck className="w-3.5 h-3.5 text-emerald-400" />}
              </button>

              <button
                type="button"
                onClick={() => handleTestFlowValue('exact', 500)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
                  selectedWeight === 500
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                    : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
                }`}
              >
                <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">
                  weight = 500
                </span>
                {testedValues.exact && <IconCheck className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
            </div>

            {/* Flowchart Visual */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" dir="ltr" style={{ unicodeBidi: 'isolate' }}>
              <div
                className={`p-3 rounded-xl border transition-all font-mono text-xs ${
                  selectedWeight === 0
                    ? 'bg-rose-500/20 border-rose-400 text-rose-100 shadow-lg shadow-rose-500/10'
                    : 'bg-[#120B1C]/80 border-white/10 text-white/60'
                }`}
              >
                <div className="font-bold text-amber-300 mb-1">if (weight &lt; 500)</div>
                <div>System.out.println("ALARM!");</div>
                {selectedWeight === 0 && (
                  <div className="mt-2 text-[11px] text-rose-300 font-sans font-bold">
                    ✓ الشرط true — تم تنفيذ هذا الفرع
                  </div>
                )}
              </div>

              <div
                className={`p-3 rounded-xl border transition-all font-mono text-xs ${
                  selectedWeight === 500
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100 shadow-lg shadow-emerald-500/10'
                    : 'bg-[#120B1C]/80 border-white/10 text-white/60'
                }`}
              >
                <div className="font-bold text-emerald-300 mb-1">else</div>
                <div>System.out.println("SAFE");</div>
                {selectedWeight === 500 && (
                  <div className="mt-2 text-[11px] text-emerald-300 font-sans font-bold">
                    ✓ الشرط false — تم تنفيذ فرع else
                  </div>
                )}
              </div>
            </div>
          </div>

          {stage4Completed && (
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40">
              <div className="flex items-center gap-2 text-emerald-200 text-xs font-bold">
                <span>✨</span>
                <span>تم التحقق من كل أدلة البوابة بنجاح!</span>
              </div>
              <button
                type="button"
                onClick={goNextStage}
                className="coddy-btn-success px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>انتقلي لبرمجة إنذار الخزنة</span>
                <IconArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Feedback Banner */}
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
