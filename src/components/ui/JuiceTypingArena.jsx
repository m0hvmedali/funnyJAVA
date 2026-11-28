import { useEffect, useMemo, useRef, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';
import {
  playKeyError,
  playKeyHit,
  playStageClear,
  playWordComplete,
} from '../../utils/soundEngine';

const SPARK_COLORS = [
  palette.blue,
  palette.sky,
  palette.green,
  palette.yellow,
  palette.mauve,
];

function computeCharColors(code) {
  const colors = new Array(code.length).fill(palette.text);
  let i = 0;

  while (i < code.length) {
    const ch = code[i];

    if (ch === '"') {
      const start = i;
      i += 1;
      while (i < code.length && code[i] !== '"') {
        i += 1;
      }
      if (i < code.length) i += 1;
      for (let k = start; k < i; k += 1) {
        colors[k] = palette.green;
      }
      continue;
    }

    if (/[a-zA-Z_]/.test(ch)) {
      const start = i;
      while (i < code.length && /[a-zA-Z0-9_]/.test(code[i])) {
        i += 1;
      }
      const word = code.slice(start, i);
      let tokenColor = palette.text;
      if (['public', 'class', 'static', 'void'].includes(word)) {
        tokenColor = palette.mauve;
      } else if (
        ['Main', 'Welcome', 'Cafe', 'String', 'args', 'System', 'out', 'println'].includes(word)
      ) {
        tokenColor = palette.blue;
      }
      for (let k = start; k < i; k += 1) {
        colors[k] = tokenColor;
      }
      continue;
    }

    if ('{}()[];.'.includes(ch)) {
      colors[i] = palette.yellow;
    }

    i += 1;
  }

  return colors;
}

export default function JuiceTypingArena({ mode, config, onComplete }) {
  const userName = useGameStore((state) => state.userName);
  const combo = useGameStore((state) => state.combo);
  const ddaMistakes = useGameStore((state) => state.ddaMistakes);
  const incrementCombo = useGameStore((state) => state.incrementCombo);
  const resetCombo = useGameStore((state) => state.resetCombo);
  const recordMistake = useGameStore((state) => state.recordMistake);
  const resetMistakes = useGameStore((state) => state.resetMistakes);
  const triggerUserTyping = useGameStore((state) => state.triggerUserTyping);
  const setMentorState = useGameStore((state) => state.setMentorState);
  const setMonitorStatus = useGameStore((state) => state.setMonitorStatus);

  const arenaRef = useRef(null);
  const activeCharRef = useRef(null);
  const timersRef = useRef([]);
  const sparkIdRef = useRef(0);

  // Ghost mode state
  const [ghostCursor, setGhostCursor] = useState(0);

  // Fill mode state
  const blanks = useMemo(
    () => (mode === 'fill' ? config.segments.filter((s) => s.type === 'blank') : []),
    [mode, config]
  );
  const [blankIdx, setBlankIdx] = useState(0);
  const [blankTyped, setBlankTyped] = useState('');

  // Bugsmash mode state
  const bugLines = useMemo(
    () => (mode === 'bugsmash' ? config.lines.filter((l) => l.wrongText) : []),
    [mode, config]
  );
  const [fixedBugIds, setFixedBugIds] = useState([]);
  const [activeBugId, setActiveBugId] = useState(() => bugLines[0]?.id ?? null);
  const [bugTyped, setBugTyped] = useState('');

  // Shared visual feedback
  const [sparks, setSparks] = useState([]);
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [errorFlash, setErrorFlash] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const displayName = userName.trim() || 'Developer';
  const ghostColors = useMemo(
    () => (mode === 'ghost' ? computeCharColors(config.targetCode) : []),
    [mode, config]
  );

  useEffect(() => {
    arenaRef.current?.focus();
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => clearTimeout(id));
      timersRef.current = [];
    };
  }, [mode]);

  const scheduleTimeout = (fn, delay) => {
    const id = setTimeout(fn, delay);
    timersRef.current.push(id);
  };

  const spawnSparks = (forceGreen = false) => {
    if (!arenaRef.current || !activeCharRef.current) return;
    const arenaRect = arenaRef.current.getBoundingClientRect();
    const charRect = activeCharRef.current.getBoundingClientRect();
    const originX = charRect.left - arenaRect.left + charRect.width / 2;
    const originY = charRect.top - arenaRect.top + charRect.height / 2;

    const batch = Array.from({ length: 7 }).map((_, idx) => {
      sparkIdRef.current += 1;
      const angle = (Math.PI * 2 * idx) / 7 + (Math.random() - 0.5) * 0.5;
      const dist = 20 + Math.random() * 24;
      return {
        id: sparkIdRef.current,
        x: originX,
        y: originY,
        tx: `${Math.round(Math.cos(angle) * dist)}px`,
        ty: `${Math.round(Math.sin(angle) * dist)}px`,
        color: forceGreen
          ? palette.green
          : SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
      };
    });

    setSparks((prev) => [...prev, ...batch]);
    scheduleTimeout(() => {
      const ids = new Set(batch.map((s) => s.id));
      setSparks((prev) => prev.filter((s) => !ids.has(s.id)));
    }, 440);
  };

  const handleCorrectHit = (isWordEnd = false, forceGreenSparks = false) => {
    playKeyHit(combo);
    if (isWordEnd) {
      playWordComplete();
    }
    incrementCombo();
    resetMistakes();
    triggerUserTyping();
    setErrorFlash(false);
    spawnSparks(forceGreenSparks);
  };

  const handleWrongHit = () => {
    playKeyError();
    resetCombo();
    recordMistake();
    setShakeTrigger((prev) => prev + 1);
    setErrorFlash(true);
    scheduleTimeout(() => setErrorFlash(false), 240);

    if (mode !== 'ghost' && ddaMistakes + 1 >= 2) {
      setMentorState('hint');
    }
  };

  const finishStage = () => {
    setIsCompleted(true);
    playStageClear();
    setMentorState('happy');
    setMonitorStatus('online');
  };

  const handleKeyDown = (e) => {
    if (isCompleted) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (['Shift', 'CapsLock', 'Tab', 'Escape'].includes(e.key)) return;
    if (e.key.length !== 1 && e.key !== 'Enter') return;

    e.preventDefault();

    if (mode === 'ghost') {
      const target = config.targetCode;
      const expected = target[ghostCursor];
      if (!expected) return;

      if (expected === '\n' && e.key === 'Enter') {
        let next = ghostCursor + 1;
        while (next < target.length && target[next] === ' ') {
          next += 1;
        }
        setGhostCursor(next);
        handleCorrectHit(true);
        if (next >= target.length) {
          finishStage();
        }
        return;
      }

      if (e.key === expected) {
        const next = ghostCursor + 1;
        setGhostCursor(next);
        const isBoundary = [' ', ';', ')', '}', '{'].includes(expected);
        handleCorrectHit(isBoundary);
        if (next >= target.length) {
          finishStage();
        }
      } else {
        handleWrongHit();
      }
      return;
    }

    if (mode === 'fill') {
      const currentBlank = blanks[blankIdx];
      if (!currentBlank) return;
      const expected = currentBlank.answer[blankTyped.length];

      if (e.key === expected) {
        const nextTyped = blankTyped + e.key;
        const blankDone = nextTyped.length >= currentBlank.answer.length;
        handleCorrectHit(blankDone);

        if (blankDone) {
          if (blankIdx + 1 >= blanks.length) {
            setBlankTyped(nextTyped);
            finishStage();
          } else {
            setBlankIdx((prev) => prev + 1);
            setBlankTyped('');
          }
        } else {
          setBlankTyped(nextTyped);
        }
      } else {
        handleWrongHit();
      }
      return;
    }

    if (mode === 'bugsmash') {
      const currentBug = bugLines.find((b) => b.id === activeBugId);
      if (!currentBug) return;
      const expected = currentBug.correctText[bugTyped.length];

      if (e.key === expected) {
        const nextTyped = bugTyped + e.key;
        const bugFixed = nextTyped.length >= currentBug.correctText.length;
        handleCorrectHit(bugFixed, bugFixed);

        if (bugFixed) {
          const nextFixed = [...fixedBugIds, currentBug.id];
          setFixedBugIds(nextFixed);
          setBugTyped('');
          const remaining = bugLines.find((b) => !nextFixed.includes(b.id));
          if (remaining) {
            setActiveBugId(remaining.id);
          } else {
            setActiveBugId(null);
            finishStage();
          }
        } else {
          setBugTyped(nextTyped);
        }
      } else {
        handleWrongHit();
      }
    }
  };

  const showDDA = mode !== 'ghost' && ddaMistakes >= 2 && !isCompleted;
  const activeBlank = mode === 'fill' ? blanks[blankIdx] : null;
  const activeBug =
    mode === 'bugsmash' ? bugLines.find((b) => b.id === activeBugId) : null;

  return (
    <div dir="rtl" className="flex h-full min-h-0 min-w-0 flex-col justify-between p-4 sm:p-5">
      <div className="min-w-0 space-y-3">
        {/* Top Bar: Stage Title + Floating Combo Meter */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="break-words text-base font-bold sm:text-lg" style={{ color: palette.text }}>
              {config.title}
            </h2>
            <p className="mt-0.5 break-words text-xs sm:text-sm" style={{ color: palette.subtext }}>
              {config.instruction.replaceAll('{userName}', displayName)}
            </p>
          </div>

          <div
            className="mc-badge flex items-center gap-2 px-3.5 py-1.5"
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
            <span className="font-mono text-xs font-extrabold sm:text-sm">
              Combo {combo}x
            </span>
            {combo >= 10 && <span className="text-xs font-extrabold">ON FIRE 🔥</span>}
          </div>
        </div>

        {/* Interactive Typing Arena */}
        <div
          ref={arenaRef}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onClick={() => arenaRef.current?.focus()}
          dir="ltr"
          className={`mc-slot relative min-h-[210px] cursor-text overflow-x-auto p-4 font-mono text-sm leading-loose sm:p-5 sm:text-base ${
            shakeTrigger > 0 && errorFlash ? 'animate-micro-shake' : ''
          }`}
          style={{
            borderColor: isCompleted
              ? palette.grass
              : errorFlash
                ? palette.red
                : palette.water,
          }}
        >
          {/* Voxel Particle Bricks Layer */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {sparks.map((s) => (
              <span
                key={s.id}
                className="animate-spark-fly absolute h-2.5 w-2.5 border"
                style={{
                  left: s.x,
                  top: s.y,
                  backgroundColor: s.color,
                  borderColor: palette.crust,
                  '--tx': s.tx,
                  '--ty': s.ty,
                }}
              />
            ))}
          </div>

          {mode === 'ghost' && (
            <pre className="whitespace-pre-wrap break-words font-mono">
              {config.targetCode.split('').map((ch, idx) => {
                const isTyped = idx < ghostCursor;
                const isCurrent = idx === ghostCursor && !isCompleted;
                const displayChar = ch === '\n' ? (isCurrent ? '↵\n' : '\n') : ch;

                return (
                  <span
                    key={idx}
                    ref={isCurrent ? activeCharRef : null}
                    className={`${isTyped && idx === ghostCursor - 1 ? 'animate-letter-pop' : ''} ${
                      isCurrent ? 'rounded px-0.5 underline decoration-2' : ''
                    }`}
                    style={{
                      color: isTyped
                        ? ghostColors[idx]
                        : isCurrent
                          ? errorFlash
                            ? palette.red
                            : palette.sky
                          : `${palette.surface2}b3`,
                      backgroundColor: isCurrent
                        ? errorFlash
                          ? `${palette.red}33`
                          : `${palette.blue}26`
                        : 'transparent',
                    }}
                  >
                    {displayChar}
                  </span>
                );
              })}
            </pre>
          )}

          {mode === 'fill' && (
            <pre className="whitespace-pre-wrap break-words font-mono">
              {config.segments.map((seg, sIdx) => {
                if (seg.type === 'code') {
                  const segColors = computeCharColors(seg.text);
                  return (
                    <span key={sIdx}>
                      {seg.text.split('').map((ch, cIdx) => (
                        <span key={cIdx} style={{ color: segColors[cIdx] }}>
                          {ch}
                        </span>
                      ))}
                    </span>
                  );
                }

                const thisBlankIndex = blanks.findIndex((b) => b.id === seg.id);
                const isDone =
                  thisBlankIndex < blankIdx ||
                  (thisBlankIndex === blankIdx && isCompleted);
                const isCurrentBlank = thisBlankIndex === blankIdx && !isCompleted;

                return (
                  <span
                    key={seg.id}
                    ref={isCurrentBlank ? activeCharRef : null}
                    className="mc-badge mx-0.5 inline-block px-2 py-0.5"
                    style={{
                      backgroundColor: isDone
                        ? `${palette.green}22`
                        : isCurrentBlank
                          ? `${palette.blue}22`
                          : palette.base,
                      borderColor: isDone
                        ? palette.green
                        : isCurrentBlank
                          ? errorFlash
                            ? palette.red
                            : palette.blue
                          : palette.surface1,
                      color: isDone ? palette.green : palette.sky,
                    }}
                  >
                    {isDone ? (
                      seg.answer
                    ) : isCurrentBlank ? (
                      <>
                        <span style={{ color: palette.green }}>{blankTyped}</span>
                        <span
                          className="animate-pulse"
                          style={{
                            color: showDDA ? palette.yellow : palette.subtext,
                          }}
                        >
                          {showDDA
                            ? seg.answer[blankTyped.length]
                            : '_'.repeat(Math.max(1, seg.answer.length - blankTyped.length))}
                        </span>
                      </>
                    ) : (
                      <span style={{ color: palette.surface2 }}>
                        {'_'.repeat(seg.answer.length)}
                      </span>
                    )}
                  </span>
                );
              })}
            </pre>
          )}

          {mode === 'bugsmash' && (
            <div className="space-y-1.5">
              {config.lines.map((line) => {
                if (!line.wrongText) {
                  return (
                    <div key={line.id} style={{ color: palette.text }}>
                      {line.code}
                    </div>
                  );
                }

                const isFixed = fixedBugIds.includes(line.id);
                const isActive = activeBugId === line.id && !isFixed;

                return (
                  <div key={line.id} className="flex flex-wrap items-center">
                    <span style={{ color: palette.text }}>{line.prefix}</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (isFixed) return;
                        setActiveBugId(line.id);
                        setBugTyped('');
                        arenaRef.current?.focus();
                      }}
                      ref={isActive ? activeCharRef : null}
                      className={`mc-btn mx-1 cursor-pointer px-2 py-0.5 font-mono ${
                        !isFixed && !isActive ? 'animate-pulse' : ''
                      }`}
                      style={{
                        backgroundColor: isFixed
                          ? `${palette.green}22`
                          : isActive
                            ? `${palette.yellow}22`
                            : `${palette.red}22`,
                        borderColor: isFixed
                          ? palette.green
                          : isActive
                            ? errorFlash
                              ? palette.red
                              : palette.yellow
                            : palette.red,
                        color: isFixed
                          ? palette.green
                          : isActive
                            ? palette.sky
                            : palette.red,
                      }}
                    >
                      {isFixed ? (
                        line.correctText
                      ) : isActive ? (
                        <>
                          <span style={{ color: palette.green }}>{bugTyped}</span>
                          <span style={{ color: showDDA ? palette.yellow : palette.subtext }}>
                            {showDDA
                              ? line.correctText[bugTyped.length]
                              : line.wrongText.slice(bugTyped.length) || '_'}
                          </span>
                        </>
                      ) : (
                        line.wrongText
                      )}
                    </button>
                    <span style={{ color: palette.text }}>{line.suffix}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* DDA Hint Banner */}
        {showDDA && (activeBlank?.hint || activeBug?.hint) && (
          <div
            className="mc-panel p-3 text-xs leading-relaxed sm:text-sm"
            style={{
              backgroundColor: `${palette.yellow}1a`,
              borderColor: `${palette.yellow}66`,
              color: palette.yellow,
            }}
          >
            <span className="font-bold">مساعدة سريعة من Eng. Mohamed: </span>
            <span>{activeBlank?.hint || activeBug?.hint}</span>
          </div>
        )}
      </div>

      {/* Footer: Instructions or Next Stage */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        {!isCompleted ? (
          <p className="text-xs" style={{ color: palette.subtext }}>
            {mode === 'ghost'
              ? 'ابدئي الكتابة مباشرة على الكيبورد (Enter في نهاية السطر يظبط المسافات تلقائياً).'
              : mode === 'fill'
                ? 'اكتبي الكلمة السحرية المضيئة بالكيبورد.'
                : 'اضغطي على الخطأ الأحمر واكتبي التصحيح الصحيح بالكيبورد.'}
          </p>
        ) : (
          <>
            <p className="text-xs font-bold sm:text-sm" style={{ color: palette.green }}>
              {config.successMessage.replaceAll('{userName}', displayName)}
            </p>
            <button
              type="button"
              onClick={onComplete}
              className="mc-btn mc-btn-grass cursor-pointer px-5 py-2.5 text-xs sm:text-sm"
            >
              {config.nextButtonLabel}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
