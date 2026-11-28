import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';

export function GuidelinesPanel({ badge, title, guidelines }) {
  return (
    <div dir="rtl" className="min-w-0 space-y-3">
      <div className="mc-panel p-4">
        <span
          className="mc-badge inline-block px-2.5 py-0.5 text-xs font-bold"
          style={{
            backgroundColor: palette.water,
            color: palette.text,
          }}
        >
          {badge}
        </span>
        <h2
          className="mt-2 break-words text-base font-bold sm:text-lg"
          style={{ color: palette.text }}
        >
          {title}
        </h2>

        <ul className="mt-3 space-y-2.5">
          {guidelines.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-xs leading-relaxed sm:text-sm"
              style={{ color: palette.text }}
            >
              <span
                className="mc-badge mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center font-mono text-[11px] font-bold"
                style={{
                  backgroundColor: palette.grass,
                  color: palette.crust,
                }}
              >
                {idx + 1}
              </span>
              <span className="min-w-0 whitespace-pre-wrap break-words">{item}</span>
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

  const speakerColor =
    currentLine.speaker === 'hana' ? palette.yellow : palette.grass;

  return (
    <div
      dir="rtl"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center px-4"
    >
      <div className="mc-panel-wood pointer-events-auto w-full max-w-3xl p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span
            className="mc-badge inline-flex items-center px-3.5 py-1 text-xs font-bold tracking-wide"
            style={{
              backgroundColor: speakerColor,
              color: palette.crust,
            }}
          >
            {currentLine.name}
          </span>
          <span
            className="mc-slot px-2.5 py-0.5 font-mono text-xs font-bold"
            style={{ color: palette.subtext }}
          >
            {index + 1} / {dialogues.length}
          </span>
        </div>

        <div className="mc-slot p-3">
          <p className="text-base leading-relaxed" style={{ color: palette.text }}>
            {currentLine.text.replaceAll('{userName}', displayName)}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap justify-end gap-2.5">
          {!isLast ? (
            <button
              type="button"
              onClick={() => setIndex((prev) => prev + 1)}
              className="mc-btn mc-btn-water cursor-pointer px-5 py-2.5 text-sm"
            >
              التالي ◀
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenCelebration}
              className="mc-btn mc-btn-grass cursor-pointer px-5 py-2.5 text-sm"
            >
              راجعي اللي اتعلمتيه واحتفلي! 🎉
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
