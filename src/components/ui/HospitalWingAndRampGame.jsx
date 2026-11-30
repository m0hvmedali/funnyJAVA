import { useState } from 'react';
import CodeAwareText from '../../utils/CodeAwareText';

export default function HospitalWingAndRampGame({ onComplete }) {
  const [task, setTask] = useState(1);

  // Task 1: Emergency Beds (nextInt)
  const [beds1, setBeds1] = useState('30');
  const [beds2, setBeds2] = useState('20');
  const totalBeds = (parseInt(beds1, 10) || 0) + (parseInt(beds2, 10) || 0);

  // Task 2: Operating Room Area (nextDouble)
  const [roomLen, setRoomLen] = useState('23.5');
  const [roomWid, setRoomWid] = useState('20');
  const areaVal = (parseFloat(roomLen) || 0) * (parseFloat(roomWid) || 0);
  const formattedArea = Number.isInteger(areaVal) ? `${areaVal}.0` : areaVal.toFixed(1);

  // Task 3: Helicopter Ramp Hypotenuse
  const [side1, setSide1] = useState('3');
  const [side2, setSide2] = useState('4');
  const s1 = Math.max(1, parseFloat(side1) || 3);
  const s2 = Math.max(1, parseFloat(side2) || 4);
  const hyp = Math.sqrt(Math.pow(s1, 2) + Math.pow(s2, 2));
  const formattedHyp = Number.isInteger(hyp) ? `${hyp}.0` : hyp.toFixed(2);

  return (
    <div dir="rtl" className="flex h-full flex-col gap-3 overflow-y-auto p-3.5 text-[#FFF5FA]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
        <h3 className="text-sm font-extrabold sm:text-base">
          🚑 تجهيز الأقسام ومنحدر الإسعاف الطائر
        </h3>
        <span className="rounded-full border border-[#F472B6]/40 bg-[#F472B6]/15 px-2.5 py-0.5 font-mono text-xs font-bold text-[#FBCFE8]">
          المهمة {task} / 3
        </span>
      </div>

      {/* Task 1: Emergency Beds */}
      {task === 1 && (
        <div className="grid flex-1 gap-3 md:grid-cols-2">
          <div className="coddy-glass-card space-y-3 p-3.5">
            <div className="text-xs font-extrabold text-[#34D399]">
              1. حصر أسرّة الطوارئ (nextInt)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] text-[#DFCFE8]">الجناح الأول:</label>
                <input
                  dir="ltr"
                  type="number"
                  value={beds1}
                  onChange={(e) => setBeds1(e.target.value)}
                  className="mc-input w-full px-2.5 py-1.5 font-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-[#DFCFE8]">الجناح الثاني:</label>
                <input
                  dir="ltr"
                  type="number"
                  value={beds2}
                  onChange={(e) => setBeds2(e.target.value)}
                  className="mc-input w-full px-2.5 py-1.5 font-mono text-xs"
                />
              </div>
            </div>
            <div className="rounded-xl border border-[#34D399]/40 bg-[#34D399]/10 p-3 text-center">
              <div className="text-[11px] text-[#DFCFE8]">إجمالي الأسرّة المتاحة:</div>
              <div className="mt-0.5 font-mono text-xl font-extrabold text-[#34D399]">
                {totalBeds} سريراً
              </div>
            </div>
          </div>

          <div className="coddy-glass-card flex flex-col justify-between p-3.5">
            <div>
              <div className="mb-1.5 text-[11px] font-bold text-[#F472B6]">كواليس الكود:</div>
              <pre dir="ltr" className="rounded-lg bg-[#1E162B] p-2.5 text-left font-mono text-[11px] text-[#FFF5FA]">
                {`int number1 = input.nextInt();\nint number2 = input.nextInt();\nint sum = number1 + number2;`}
              </pre>
            </div>
            <button
              type="button"
              onClick={() => setTask(2)}
              className="coddy-btn-primary mt-3 w-full cursor-pointer py-2 text-xs"
            >
              التالي: غرفة العمليات →
            </button>
          </div>
        </div>
      )}

      {/* Task 2: Operating Room Area */}
      {task === 2 && (
        <div className="grid flex-1 gap-3 md:grid-cols-2">
          <div className="coddy-glass-card space-y-3 p-3.5">
            <div className="text-xs font-extrabold text-[#7DD3FC]">
              2. تعقيم غرفة العمليات المستطيلة (nextDouble)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] text-[#DFCFE8]">الطول (متر):</label>
                <input
                  dir="ltr"
                  type="number"
                  step="0.5"
                  value={roomLen}
                  onChange={(e) => setRoomLen(e.target.value)}
                  className="mc-input w-full px-2.5 py-1.5 font-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-[#DFCFE8]">العرض (متر):</label>
                <input
                  dir="ltr"
                  type="number"
                  step="0.5"
                  value={roomWid}
                  onChange={(e) => setRoomWid(e.target.value)}
                  className="mc-input w-full px-2.5 py-1.5 font-mono text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-center rounded-xl border border-[#38BDF8]/40 bg-[#38BDF8]/10 p-4">
              <div className="rounded-lg border-2 border-[#38BDF8] bg-[#1E162B]/80 px-5 py-3 text-center shadow-[0_0_16px_rgba(56,189,248,0.25)]">
                <div className="text-[11px] text-[#7DD3FC]">مساحة التعقيم:</div>
                <div dir="ltr" className="font-mono text-lg font-extrabold text-[#FFF5FA]">
                  {formattedArea} m²
                </div>
              </div>
            </div>
          </div>

          <div className="coddy-glass-card flex flex-col justify-between p-3.5">
            <div>
              <div className="mb-1.5 text-[11px] font-bold text-[#F472B6]">كواليس الكود:</div>
              <pre dir="ltr" className="rounded-lg bg-[#1E162B] p-2.5 text-left font-mono text-[11px] text-[#FFF5FA]">
                {`double length = input.nextDouble();\ndouble width = input.nextDouble();\ndouble area = length * width;`}
              </pre>
              <p className="mt-2 text-[11px] text-[#DFCFE8]">
                <CodeAwareText text="لاحظي ظهور .0 في الناتج لأن المتغيرات من نوع double." />
              </p>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setTask(1)}
                className="coddy-btn-ghost cursor-pointer px-3 py-2 text-xs"
              >
                ← السابق
              </button>
              <button
                type="button"
                onClick={() => setTask(3)}
                className="coddy-btn-primary flex-1 cursor-pointer py-2 text-xs"
              >
                التالي: منحدر الإسعاف →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Task 3: Helicopter Ramp Hypotenuse + Math Parameters/Return Card */}
      {task === 3 && (
        <div className="grid flex-1 gap-3 md:grid-cols-2">
          <div className="coddy-glass-card space-y-2.5 p-3.5">
            <div className="text-xs font-extrabold text-[#F472B6]">
              3. منحدر الإسعاف الطائر (وتر المثلث القائم)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] text-[#DFCFE8]">الضلع 1 (side1):</label>
                <input
                  dir="ltr"
                  type="number"
                  min="1"
                  value={side1}
                  onChange={(e) => setSide1(e.target.value)}
                  className="mc-input w-full px-2.5 py-1.5 font-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-[#DFCFE8]">الضلع 2 (side2):</label>
                <input
                  dir="ltr"
                  type="number"
                  min="1"
                  value={side2}
                  onChange={(e) => setSide2(e.target.value)}
                  className="mc-input w-full px-2.5 py-1.5 font-mono text-xs"
                />
              </div>
            </div>

            {/* Interactive SVG Right Triangle */}
            <div className="flex flex-col items-center rounded-xl border border-[#F472B6]/35 bg-[#1E162B]/80 p-2.5">
              <svg viewBox="0 0 220 120" className="h-24 w-48">
                <polygon
                  points="30,100 180,100 30,20"
                  fill="rgba(244,114,182,0.14)"
                  stroke="#F472B6"
                  strokeWidth="2.5"
                />
                <line x1="30" y1="20" x2="180" y2="100" stroke="#34D399" strokeWidth="3.5" />
                <text x="16" y="65" fill="#FBCFE8" fontSize="11" fontFamily="monospace">{s1}</text>
                <text x="100" y="114" fill="#FBCFE8" fontSize="11" fontFamily="monospace">{s2}</text>
                <text x="108" y="52" fill="#34D399" fontSize="12" fontWeight="bold" fontFamily="monospace">
                  {formattedHyp}m
                </text>
              </svg>
            </div>
          </div>

          <div className="coddy-glass-card flex flex-col justify-between p-3.5">
            <div className="space-y-2">
              <div className="text-xs font-extrabold text-[#FBBF24]">
                💡 كيف تعمل دوال Math؟ (Parameters ➔ Return Value)
              </div>
              <p className="text-[11px] leading-relaxed text-[#DFCFE8]">
                <CodeAwareText text="دالة main بتبعت قيم (Parameters) لدالة Math.sqrt(...)، فترجع لها رقم (Return Value). دوال Math مش بتطبع لوحدها؛ لازم نحفظ الناتج في متغير أو نحطه جوه System.out.println(...)." />
              </p>
              <pre dir="ltr" className="rounded-lg bg-[#1E162B] p-2 text-left font-mono text-[10px] text-[#34D399]">
                {`double hyp = Math.sqrt(Math.pow(side1, 2) + Math.pow(side2, 2));`}
              </pre>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setTask(2)}
                className="coddy-btn-ghost cursor-pointer px-3 py-2 text-xs"
              >
                ← السابق
              </button>
              <button
                type="button"
                onClick={onComplete}
                className="coddy-btn-success flex-1 cursor-pointer py-2 text-xs"
              >
                تمام، يلا نكتب الكود ✓
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
