import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';

function shuffleBlockIds(blocks, correctOrder) {
  const ids = blocks.map((b) => b.id);
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const copy = [...ids];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    const isAlreadyOrdered = copy.every((id, idx) => id === correctOrder[idx]);
    if (!isAlreadyOrdered) return copy;
  }
  return [...ids].reverse();
}

export default function CodeAssembly({ data, onComplete }) {
  const userName = useGameStore((state) => state.userName);
  const setMentorState = useGameStore((state) => state.setMentorState);

  const [availableIds, setAvailableIds] = useState(() =>
    shuffleBlockIds(data.blocks, data.correctOrder)
  );
  const [placedIds, setPlacedIds] = useState([]);
  const [status, setStatus] = useState('idle'); // 'idle' | 'success' | 'error'

  const displayName = userName.trim() || 'Developer';
  const blockMap = Object.fromEntries(data.blocks.map((b) => [b.id, b]));
  const allPlaced = placedIds.length === data.correctOrder.length;

  const handlePlaceBlock = (id) => {
    if (status === 'success') return;
    setStatus('idle');
    setAvailableIds((prev) => prev.filter((item) => item !== id));
    setPlacedIds((prev) => [...prev, id]);
  };

  const handleRemoveBlock = (id) => {
    if (status === 'success') return;
    setStatus('idle');
    setPlacedIds((prev) => prev.filter((item) => item !== id));
    setAvailableIds((prev) => [...prev, id]);
  };

  const handleClear = () => {
    if (status === 'success') return;
    setStatus('idle');
    setMentorState('idle');
    setAvailableIds((prev) => [...prev, ...placedIds]);
    setPlacedIds([]);
  };

  const handleReshuffle = () => {
    if (status === 'success') return;
    setStatus('idle');
    setMentorState('idle');
    setPlacedIds([]);
    setAvailableIds(shuffleBlockIds(data.blocks, data.correctOrder));
  };

  const handleVerify = () => {
    const isCorrect =
      placedIds.length === data.correctOrder.length &&
      placedIds.every((id, idx) => id === data.correctOrder[idx]);

    if (isCorrect) {
      setStatus('success');
      setMentorState('happy');
    } else {
      setStatus('error');
      setMentorState('hint');
    }
  };

  return (
    <div dir="rtl" className="flex h-full w-full flex-col justify-between p-4 sm:p-5">
      <div
        className="w-full rounded-2xl border p-4 shadow-xl sm:p-5"
        style={{
          backgroundColor: `${palette.base}e6`,
          borderColor: `${palette.surface2}80`,
          color: palette.text,
        }}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold sm:text-lg" style={{ color: palette.text }}>
              {data.title}
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm" style={{ color: palette.subtext }}>
              {data.instruction.replaceAll('{userName}', displayName)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClear}
              disabled={placedIds.length === 0 || status === 'success'}
              className="cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                backgroundColor: palette.mantle,
                borderColor: palette.surface1,
                color: palette.subtext,
              }}
            >
              مسح الترتيب
            </button>
            <button
              type="button"
              onClick={handleReshuffle}
              disabled={status === 'success'}
              className="cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                backgroundColor: palette.mantle,
                borderColor: palette.surface1,
                color: palette.subtext,
              }}
            >
              إعادة خلط
            </button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {/* Available Shuffled Blocks */}
          <div
            className="rounded-xl border p-3.5"
            style={{
              backgroundColor: `${palette.mantle}cc`,
              borderColor: palette.surface1,
            }}
          >
            <p className="mb-2 text-xs font-semibold" style={{ color: palette.subtext }}>
              البلوكات المتاحة (اضغطي للإضافة):
            </p>
            <div dir="ltr" className="space-y-2">
              {availableIds.length === 0 ? (
                <p
                  dir="rtl"
                  className="py-6 text-center text-xs"
                  style={{ color: palette.subtext }}
                >
                  تم نقل كل البلوكات إلى منطقة التجميع
                </p>
              ) : (
                availableIds.map((id) => {
                  const block = blockMap[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handlePlaceBlock(id)}
                      className="w-full cursor-pointer whitespace-pre rounded-lg border px-3 py-2 text-left font-mono text-xs transition hover:opacity-90"
                      style={{
                        backgroundColor: palette.surface0,
                        borderColor: palette.surface2,
                        color: palette.text,
                      }}
                    >
                      {block.code}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Assembly Code Slot */}
          <div
            className="rounded-xl border p-3.5"
            style={{
              backgroundColor: `${palette.crust}e6`,
              borderColor:
                status === 'success'
                  ? palette.green
                  : status === 'error'
                    ? palette.yellow
                    : palette.surface1,
            }}
          >
            <p className="mb-2 text-xs font-semibold" style={{ color: palette.subtext }}>
              منطقة التجميع — Main.java (اضغطي لإرجاع البلوك):
            </p>
            <div dir="ltr" className="min-h-[130px] space-y-1.5">
              {placedIds.length === 0 ? (
                <p
                  dir="rtl"
                  className="py-10 text-center text-xs"
                  style={{ color: palette.subtext }}
                >
                  اختاري البلوكات بالترتيب الصحيح لتظهر هنا...
                </p>
              ) : (
                placedIds.map((id) => {
                  const block = blockMap[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleRemoveBlock(id)}
                      style={{
                        paddingLeft: `${12 + block.indentLevel * 18}px`,
                        backgroundColor: `${palette.base}cc`,
                        borderColor:
                          status === 'success' ? `${palette.green}80` : palette.surface1,
                        color: status === 'success' ? palette.green : palette.sky,
                      }}
                      className="w-full cursor-pointer whitespace-pre rounded-lg border py-1.5 pr-3 text-left font-mono text-xs transition hover:opacity-90"
                    >
                      {block.code}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Feedback Banner */}
        {status !== 'idle' && (
          <div
            className="mt-3 rounded-xl border px-4 py-2.5 text-xs leading-relaxed sm:text-sm"
            style={{
              backgroundColor:
                status === 'success' ? `${palette.green}1f` : `${palette.yellow}1f`,
              borderColor: status === 'success' ? palette.green : palette.yellow,
              color: status === 'success' ? palette.green : palette.yellow,
            }}
          >
            {status === 'success'
              ? data.successMessage.replaceAll('{userName}', displayName)
              : data.wrongHint.replaceAll('{userName}', displayName)}
          </div>
        )}

        {/* Action Button */}
        <div className="mt-4 flex justify-end">
          {status === 'success' ? (
            <button
              type="button"
              onClick={onComplete}
              className="cursor-pointer rounded-xl px-5 py-2 text-xs font-bold shadow-lg transition hover:opacity-90 sm:text-sm"
              style={{
                background: `linear-gradient(135deg, ${palette.green}, ${palette.sky})`,
                color: palette.crust,
              }}
            >
              الانتقال للمحطة 2
            </button>
          ) : (
            <button
              type="button"
              disabled={!allPlaced}
              onClick={handleVerify}
              className="cursor-pointer rounded-xl px-5 py-2 text-xs font-bold shadow-lg transition disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
              style={{
                backgroundColor: allPlaced ? palette.blue : palette.surface1,
                color: allPlaced ? palette.crust : palette.subtext,
              }}
            >
              اختبري الترتيب
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
