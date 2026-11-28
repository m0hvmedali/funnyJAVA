import { useCallback, useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';
import { playKeyError, playKeyHit, playStageClear } from '../../utils/soundEngine';

export default function IdentifierSorterGame({ config, onComplete }) {
  const userName = useGameStore((state) => state.userName);
  const combo = useGameStore((state) => state.combo);
  const incrementCombo = useGameStore((state) => state.incrementCombo);
  const resetCombo = useGameStore((state) => state.resetCombo);
  const triggerUserTyping = useGameStore((state) => state.triggerUserTyping);
  const setMentorState = useGameStore((state) => state.setMentorState);

  const [queue, setQueue] = useState(() => [...config.items]);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text: string }
  const [isLocked, setIsLocked] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [sparks, setSparks] = useState([]);
  const [isCompleted, setIsCompleted] = useState(false);

  const cardRef = useRef(null);
  const timersRef = useRef([]);
  const sparkIdRef = useRef(0);

  const displayName = userName.trim() || 'Developer';
  const totalCount = config.items.length;
  const solvedCount = totalCount - queue.length;
  const currentItem = queue[0] || null;

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const scheduleTimeout = useCallback((fn, delay) => {
    const id = setTimeout(fn, delay);
    timersRef.current.push(id);
  }, []);

  const spawnGreenSparks = useCallback(() => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;

    const batch = Array.from({ length: 8 }).map((_, idx) => {
      sparkIdRef.current += 1;
      const angle = (Math.PI * 2 * idx) / 8;
      const dist = 36 + Math.random() * 28;
      return {
        id: sparkIdRef.current,
        x: cx,
        y: cy,
        tx: `${Math.round(Math.cos(angle) * dist)}px`,
        ty: `${Math.round(Math.sin(angle) * dist)}px`,
      };
    });

    setSparks((prev) => [...prev, ...batch]);
    scheduleTimeout(() => {
      const ids = new Set(batch.map((s) => s.id));
      setSparks((prev) => prev.filter((s) => !ids.has(s.id)));
    }, 450);
  }, [scheduleTimeout]);

  const handleChoice = useCallback(
    (chosenLegal) => {
      if (isLocked || isCompleted || !currentItem) return;

      const isCorrect = chosenLegal === currentItem.isLegal;
      setIsLocked(true);

      if (isCorrect) {
        playKeyHit(combo);
        incrementCombo();
        triggerUserTyping();
        setMentorState('happy');
        spawnGreenSparks();
        setFeedback({ type: 'success', text: currentItem.reason });

        scheduleTimeout(() => {
          const remaining = queue.slice(1);
          setQueue(remaining);
          setFeedback(null);
          setIsLocked(false);

          if (remaining.length === 0) {
            playStageClear();
            setIsCompleted(true);
          }
        }, 650);
      } else {
        playKeyError();
        resetCombo();
        setMentorState('hint');
        setShakeKey((prev) => prev + 1);
        setFeedback({ type: 'error', text: currentItem.reason });

        scheduleTimeout(() => {
          setQueue((prev) => [...prev.slice(1), prev[0]]);
          setFeedback(null);
          setIsLocked(false);
        }, 1100);
      }
    },
    [
      isLocked,
      isCompleted,
      currentItem,
      combo,
      incrementCombo,
      triggerUserTyping,
      setMentorState,
      queue,
      resetCombo,
      scheduleTimeout,
      spawnGreenSparks,
    ]
  );

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleChoice(true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleChoice(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleChoice]);

  return (
    <div dir="rtl" className="flex h-full min-h-0 min-w-0 flex-col justify-between p-4 sm:p-5">
      <div className="min-w-0 space-y-4">
        {/* Header + Progress + Combo */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold sm:text-lg" style={{ color: palette.text }}>
              {config.title}
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm" style={{ color: palette.subtext }}>
              {config.instruction.replaceAll('{userName}', displayName)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className="mc-badge px-3 py-1 font-mono text-xs font-bold tabular-nums"
              style={{
                backgroundColor: palette.crust,
                color: palette.sky,
              }}
            >
              {solvedCount} / {totalCount}
            </span>

            <span
              className="mc-badge px-3 py-1 font-mono text-xs font-extrabold"
              style={{
                backgroundColor:
                  combo >= 10
                    ? palette.grass
                    : combo >= 3
                      ? palette.yellow
                      : palette.base,
                color: combo >= 3 ? palette.crust : palette.subtext,
              }}
            >
              {combo}x {combo >= 10 ? '🔥' : '⚡'}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mc-progress-track h-3 w-full overflow-hidden">
          <div
            className="mc-progress-fill h-full transition-all duration-300"
            style={{ width: `${Math.round((solvedCount / totalCount) * 100)}%` }}
          />
        </div>

        {!isCompleted && currentItem ? (
          <div className="space-y-4">
            {/* Glowing Identifier Block */}
            <div
              ref={cardRef}
              key={`${currentItem.id}-${shakeKey}`}
              dir="ltr"
              className={`mc-slot relative flex min-h-[130px] items-center justify-center overflow-hidden p-6 ${
                feedback?.type === 'error' ? 'animate-micro-shake' : ''
              }`}
              style={{
                borderColor:
                  feedback?.type === 'success'
                    ? palette.grass
                    : feedback?.type === 'error'
                      ? palette.red
                      : palette.water,
              }}
            >
              {/* Voxel Brick Sparks */}
              <div className="pointer-events-none absolute inset-0">
                {sparks.map((s) => (
                  <span
                    key={s.id}
                    className="animate-spark-fly absolute h-3 w-3 border"
                    style={{
                      left: s.x,
                      top: s.y,
                      backgroundColor: palette.green,
                      borderColor: palette.crust,
                      '--tx': s.tx,
                      '--ty': s.ty,
                    }}
                  />
                ))}
              </div>

              <code
                className="font-mono text-2xl font-extrabold tracking-wide sm:text-3xl"
                style={{
                  color:
                    feedback?.type === 'success'
                      ? palette.green
                      : feedback?.type === 'error'
                        ? palette.red
                        : palette.sky,
                }}
              >
                {currentItem.name}
              </code>
            </div>

            {/* Legal / Illegal Block Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isLocked}
                onClick={() => handleChoice(true)}
                className="mc-btn mc-btn-grass cursor-pointer px-4 py-3.5 text-sm"
              >
                ✅ اسم قانوني (مسموح)
              </button>

              <button
                type="button"
                disabled={isLocked}
                onClick={() => handleChoice(false)}
                className="mc-btn mc-btn-redstone cursor-pointer px-4 py-3.5 text-sm"
              >
                ❌ اسم ممنوع (غلط)
              </button>
            </div>

            {/* Instant Reason / Mentor Feedback */}
            {feedback && (
              <div
                className="mc-panel p-3 text-xs leading-relaxed sm:text-sm"
                style={{
                  backgroundColor:
                    feedback.type === 'success'
                      ? `${palette.green}1a`
                      : `${palette.yellow}1a`,
                  borderColor:
                    feedback.type === 'success' ? palette.green : palette.yellow,
                  color: feedback.type === 'success' ? palette.green : palette.yellow,
                }}
              >
                <span className="font-bold">
                  {feedback.type === 'success' ? 'ممتاز! ' : 'Eng. Mohamed: '}
                </span>
                <span>{feedback.text}</span>
              </div>
            )}
          </div>
        ) : (
          <div
            className="mc-panel p-6 text-center"
            style={{
              backgroundColor: `${palette.green}1a`,
              borderColor: palette.green,
            }}
          >
            <p className="text-base font-bold" style={{ color: palette.green }}>
              {config.successMessage.replaceAll('{userName}', displayName)}
            </p>
            <button
              type="button"
              onClick={onComplete}
              className="mc-btn mc-btn-grass mt-4 cursor-pointer px-6 py-2.5 text-sm"
            >
              {config.nextButtonLabel}
            </button>
          </div>
        )}
      </div>

      <p className="mt-3 text-xs" style={{ color: palette.subtext }}>
        تلميح سرعة: تقدري تستخدمي الأسهم (→ مسموح | ← ممنوع) على الكيبورد!
      </p>
    </div>
  );
}
