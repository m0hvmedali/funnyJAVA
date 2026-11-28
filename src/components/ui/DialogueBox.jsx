import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { scene1Data } from '../../data/level1_scene1';
import { palette } from '../../theme/palette';

function TypewriterText({ text, onCompleteChange }) {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisibleCount((prev) => {
        if (prev >= text.length) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 22);

    return () => clearInterval(interval);
  }, [text]);

  useEffect(() => {
    onCompleteChange(visibleCount >= text.length);
  }, [visibleCount, text.length, onCompleteChange]);

  const handleRevealAll = () => {
    if (visibleCount < text.length) {
      setVisibleCount(text.length);
    }
  };

  return (
    <p
      onClick={handleRevealAll}
      title={visibleCount < text.length ? 'انقر لإظهار النص كاملاً' : undefined}
      className="cursor-pointer select-none text-base leading-relaxed"
      style={{ color: palette.text }}
    >
      {text.slice(0, visibleCount)}
      {visibleCount < text.length && (
        <span
          className="mr-0.5 inline-block h-4 w-0.5 animate-pulse align-middle"
          style={{ backgroundColor: palette.sky }}
        />
      )}
    </p>
  );
}

export default function DialogueBox({ dialogues: customDialogues, onFinish, onComplete }) {
  const userName = useGameStore((state) => state.userName);
  const currentStep = useGameStore((state) => state.currentStep);
  const dialogueIndex = useGameStore((state) => state.dialogueIndex);
  const setDialogueIndex = useGameStore((state) => state.setDialogueIndex);
  const setCurrentStep = useGameStore((state) => state.setCurrentStep);
  const setMentorState = useGameStore((state) => state.setMentorState);
  const setMonitorStatus = useGameStore((state) => state.setMonitorStatus);

  const [isLineComplete, setIsLineComplete] = useState(false);

  const dialogues = customDialogues || scene1Data.introDialogues;
  const currentLine = dialogues[dialogueIndex];
  const isLastLine = dialogueIndex === dialogues.length - 1;

  useEffect(() => {
    if (currentStep !== 'intro' || !currentLine) return;
    setMentorState(currentLine.mentorState);
    setMonitorStatus(currentLine.monitorStatus);
  }, [currentStep, currentLine, setMentorState, setMonitorStatus]);

  if (currentStep !== 'intro' || !currentLine) return null;

  const displayName = userName.trim() || 'Developer';
  const formattedText = currentLine.text.replaceAll('{userName}', displayName);
  const speakerColor =
    currentLine.speaker === 'hana' ? palette.yellow : palette.grass;

  const handleNext = () => {
    if (!isLastLine) {
      setIsLineComplete(false);
      setDialogueIndex(dialogueIndex + 1);
      return;
    }
    const finishCallback = onComplete || onFinish;
    if (finishCallback) {
      finishCallback();
    } else {
      setCurrentStep('notes');
    }
  };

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
            {dialogueIndex + 1} / {dialogues.length}
          </span>
        </div>

        <div className="mc-slot min-h-[4.5rem] p-3">
          <TypewriterText
            key={dialogueIndex}
            text={formattedText}
            onCompleteChange={setIsLineComplete}
          />
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-xs font-semibold" style={{ color: palette.subtext }}>
            {!isLineComplete ? 'انقر على النص لإظهاره كاملاً' : ''}
          </span>

          <button
            type="button"
            onClick={handleNext}
            className={`mc-btn cursor-pointer px-5 py-2.5 text-sm ${
              isLastLine ? 'mc-btn-grass' : 'mc-btn-water'
            }`}
          >
            {isLastLine ? 'ابدئي تشغيل الموتور ▶' : 'التالي ◀'}
          </button>
        </div>
      </div>
    </div>
  );
}
