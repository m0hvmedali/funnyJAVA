import { useState } from 'react';
import CodeAwareText from '../../utils/CodeAwareText';

export default function HospitalBootAndIdGame({ onComplete }) {
  const [step, setStep] = useState(1);
  const [firstName, setFirstName] = useState('Georgina');
  const [wing, setWing] = useState('A');
  const [ageInput, setAgeInput] = useState('29');
  const [salaryInput, setSalaryInput] = useState('5000');

  const parsedAge = Math.max(18, Math.min(64, parseInt(ageInput, 10) || 29));
  const yearsLeft = 65 - parsedAge;
  const parsedSalary = Math.max(100, parseFloat(salaryInput) || 5000);
  const netSalary = (parsedSalary - 0.1 * parsedSalary).toFixed(1);

  const wingNames = {
    A: 'جناح الطوارئ (A)',
    B: 'العناية المركزة (B)',
    C: 'العيادات الخارجية (C)',
  };

  const codeBehind = [
    {
      s: 1,
      line: 'String first_name = input.next();',
      note: 'بتقرأ كلمة واحدة بس وتقف عند أول مسافة.',
    },
    {
      s: 2,
      line: 'char wing = input.next().charAt(0);',
      note: 'بتلتقط أول حرف فقط من الكلمة.',
    },
    {
      s: 3,
      line: 'int age = input.nextInt();',
      note: 'بتقرأ رقم صحيح، وبعدها نحسب years = 65 - age;',
    },
    {
      s: 4,
      line: 'float salary = input.nextFloat();',
      note: 'بتقرأ رقم عشري float، ونضرب في 0.1f (لازم حرف f)!',
    },
  ];

  return (
    <div dir="rtl" className="flex h-full flex-col gap-3 overflow-y-auto p-3.5 text-[#FFF5FA]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#34D399]" />
          <h3 className="text-sm font-extrabold sm:text-base">
            🏥 اختبار بطاقة الطاقم الطبي (Smart Staff ID)
          </h3>
        </div>
        <span className="rounded-full border border-[#F472B6]/40 bg-[#F472B6]/15 px-2.5 py-0.5 font-mono text-xs font-bold text-[#FBCFE8]">
          الخطوة {step} / 4
        </span>
      </div>

      <div className="grid flex-1 gap-3 md:grid-cols-2">
        {/* Right: Smart Doctor ID Card */}
        <div className="coddy-glass-card flex flex-col justify-between p-3.5">
          <div>
            <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-2">
              <span className="text-xs font-extrabold text-[#F472B6]">
                بطاقة الطاقم: {step >= 1 ? firstName || 'Georgina' : '...'}
              </span>
              <span className="font-mono text-[10px] text-[#34D399]">ECG ONLINE</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-lg bg-[#1E162B]/80 px-3 py-2">
                <span className="text-[#DFCFE8]">الاسم الأول:</span>
                <span dir="ltr" className="font-mono font-bold text-[#FFF5FA]">
                  {step >= 1 ? firstName || 'Dodo' : '---'}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-[#1E162B]/80 px-3 py-2">
                <span className="text-[#DFCFE8]">جناح المناوبة:</span>
                <span className="font-bold text-[#7DD3FC]">
                  {step >= 2 ? wingNames[wing] || wing : '---'}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-[#1E162B]/80 px-3 py-2">
                <span className="text-[#DFCFE8]">العمر / متبقي للتقاعد:</span>
                <span dir="ltr" className="font-mono font-bold text-[#34D399]">
                  {step >= 3 ? `${parsedAge} yrs → ${yearsLeft} left` : '---'}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-[#1E162B]/80 px-3 py-2">
                <span className="text-[#DFCFE8]">صافي الراتب (-10%):</span>
                <span dir="ltr" className="font-mono font-bold text-[#FBBF24]">
                  {step >= 4 ? `${netSalary} EGP` : '---'}
                </span>
              </div>
            </div>
          </div>

          {/* Step 3 Memory Boxes */}
          {step >= 3 && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-[#38BDF8]/35 bg-[#38BDF8]/10 p-2 text-center">
                <div dir="ltr" className="font-mono text-[10px] text-[#7DD3FC]">int age</div>
                <div dir="ltr" className="font-mono text-sm font-extrabold text-[#FFF5FA]">{parsedAge}</div>
              </div>
              <div className="rounded-lg border border-[#34D399]/35 bg-[#34D399]/10 p-2 text-center">
                <div dir="ltr" className="font-mono text-[10px] text-[#34D399]">int years</div>
                <div dir="ltr" className="font-mono text-sm font-extrabold text-[#FFF5FA]">{yearsLeft}</div>
              </div>
            </div>
          )}
        </div>

        {/* Left: Input Controls + Code Behind */}
        <div className="flex flex-col justify-between gap-3">
          <div className="coddy-glass-card space-y-2.5 p-3.5">
            {step === 1 && (
              <>
                <label className="block text-xs font-bold text-[#FBCFE8]">
                  1. اكتبي اسمك الأول (كلمة واحدة):
                </label>
                <input
                  dir="ltr"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value.split(' ')[0])}
                  className="mc-input w-full px-3 py-2 font-mono text-xs"
                  placeholder="Dodo"
                />
              </>
            )}

            {step === 2 && (
              <>
                <label className="block text-xs font-bold text-[#FBCFE8]">
                  2. اختاري رمز جناح المناوبة (حرف واحد):
                </label>
                <div className="flex gap-2">
                  {['A', 'B', 'C'].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setWing(w)}
                      className={`flex-1 cursor-pointer py-2 font-mono text-xs font-bold ${
                        wing === w ? 'coddy-btn-primary' : 'coddy-btn-ghost'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <label className="block text-xs font-bold text-[#FBCFE8]">
                  3. ادخلي العمر (رقم صحيح):
                </label>
                <input
                  dir="ltr"
                  type="number"
                  min={18}
                  max={64}
                  value={ageInput}
                  onChange={(e) => setAgeInput(e.target.value)}
                  className="mc-input w-full px-3 py-2 font-mono text-xs"
                />
              </>
            )}

            {step === 4 && (
              <>
                <label className="block text-xs font-bold text-[#FBCFE8]">
                  4. ادخلي الراتب الأساسي (يُخصم 10% للنقابة):
                </label>
                <input
                  dir="ltr"
                  type="number"
                  min={100}
                  value={salaryInput}
                  onChange={(e) => setSalaryInput(e.target.value)}
                  className="mc-input w-full px-3 py-2 font-mono text-xs"
                />
                <p className="text-[11px] text-[#FBBF24]">
                  <CodeAwareText text="ملاحظة: في الجافا نكتب 0.1f بحرف f لأن الأرقام العشرية الافتراضية تعتبر double." />
                </p>
              </>
            )}

            <div className="flex justify-between gap-2 pt-1">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s - 1)}
                  className="coddy-btn-ghost cursor-pointer px-3 py-1.5 text-xs"
                >
                  ← السابق
                </button>
              ) : (
                <span />
              )}

              {step < 4 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s + 1)}
                  className="coddy-btn-primary cursor-pointer px-4 py-1.5 text-xs"
                >
                  التالي →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onComplete}
                  className="coddy-btn-success cursor-pointer px-4 py-1.5 text-xs"
                >
                  تم، يلا نكتب الكود ✓
                </button>
              )}
            </div>
          </div>

          {/* Code Behind */}
          <div className="coddy-glass-card space-y-1.5 p-3">
            <div className="text-[11px] font-bold text-[#F472B6]">كواليس الكود (Code Behind):</div>
            {codeBehind.map((item) => {
              const active = item.s === step;
              return (
                <div
                  key={item.s}
                  className={`rounded-lg border px-2.5 py-1.5 transition ${
                    active
                      ? 'border-[#F472B6]/60 bg-[#F472B6]/15'
                      : 'border-white/10 bg-[#1E162B]/60 opacity-60'
                  }`}
                >
                  <code dir="ltr" className="block text-left font-mono text-[11px] font-bold text-[#FFF5FA]">
                    {item.line}
                  </code>
                  {active && <p className="mt-0.5 text-[10px] text-[#DFCFE8]">{item.note}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
