import { useCallback, useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';
import {
  playKeyError,
  playKeyHit,
  playStageClear,
  playWordComplete,
} from '../../utils/soundEngine';

export default function StringTrainGame({ onComplete }) {
  const combo = useGameStore((state) => state.combo);
  const incrementCombo = useGameStore((state) => state.incrementCombo);
  const resetCombo = useGameStore((state) => state.resetCombo);
  const triggerUserTyping = useGameStore((state) => state.triggerUserTyping);
  const setMentorState = useGameStore((state) => state.setMentorState);

  const [round, setRound] = useState(1); // 1 | 2 | 3 | 'done'
  const [joinedRound1, setJoinedRound1] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [sparks, setSparks] = useState([]);

  const arenaRef = useRef(null);
  const timersRef = useRef([]);
  const sparkIdRef = useRef(0);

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

  const spawnSparks = useCallback(() => {
    if (!arenaRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;

    const batch = Array.from({ length: 8 }).map((_, idx) => {
      sparkIdRef.current += 1;
      const angle = (Math.PI * 2 * idx) / 8;
      const dist = 34 + Math.random() * 26;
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

  const handleJoinTrain = () => {
    if (joinedRound1) return;
    setJoinedRound1(true);
    playKeyHit(combo);
    incrementCombo();
    triggerUserTyping();
    setMentorState('happy');
    spawnSparks();
    setFeedback({
      type: 'success',
      text: 'القطار ضم العربتين: "HanaCafe" — بس شفتي طلعوا لازقين في بعض إزاي؟',
    });

    scheduleTimeout(() => {
      setRound(2);
      setFeedback(null);
    }, 1150);
  };

  const handleRound2Choice = (choice) => {
    if (choice === 'space') {
      playWordComplete();
      incrementCombo();
      triggerUserTyping();
      setMentorState('happy');
      spawnSparks();
      setFeedback({
        type: 'success',
        text: 'مظبوط! عربية المسافة الفارغة " " فكت الزحمة وطلعت "Hana Cafe"!',
      });
      scheduleTimeout(() => {
        setRound(3);
        setFeedback(null);
      }, 1050);
    } else {
      playKeyError();
      resetCombo();
      setMentorState('hint');
      setShakeKey((prev) => prev + 1);
      setFeedback({
        type: 'error',
        text: 'لا، علامة - ممنوعة مع النصوص! نحتاج عربية مسافة فارغة " " في النص.',
      });
    }
  };

  const handleRound3Choice = (choice) => {
    if (choice === 'Java11') {
      playStageClear();
      incrementCombo();
      triggerUserTyping();
      setMentorState('happy');
      spawnSparks();
      setRound('done');
      setFeedback({
        type: 'success',
        text: 'بطلة! "Java" + 11 بتحول الرقم لنص وتلزقه في القطار: Java11 (+60 XP)!',
      });
    } else {
      playKeyError();
      resetCombo();
      setMentorState('hint');
      setShakeKey((prev) => prev + 1);
      setFeedback({
        type: 'error',
        text: 'القطار بيحول الرقم لنص ويلزقه من غير مسافة!',
      });
    }
  };

  const isDone = round === 'done';

  return (
    <div dir="rtl" className="flex h-full min-h-0 min-w-0 flex-col p-4 sm:p-5">
      {/* Scrollable Body */}
      <div ref={arenaRef} className="relative min-h-0 flex-1 space-y-3.5 overflow-y-auto pr-1">
        {/* Voxel Brick Sparks Layer */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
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

        {/* Top 3-Round Step Bar */}
        <div
          className="mc-panel flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs font-bold"
        >
          <span style={{ color: round === 1 ? palette.yellow : palette.green }}>
            1. قطار الضم {round !== 1 ? '✓' : ''}
          </span>
          <span style={{ color: palette.surface2 }}>|</span>
          <span
            style={{
              color:
                round === 2
                  ? palette.yellow
                  : round === 3 || isDone
                    ? palette.green
                    : palette.subtext,
            }}
          >
            2. لغز المسافة المفقودة {round === 3 || isDone ? '✓' : ''}
          </span>
          <span style={{ color: palette.surface2 }}>|</span>
          <span
            style={{
              color: round === 3 ? palette.yellow : isDone ? palette.green : palette.subtext,
            }}
          >
            3. تحدي اليافطة {isDone ? '✓' : ''}
          </span>
        </div>

        {/* Round 1: Join Train */}
        {round === 1 && (
          <div
            className="mc-slot space-y-4 p-5 text-center"
            style={{
              borderColor: palette.blue,
            }}
          >
            <p className="text-sm font-bold" style={{ color: palette.text }}>
              اضغطي على زرار + عشان القطار يضم العربتين ورا بعض!
            </p>

            {!joinedRound1 ? (
              <div dir="ltr" className="flex flex-wrap items-center justify-center gap-3">
                <span
                  className="mc-badge px-4 py-2.5 font-mono text-base font-bold"
                  style={{
                    backgroundColor: palette.base,
                    borderColor: palette.mauve,
                    color: palette.mauve,
                  }}
                >
                  🚂 "Hana"
                </span>

                <button
                  type="button"
                  onClick={handleJoinTrain}
                  className="mc-btn mc-btn-grass cursor-pointer px-4 py-2 font-mono text-lg font-extrabold"
                >
                  +
                </button>

                <span
                  className="mc-badge px-4 py-2.5 font-mono text-base font-bold"
                  style={{
                    backgroundColor: palette.base,
                    borderColor: palette.sky,
                    color: palette.sky,
                  }}
                >
                  🚃 "Cafe"
                </span>
              </div>
            ) : (
              <div
                dir="ltr"
                className="mc-badge animate-letter-pop inline-block px-6 py-3 font-mono text-lg font-extrabold"
                style={{
                  backgroundColor: `${palette.yellow}1f`,
                  borderColor: palette.yellow,
                  color: palette.yellow,
                }}
              >
                🚂🚃 "HanaCafe"
              </div>
            )}
          </div>
        )}

        {/* Round 2: Missing Space Puzzle */}
        {round === 2 && (
          <div
            key={`r2-${shakeKey}`}
            className={`mc-slot space-y-3 p-4 ${
              feedback?.type === 'error' ? 'animate-micro-shake' : ''
            }`}
            style={{
              borderColor: palette.yellow,
            }}
          >
            <div className="text-center">
              <code
                dir="ltr"
                className="mc-badge inline-block px-3 py-1 font-mono text-base font-bold"
                style={{ backgroundColor: palette.mantle, color: palette.red }}
              >
                "HanaCafe"
              </code>
              <p className="mt-2 text-sm font-bold" style={{ color: palette.text }}>
                الكمبيوتر غبي ومش بيحط مسافة لوحده! نعمل إيه؟
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleRound2Choice('space')}
                dir="ltr"
                className="mc-btn mc-btn-stone w-full cursor-pointer px-4 py-3 font-mono text-xs font-bold sm:text-sm"
                style={{
                  borderColor: palette.green,
                  color: palette.green,
                }}
              >
                "Hana" + " " + "Cafe" (إضافة عربية مسافة فارغة)
              </button>

              <button
                type="button"
                onClick={() => handleRound2Choice('minus')}
                dir="ltr"
                className="mc-btn mc-btn-stone w-full cursor-pointer px-4 py-3 font-mono text-xs font-bold sm:text-sm"
                style={{
                  color: palette.text,
                }}
              >
                "Hana" - "Cafe"
              </button>
            </div>
          </div>
        )}

        {/* Round 3: Quick Challenge */}
        {round === 3 && (
          <div
            key={`r3-${shakeKey}`}
            className={`mc-slot space-y-3 p-4 ${
              feedback?.type === 'error' ? 'animate-micro-shake' : ''
            }`}
            style={{
              borderColor: palette.sky,
            }}
          >
            <p className="text-center text-sm font-bold sm:text-base" style={{ color: palette.text }}>
              تحدي سريع: لو جمعنا <code dir="ltr" className="font-mono text-sky-300">"Java" + 11</code> هيطلع إيه؟
            </p>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleRound3Choice('Java11')}
                dir="ltr"
                className="mc-btn mc-btn-stone cursor-pointer py-3 font-mono text-base font-extrabold"
                style={{
                  color: palette.sky,
                }}
              >
                Java11
              </button>

              <button
                type="button"
                onClick={() => handleRound3Choice('Java 11')}
                dir="ltr"
                className="mc-btn mc-btn-stone cursor-pointer py-3 font-mono text-base font-extrabold"
                style={{
                  color: palette.sky,
                }}
              >
                Java 11
              </button>
            </div>
          </div>
        )}

        {isDone && (
          <div
            className="mc-panel p-6 text-center"
            style={{
              backgroundColor: `${palette.green}1a`,
              borderColor: palette.green,
            }}
          >
            <p className="text-base font-bold" style={{ color: palette.green }}>
              عاش يا بشمهندسة! قطار المكعبات السحري بقى تحت أمرك (+60 XP)!
            </p>
          </div>
        )}

        {feedback && !isDone && (
          <div
            className="mc-panel p-3 text-xs leading-relaxed"
            style={{
              backgroundColor:
                feedback.type === 'success' ? `${palette.green}1a` : `${palette.yellow}1a`,
              borderColor: feedback.type === 'success' ? palette.green : palette.yellow,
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

      {/* Sticky Footer — Always Visible */}
      <div
        className="mt-auto flex shrink-0 items-center justify-end border-t pt-3"
        style={{ borderColor: palette.surface1 }}
      >
        <button
          type="button"
          disabled={!isDone}
          onClick={onComplete}
          className="mc-btn mc-btn-grass w-full cursor-pointer px-5 py-2.5 text-xs sm:w-auto sm:text-sm"
        >
          {isDone
            ? 'جاهزة تكتبي يافطة الكافيه بالكود! ←'
            : 'كمّلي الـ 3 جولات في قطار المكعبات للانتقال للمحرر'}
        </button>
      </div>
    </div>
  );
}
