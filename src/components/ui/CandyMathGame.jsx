import { useCallback, useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';
import {
  playKeyError,
  playKeyHit,
  playStageClear,
  playWordComplete,
} from '../../utils/soundEngine';

const OP_EXPLORE = [
  {
    op: '+',
    title: 'Addition (+)',
    code: '2 + 3 = 5',
    color: palette.green,
    note: 'جمعنا 2 كاندي مع 3 كاندي فبقوا 5.',
  },
  {
    op: '-',
    title: 'Subtraction (-)',
    code: '5 - 2 = 3',
    color: palette.red,
    note: 'كان معانا 5 كاندي، نقصنا 2 فتبقى 3.',
  },
  {
    op: '*',
    title: 'Multiplication (*)',
    code: '3 * 2 = 6',
    color: palette.yellow,
    note: 'في البرمجة بنستخدم النجمة * بدل علامة × (3 علب في كل علبة 2 = 6).',
  },
  {
    op: '/',
    title: 'Division (/)',
    code: '6 / 2 = 3',
    color: palette.sky,
    note: 'في البرمجة بنستخدم / بدل ÷ (6 كاندي على طبقين = 3 في كل طبق).',
  },
];

const ROUND2_QUESTIONS = [
  {
    id: 'q1',
    visual: '3 Candy  ?  2 Candy  =  5',
    prompt: 'معانا 3 كاندي وزودنا عليهم 2.. نستخدم أي علامة؟',
    answerOp: '+',
    resultText: '3 + 2 = 5',
    hint: 'لما نزوّد بنستخدم علامة +.',
  },
  {
    id: 'q2',
    visual: '6 Candy  (-2)',
    prompt: 'معانا 6 كاندي ونقصنا منهم 2.. نستخدم أي علامة؟',
    answerOp: '-',
    resultText: '6 - 2 = 4',
    hint: 'لما ننقص بنستخدم علامة -.',
  },
  {
    id: 'q3',
    visual: '2 Boxes  x  4 Candy each',
    prompt: 'عندنا علبتين وكل علبة فيها 4 كاندي.. علامة الضرب في Java إيه؟',
    answerOp: '*',
    resultText: '2 * 4 = 8',
    hint: 'علامة الضرب في Java هي النجمة *.',
  },
  {
    id: 'q4',
    visual: '8 Candy  /  2',
    prompt: 'معانا 8 كاندي وعايزين نقسمهم على اتنين بالتساوي.. نكتب أي علامة؟',
    answerOp: '/',
    resultText: '8 / 2 = 4',
    hint: 'علامة القسمة في Java هي الشرطة /.',
  },
];

export default function CandyMathGame({ onComplete }) {
  const combo = useGameStore((state) => state.combo);
  const incrementCombo = useGameStore((state) => state.incrementCombo);
  const resetCombo = useGameStore((state) => state.resetCombo);
  const triggerUserTyping = useGameStore((state) => state.triggerUserTyping);
  const setMentorState = useGameStore((state) => state.setMentorState);

  const [round, setRound] = useState(1); // 1 | 2 | 'done'
  const [selectedOp, setSelectedOp] = useState('+');
  const [exploredOps, setExploredOps] = useState(['+']);
  const [qIdx, setQIdx] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [sparks, setSparks] = useState([]);
  const [isLocked, setIsLocked] = useState(false);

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

  const handleSelectExploreOp = (op) => {
    setSelectedOp(op);
    playKeyHit(exploredOps.length);
    setExploredOps((prev) => {
      if (prev.includes(op)) return prev;
      const next = [...prev, op];
      if (next.length === OP_EXPLORE.length) {
        playWordComplete();
      }
      return next;
    });
  };

  const handleRound2Choice = (chosenOp) => {
    if (isLocked || round !== 2) return;
    const currentQ = ROUND2_QUESTIONS[qIdx];
    setIsLocked(true);

    if (chosenOp === currentQ.answerOp) {
      playKeyHit(combo);
      incrementCombo();
      triggerUserTyping();
      setMentorState('happy');
      spawnSparks();
      setFeedback({ type: 'success', text: `تمام، ${currentQ.resultText}` });

      scheduleTimeout(() => {
        setIsLocked(false);
        setFeedback(null);
        if (qIdx + 1 >= ROUND2_QUESTIONS.length) {
          playStageClear();
          setRound('done');
        } else {
          setQIdx((prev) => prev + 1);
        }
      }, 700);
    } else {
      playKeyError();
      resetCombo();
      setMentorState('hint');
      setShakeKey((prev) => prev + 1);
      setFeedback({ type: 'error', text: currentQ.hint });
      scheduleTimeout(() => setIsLocked(false), 300);
    }
  };

  const activeExplore = OP_EXPLORE.find((o) => o.op === selectedOp) || OP_EXPLORE[0];
  const allExplored = exploredOps.length === OP_EXPLORE.length;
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

        {/* Top 2-Round Progress Bar */}
        <div
          className="mc-panel flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs font-bold"
        >
          <span style={{ color: round === 1 ? palette.yellow : palette.green }}>
            1. Explore Operators {round !== 1 ? '✓' : `(${exploredOps.length}/4)`}
          </span>
          <span style={{ color: palette.surface2 }}>|</span>
          <span
            style={{
              color: round === 2 ? palette.yellow : isDone ? palette.green : palette.subtext,
            }}
          >
            2. Practice{' '}
            {isDone ? '✓' : round === 2 ? `(${qIdx + 1}/${ROUND2_QUESTIONS.length})` : ''}
          </span>
        </div>

        {round === 1 && (
          <>
            {/* 4 Operator Cards */}
            <div className="grid grid-cols-4 gap-2.5">
              {OP_EXPLORE.map((item) => {
                const isSelected = item.op === selectedOp;
                const isSeen = exploredOps.includes(item.op);
                return (
                  <button
                    key={item.op}
                    type="button"
                    onClick={() => handleSelectExploreOp(item.op)}
                    className={`mc-btn cursor-pointer p-3 text-center ${
                      isSelected ? 'mc-btn-stone' : ''
                    }`}
                    style={{
                      backgroundColor: isSelected ? palette.mantle : palette.base,
                      borderColor: isSelected ? item.color : palette.surface1,
                    }}
                  >
                    <div
                      dir="ltr"
                      className="font-mono text-2xl font-extrabold"
                      style={{ color: item.color }}
                    >
                      {item.op}
                    </div>
                    <div className="mt-1 text-[11px] font-bold" style={{ color: palette.text }}>
                      {item.title.split(' ')[0]} {isSeen ? '✓' : ''}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Visual Candy Stage */}
            <div
              className="mc-slot space-y-3 p-4 text-center"
              style={{
                borderColor: activeExplore.color,
              }}
            >
              <h3 className="text-sm font-bold" style={{ color: activeExplore.color }}>
                {activeExplore.title}
              </h3>

              {selectedOp === '+' && (
                <div dir="ltr" className="font-mono text-lg font-bold tracking-wide sm:text-xl">
                  [2 Candy] <span className="mx-2" style={{ color: palette.green }}>+</span> [3 Candy]{' '}
                  <span className="mx-2" style={{ color: palette.sky }}>=</span> 5 Candy
                </div>
              )}

              {selectedOp === '-' && (
                <div dir="ltr" className="font-mono text-lg font-bold tracking-wide sm:text-xl">
                  <span>[5 Candy]</span>{' '}
                  <span className="mx-1" style={{ color: palette.red }}>-</span>{' '}
                  <span className="opacity-50 line-through">[2 Candy]</span>{' '}
                  <span className="mx-2" style={{ color: palette.sky }}>=</span> 3 Candy
                </div>
              )}

              {selectedOp === '*' && (
                <div dir="ltr" className="flex flex-wrap items-center justify-center gap-2 font-mono text-base font-bold sm:text-lg">
                  <span className="mc-badge px-2.5 py-1" style={{ borderColor: palette.yellow }}>
                    Box 1: 2
                  </span>
                  <span className="mc-badge px-2.5 py-1" style={{ borderColor: palette.yellow }}>
                    Box 2: 2
                  </span>
                  <span className="mc-badge px-2.5 py-1" style={{ borderColor: palette.yellow }}>
                    Box 3: 2
                  </span>
                  <span style={{ color: palette.sky }}>= 6</span>
                </div>
              )}

              {selectedOp === '/' && (
                <div dir="ltr" className="flex flex-wrap items-center justify-center gap-3 font-mono text-base font-bold sm:text-lg">
                  <span className="mc-badge px-3 py-1" style={{ borderColor: palette.sky }}>
                    Plate 1: 3
                  </span>
                  <span className="mc-badge px-3 py-1" style={{ borderColor: palette.sky }}>
                    Plate 2: 3
                  </span>
                </div>
              )}

              <code
                dir="ltr"
                className="mc-badge inline-block px-4 py-1.5 font-mono text-sm font-bold"
                style={{
                  backgroundColor: palette.mantle,
                  color: activeExplore.color,
                }}
              >
                {activeExplore.code}
              </code>

              <p className="text-xs leading-relaxed sm:text-sm" style={{ color: palette.text }}>
                {activeExplore.note}
              </p>

              {allExplored && (
                <button
                  type="button"
                  onClick={() => setRound(2)}
                  className="mc-btn mc-btn-water cursor-pointer px-5 py-2 text-xs sm:text-sm"
                >
                  تمام، نبدأ الجولة التانية
                </button>
              )}
            </div>
          </>
        )}

        {round === 2 && (
          <div className="space-y-3">
            <div
              key={`${ROUND2_QUESTIONS[qIdx].id}-${shakeKey}`}
              className={`mc-slot p-4 text-center ${
                feedback?.type === 'error' ? 'animate-micro-shake' : ''
              }`}
              style={{
                borderColor:
                  feedback?.type === 'success'
                    ? palette.green
                    : feedback?.type === 'error'
                      ? palette.red
                      : palette.blue,
              }}
            >
              <div className="text-xl sm:text-2xl">{ROUND2_QUESTIONS[qIdx].visual}</div>
              <p className="mt-2 text-sm font-bold sm:text-base" style={{ color: palette.text }}>
                {ROUND2_QUESTIONS[qIdx].prompt}
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              {['+', '-', '*', '/'].map((op) => (
                <button
                  key={op}
                  type="button"
                  disabled={isLocked}
                  onClick={() => handleRound2Choice(op)}
                  dir="ltr"
                  className="mc-btn mc-btn-stone cursor-pointer py-3.5 font-mono text-2xl font-extrabold disabled:opacity-60"
                  style={{
                    color: palette.sky,
                  }}
                >
                  {op}
                </button>
              ))}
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
              تمام، كده خلصنا العمليات الأربع (+ و - و * و /) (+60 XP).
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
              {feedback.type === 'success' ? 'تمام: ' : 'Eng. Mohamed: '}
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
            ? 'جاهزة تجمعي أول كاندي بالكود! ←'
            : 'كمّلي الجولتين في لعبة الكاندي للانتقال للمحرر'}
        </button>
      </div>
    </div>
  );
}
