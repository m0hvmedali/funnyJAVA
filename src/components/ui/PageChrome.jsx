import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';
import CodeAwareText from '../../utils/CodeAwareText';

export function GuidelinesPanel({ badge, title, guidelines }) {
  return (
    <div dir="rtl" className="min-w-0 space-y-3">
      <div className="coddy-glass-card p-4">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F472B6]/35 bg-[#F472B6]/15 px-3 py-0.5 text-xs font-bold text-[#FBCFE8]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#F472B6]" />
          <CodeAwareText text={badge} />
        </span>
        <h2
          className="mt-2.5 break-words text-base font-bold sm:text-lg"
          style={{ color: palette.text }}
        >
          <CodeAwareText text={title} />
        </h2>

        <ul className="mt-3.5 space-y-2.5">
          {guidelines.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-xs leading-relaxed sm:text-sm"
              style={{ color: palette.text }}
            >
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#34D399]/35 bg-[#34D399]/15 font-mono text-[11px] font-bold text-[#34D399]">
                {idx + 1}
              </span>
              <span className="min-w-0 whitespace-pre-wrap break-words">
                <CodeAwareText text={item} />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function OutroDialogue({ dialogues, onOpenCelebration }) {
  const userName = useGameStore((state) => state.userName);
  const setMentorState = useGameStore((state) => state.setMentorState);
  const setMonitorStatus = useGameStore((state) => state.setMonitorStatus);

  const [index, setIndex] = useState(0);
  const currentLine = dialogues[index];
  const isLast = index === dialogues.length - 1;
  const displayName = userName.trim() || 'Developer';

  useEffect(() => {
    setMentorState('happy');
    setMonitorStatus('online');
  }, [setMentorState, setMonitorStatus]);

  const isMohamed = currentLine.speaker === 'mohamed';

  return (
    <div
      dir="rtl"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center px-4"
    >
      <div className="coddy-mirror-panel pointer-events-auto w-full max-w-3xl p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span
            className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs font-bold tracking-wide ${
              isMohamed
                ? 'border-[#38BDF8]/35 bg-[#38BDF8]/15 text-[#7DD3FC]'
                : 'border-[#F472B6]/35 bg-[#F472B6]/15 text-[#FBCFE8]'
            }`}
          >
            {currentLine.name}
          </span>
          <span
            className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-xs font-bold"
            style={{ color: palette.subtext }}
          >
            {index + 1} / {dialogues.length}
          </span>
        </div>

        <div className="coddy-glass-card p-3.5">
          <p className="text-base leading-relaxed" style={{ color: palette.text }}>
            <CodeAwareText text={currentLine.text.replaceAll('{userName}', displayName)} />
          </p>
        </div>

        <div className="mt-4 flex flex-wrap justify-end gap-2.5">
          {index > 0 && (
            <button
              type="button"
              onClick={() => setIndex((prev) => Math.max(0, prev - 1))}
              className="coddy-btn-ghost cursor-pointer px-4 py-2.5 text-sm"
            >
              ← السابق
            </button>
          )}
          {!isLast ? (
            <button
              type="button"
              onClick={() => setIndex((prev) => prev + 1)}
              className="coddy-btn-primary cursor-pointer px-5 py-2.5 text-sm"
            >
              التالي →
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenCelebration}
              className="coddy-btn-success cursor-pointer px-5 py-2.5 text-sm"
            >
              مراجعة وحفظ المفاهيم
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
