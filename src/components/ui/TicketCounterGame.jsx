import { useCallback, useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';
import {
  playKeyError,
  playKeyHit,
  playStageClear,
  playWordComplete,
} from '../../utils/soundEngine';

const NUMBER_CHOICES = [4, 5, 6];

const ROUND2_QUESTIONS = [
  {
    id: 'q1',
    initLine: 'int x = 5;',
    exprLine: 'int y = ++x;',
    expectedY: 6,
    expectedX: 6,
    successSentence: 'عاش يا بطلة، إجابة مظبوطة جداً!',
    wrongHint:
      'بصّي على الكود: ++ جت الأول قبل x، يعني نزوّد x لـ 6 الأول وبعدين نديها لـ y.',
  },
  {
    id: 'q2',
    initLine: 'int x = 5;',
    exprLine: 'int y = x++;',
    expectedY: 5,
    expectedX: 6,
    successSentence: 'شطورة جداً، كده تمام يا دودو!',
    wrongHint:
      'بصّي على الكود: x جت الأول قبل ++، يعني y تاخد 5 القديمة الأول وبعدين x تزيد لـ 6.',
  },
  {
    id: 'q3',
    initLine: 'int x = 5;',
    exprLine: 'int y = --x;',
    expectedY: 4,
    expectedX: 4,
    successSentence: 'ممتازة جداً، مركزّة صح يا بطلة!',
    wrongHint:
      'بصّي على الكود: -- جت الأول قبل x، يعني ننقص x لـ 4 الأول وبعدين نديها لـ y.',
  },
  {
    id: 'q4',
    initLine: 'int x = 5;',
    exprLine: 'int y = x--;',
    expectedY: 5,
    expectedX: 4,
    successSentence: 'أحسنتي جداً، فهمتي الفكرة كلها خلاص!',
    wrongHint:
      'بصّي على الكود: x جت الأول قبل --، يعني y تاخد 5 القديمة الأول وبعدين x تنقص لـ 4.',
  },
];

export default function TicketCounterGame({ onComplete }) {
  const combo = useGameStore((state) => state.combo);
  const incrementCombo = useGameStore((state) => state.incrementCombo);
  const resetCombo = useGameStore((state) => state.resetCombo);
  const triggerUserTyping = useGameStore((state) => state.triggerUserTyping);
  const setMentorState = useGameStore((state) => state.setMentorState);

  // Stage 1: Visual Side-by-Side Comparison ('idle' | 'step1' | 'step2' | 'done')
  const [stage, setStage] = useState(1); // 1 | 2 | 'done'
  const [demoPhase, setDemoPhase] = useState('idle');

  // Stage 2: 4 Guess-Both-Numbers Rounds
  const [qIdx, setQIdx] = useState(0);
  const [selectedY, setSelectedY] = useState(null);
  const [selectedX, setSelectedX] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [sparks, setSparks] = useState([]);
  const [isAdvancing, setIsAdvancing] = useState(false);

  const arenaRef = useRef(null);
  const timersRef = useRef([]);
  const sparkIdRef = useRef(0);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearScheduledTimers();
  }, [clearScheduledTimers]);

  const scheduleTimeout = useCallback((fn, delay) => {
    const id = setTimeout(fn, delay);
    timersRef.current.push(id);
  }, []);

  const spawnGreenSparks = useCallback(() => {
    if (!arenaRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;

    const batch = Array.from({ length: 10 }).map((_, idx) => {
      sparkIdRef.current += 1;
      const angle = (Math.PI * 2 * idx) / 10;
      const dist = 38 + Math.random() * 28;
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

  const runVisualDemo = () => {
    clearScheduledTimers();
    setDemoPhase('step1');
    playKeyHit(0);
    setMentorState('thinking');
    triggerUserTyping();

    scheduleTimeout(() => {
      setDemoPhase('step2');
      playKeyHit(1);
      triggerUserTyping();
    }, 1200);

    scheduleTimeout(() => {
      setDemoPhase('done');
      playWordComplete();
      setMentorState('happy');
    }, 2400);
  };

  const handleGoToStage2 = () => {
    clearScheduledTimers();
    setStage(2);
    setQIdx(0);
    setSelectedY(null);
    setSelectedX(null);
    setFeedback(null);
    setIsAdvancing(false);
    setMentorState('idle');
  };

  const handleConfirmAnswer = () => {
    if (isAdvancing || selectedY === null || selectedX === null) return;
    const currentQ = ROUND2_QUESTIONS[qIdx];

    if (selectedY === currentQ.expectedY && selectedX === currentQ.expectedX) {
      setIsAdvancing(true);
      playWordComplete();
      incrementCombo();
      triggerUserTyping();
      setMentorState('happy');
      spawnGreenSparks();
      setFeedback({ type: 'success', text: currentQ.successSentence });

      scheduleTimeout(() => {
        setFeedback(null);
        setSelectedY(null);
        setSelectedX(null);
        setIsAdvancing(false);

        if (qIdx + 1 < ROUND2_QUESTIONS.length) {
          setQIdx((prev) => prev + 1);
          setMentorState('idle');
        } else {
          playStageClear();
          setStage('done');
        }
      }, 1150);
      return;
    }

    playKeyError();
    resetCombo();
    setMentorState('hint');
    setShakeKey((prev) => prev + 1);
    setFeedback({
      type: 'error',
      text: `Eng. Mohamed: ${currentQ.wrongHint}`,
    });
  };

  // Derived Stage 1 values for crisp animation
  const preX = demoPhase === 'idle' ? 5 : 6;
  const preY = demoPhase === 'step2' || demoPhase === 'done' ? 6 : '?';
  const postY = demoPhase === 'idle' ? '?' : 5;
  const postX = demoPhase === 'step2' || demoPhase === 'done' ? 6 : 5;
  const isAnimatingDemo = demoPhase === 'step1' || demoPhase === 'step2';

  const currentQuestion = ROUND2_QUESTIONS[qIdx];

  return (
    <div dir="rtl" className="flex h-full min-h-0 flex-col gap-3">
      {/* Top Wooden Bar */}
      <div className="mc-panel-wood flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="mc-badge px-2.5 py-1 text-xs font-extrabold"
            style={{ backgroundColor: palette.grass, color: palette.crust }}
          >
            شباك تذاكر ++x و x++
          </span>
          {combo >= 2 && (
            <span
              className="mc-badge animate-letter-pop px-2.5 py-1 font-mono text-xs font-extrabold"
              style={{ backgroundColor: palette.yellow, color: palette.crust }}
            >
              {combo}x Combo
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span
            className="mc-badge px-2.5 py-1"
            style={{
              backgroundColor: stage === 1 ? palette.yellow : palette.grass,
              color: palette.crust,
            }}
          >
            {stage === 1 ? '1. شوفي الفرق بعينك' : '✓ 1. شوفي الفرق بعينك'}
          </span>
          <span
            className="mc-badge px-2.5 py-1"
            style={{
              backgroundColor:
                stage === 2
                  ? palette.sky
                  : stage === 'done'
                    ? palette.grass
                    : palette.crust,
              color: stage === 2 || stage === 'done' ? palette.crust : palette.text,
            }}
          >
            {stage === 'done'
              ? '✓ 2. خمّني الرقمين'
              : stage === 2
                ? `2. خمّني الرقمين (${qIdx + 1}/${ROUND2_QUESTIONS.length})`
                : '2. خمّني الرقمين'}
          </span>
        </div>
      </div>

      {/* Main Content Container */}
      <div
        ref={arenaRef}
        key={shakeKey}
        className={`mc-panel relative flex min-h-0 flex-1 flex-col justify-between overflow-y-auto p-4 sm:p-5 ${
          shakeKey > 0 && feedback?.type === 'error' ? 'animate-shake' : ''
        }`}
      >
        {/* Green Success Sparks */}
        {sparks.map((s) => (
          <span
            key={s.id}
            className="spark-particle"
            style={{
              left: `${s.x}px`,
              top: `${s.y}px`,
              '--tx': s.tx,
              '--ty': s.ty,
              backgroundColor: palette.green,
            }}
          />
        ))}

        {/* ================= STAGE 1: Visual Side-by-Side Comparison ================= */}
        {stage === 1 && (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="text-center">
              <h2 className="text-base font-black sm:text-lg" style={{ color: palette.text }}>
                المرحلة 1 — شوفي الفرق بعينك
              </h2>
              <p className="mt-1 text-xs font-semibold sm:text-sm" style={{ color: palette.subtext }}>
                البطاقتين بيبدؤوا بنفس الرقم <code dir="ltr" className="whitespace-nowrap font-mono" style={{ color: palette.yellow }}>x = 5</code>.. شوفي مين بيتنفّذ الأول!
              </p>
            </div>

            {/* Two Side-by-Side Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* RIGHT CARD (in RTL): Pre (++x) */}
              <div
                className="mc-panel-stone flex flex-col justify-between gap-3 p-4"
                style={{ borderColor: palette.yellow }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="mc-badge px-2.5 py-1 text-xs font-extrabold"
                    style={{ backgroundColor: palette.yellow, color: palette.crust }}
                  >
                    Pre (قبل): ++x
                  </span>
                  <span className="text-xs font-bold" style={{ color: palette.yellow }}>
                    يزوّد الأول
                  </span>
                </div>

                {/* Code Box (nowrap so ; never wraps) */}
                <div
                  dir="ltr"
                  className="mc-slot space-y-1 px-3.5 py-3 text-center font-mono text-sm font-bold sm:text-base"
                >
                  <div className="whitespace-nowrap" style={{ color: palette.subtext }}>
                    int x = 5;
                  </div>
                  <div className="whitespace-nowrap" style={{ color: palette.yellow }}>
                    int y = ++x;
                  </div>
                </div>

                {/* Live x -> y Transfer Visual */}
                <div className="mc-slot flex items-center justify-center gap-3 px-3 py-3">
                  <div
                    key={`pre-x-${preX}-${demoPhase}`}
                    className={`mc-panel px-3.5 py-2 text-center ${
                      demoPhase === 'step1' ? 'animate-letter-pop ring-2 ring-yellow-300' : ''
                    }`}
                    style={{
                      backgroundColor: palette.crust,
                      borderColor: palette.yellow,
                    }}
                  >
                    <span className="block font-mono text-[11px] font-bold" style={{ color: palette.subtext }}>
                      x
                    </span>
                    <span dir="ltr" className="font-mono text-2xl font-black" style={{ color: palette.yellow }}>
                      {preX}
                    </span>
                  </div>

                  <span
                    dir="ltr"
                    className={`font-mono text-xl font-black transition-all duration-300 ${
                      demoPhase === 'step2' || demoPhase === 'done'
                        ? 'scale-125 opacity-100'
                        : 'opacity-25'
                    }`}
                    style={{ color: palette.green }}
                  >
                    → 6 →
                  </span>

                  <div
                    key={`pre-y-${preY}-${demoPhase}`}
                    className={`mc-panel px-3.5 py-2 text-center ${
                      demoPhase === 'step2' ? 'animate-letter-pop ring-2 ring-green-400' : ''
                    }`}
                    style={{
                      backgroundColor: palette.crust,
                      borderColor: preY === 6 ? palette.green : palette.darkStone,
                    }}
                  >
                    <span className="block font-mono text-[11px] font-bold" style={{ color: palette.subtext }}>
                      y
                    </span>
                    <span
                      dir="ltr"
                      className="font-mono text-2xl font-black"
                      style={{ color: preY === 6 ? palette.green : palette.text }}
                    >
                      {preY}
                    </span>
                  </div>
                </div>

                {/* Single Glowing Step Explanation Line */}
                <div
                  className="mc-slot min-h-[2.75rem] flex items-center justify-center px-3 py-2 text-center text-xs font-extrabold"
                  style={{
                    borderColor:
                      demoPhase === 'step1'
                        ? palette.yellow
                        : demoPhase === 'step2' || demoPhase === 'done'
                          ? palette.green
                          : palette.crust,
                    color:
                      demoPhase === 'step1'
                        ? palette.yellow
                        : demoPhase === 'step2' || demoPhase === 'done'
                          ? palette.green
                          : palette.subtext,
                  }}
                >
                  {demoPhase === 'idle' && 'اضغطي تشغيل وشوفي مين هيحصل الأول'}
                  {demoPhase === 'step1' && 'الخطوة 1: زودنا x الأول (5 ← 6)'}
                  {demoPhase === 'step2' && 'الخطوة 2: أدينا الجديدة لـ y (6)'}
                  {demoPhase === 'done' && (
                    <span dir="ltr" className="whitespace-nowrap font-mono">
                      النتيجة: y = 6 ، x = 6
                    </span>
                  )}
                </div>
              </div>

              {/* LEFT CARD (in RTL): Post (x++) */}
              <div
                className="mc-panel-stone flex flex-col justify-between gap-3 p-4"
                style={{ borderColor: palette.sky }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="mc-badge px-2.5 py-1 text-xs font-extrabold"
                    style={{ backgroundColor: palette.sky, color: palette.crust }}
                  >
                    Post (بعد): x++
                  </span>
                  <span className="text-xs font-bold" style={{ color: palette.sky }}>
                    يدي القديم الأول
                  </span>
                </div>

                {/* Code Box (nowrap so ; never wraps) */}
                <div
                  dir="ltr"
                  className="mc-slot space-y-1 px-3.5 py-3 text-center font-mono text-sm font-bold sm:text-base"
                >
                  <div className="whitespace-nowrap" style={{ color: palette.subtext }}>
                    int x = 5;
                  </div>
                  <div className="whitespace-nowrap" style={{ color: palette.sky }}>
                    int y = x++;
                  </div>
                </div>

                {/* Live x -> y Transfer Visual */}
                <div className="mc-slot flex items-center justify-center gap-3 px-3 py-3">
                  <div
                    key={`post-x-${postX}-${demoPhase}`}
                    className={`mc-panel px-3.5 py-2 text-center ${
                      demoPhase === 'step2' ? 'animate-letter-pop ring-2 ring-sky-300' : ''
                    }`}
                    style={{
                      backgroundColor: palette.crust,
                      borderColor: palette.sky,
                    }}
                  >
                    <span className="block font-mono text-[11px] font-bold" style={{ color: palette.subtext }}>
                      x
                    </span>
                    <span dir="ltr" className="font-mono text-2xl font-black" style={{ color: palette.sky }}>
                      {postX}
                    </span>
                  </div>

                  <span
                    dir="ltr"
                    className={`font-mono text-xl font-black transition-all duration-300 ${
                      demoPhase !== 'idle' ? 'scale-125 opacity-100' : 'opacity-25'
                    }`}
                    style={{ color: palette.green }}
                  >
                    → 5 →
                  </span>

                  <div
                    key={`post-y-${postY}-${demoPhase}`}
                    className={`mc-panel px-3.5 py-2 text-center ${
                      demoPhase === 'step1' ? 'animate-letter-pop ring-2 ring-green-400' : ''
                    }`}
                    style={{
                      backgroundColor: palette.crust,
                      borderColor: postY === 5 ? palette.green : palette.darkStone,
                    }}
                  >
                    <span className="block font-mono text-[11px] font-bold" style={{ color: palette.subtext }}>
                      y
                    </span>
                    <span
                      dir="ltr"
                      className="font-mono text-2xl font-black"
                      style={{ color: postY === 5 ? palette.green : palette.text }}
                    >
                      {postY}
                    </span>
                  </div>
                </div>

                {/* Single Glowing Step Explanation Line */}
                <div
                  className="mc-slot min-h-[2.75rem] flex items-center justify-center px-3 py-2 text-center text-xs font-extrabold"
                  style={{
                    borderColor:
                      demoPhase === 'step1'
                        ? palette.sky
                        : demoPhase === 'step2' || demoPhase === 'done'
                          ? palette.green
                          : palette.crust,
                    color:
                      demoPhase === 'step1'
                        ? palette.sky
                        : demoPhase === 'step2' || demoPhase === 'done'
                          ? palette.green
                          : palette.subtext,
                  }}
                >
                  {demoPhase === 'idle' && 'اضغطي تشغيل وشوفي مين هيحصل الأول'}
                  {demoPhase === 'step1' && 'الخطوة 1: أدينا القديمة لـ y الأول (5)'}
                  {demoPhase === 'step2' && 'الخطوة 2: وبعدين زودنا x (5 ← 6)'}
                  {demoPhase === 'done' && (
                    <span dir="ltr" className="whitespace-nowrap font-mono">
                      النتيجة: y = 5 ، x = 6
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Stage 1 Bottom Action Bar */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              {demoPhase !== 'done' ? (
                <button
                  type="button"
                  disabled={isAnimatingDemo}
                  onClick={runVisualDemo}
                  className="mc-btn mc-btn-grass cursor-pointer px-7 py-3.5 text-sm font-black disabled:opacity-65"
                >
                  {isAnimatingDemo ? 'جاري التشغيل خطوة بخطوة...' : '▶ شغّل الاتنين وشوفي الفرق'}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={runVisualDemo}
                    className="mc-btn mc-btn-stone cursor-pointer px-5 py-3 text-sm font-bold"
                  >
                    🔄 شغّل تاني
                  </button>
                  <button
                    type="button"
                    onClick={handleGoToStage2}
                    className="mc-btn mc-btn-grass cursor-pointer px-6 py-3 text-sm font-black"
                  >
                    فهمت الفرق! يلا أجرّب بنفسي ←
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* ================= STAGE 2: Guess Both Numbers (4 Rounds) ================= */}
        {stage === 2 && (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-black sm:text-lg" style={{ color: palette.text }}>
                  المرحلة 2 — خمّني الرقمين
                </h2>
                <p className="mt-0.5 text-xs font-semibold" style={{ color: palette.subtext }}>
                  اقري الكود من الشمال لليمين واختاري قيمة y وقيمة x النهائية.
                </p>
              </div>
              <span
                className="mc-slot px-3 py-1.5 font-mono text-xs font-extrabold"
                style={{ color: palette.yellow }}
              >
                جولة {qIdx + 1} / {ROUND2_QUESTIONS.length}
              </span>
            </div>

            {/* Big Crisp Code Display (never wraps ;) */}
            <div
              className="mc-panel-stone mx-auto w-full max-w-xl p-4 text-center"
              style={{ borderColor: palette.yellow }}
            >
              <div
                dir="ltr"
                className="mc-slot inline-block w-full space-y-1.5 px-5 py-3.5 font-mono text-lg font-black sm:text-2xl"
              >
                <div className="whitespace-nowrap" style={{ color: palette.sky }}>
                  {currentQuestion.initLine}
                </div>
                <div className="whitespace-nowrap" style={{ color: palette.yellow }}>
                  {currentQuestion.exprLine}
                </div>
              </div>
            </div>

            {/* Two Direct Questions with Clear Number Buttons */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Question 1: y */}
              <div className="mc-slot space-y-2.5 p-3.5 text-center">
                <p className="text-sm font-extrabold" style={{ color: palette.text }}>
                  <code dir="ltr" className="whitespace-nowrap font-mono" style={{ color: palette.sky }}>
                    y
                  </code>{' '}
                  هتاخد كام؟
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {NUMBER_CHOICES.map((num) => {
                    const isPicked = selectedY === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        disabled={isAdvancing}
                        onClick={() => setSelectedY(num)}
                        className="mc-btn cursor-pointer py-2.5 font-mono text-lg font-black transition disabled:opacity-60"
                        style={{
                          backgroundColor: isPicked ? palette.yellow : palette.base,
                          borderColor: isPicked ? palette.yellow : palette.darkStone,
                          color: isPicked ? palette.crust : palette.text,
                        }}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Question 2: x */}
              <div className="mc-slot space-y-2.5 p-3.5 text-center">
                <p className="text-sm font-extrabold" style={{ color: palette.text }}>
                  <code dir="ltr" className="whitespace-nowrap font-mono" style={{ color: palette.yellow }}>
                    x
                  </code>{' '}
                  هتبقى كام في الآخر؟
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {NUMBER_CHOICES.map((num) => {
                    const isPicked = selectedX === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        disabled={isAdvancing}
                        onClick={() => setSelectedX(num)}
                        className="mc-btn cursor-pointer py-2.5 font-mono text-lg font-black transition disabled:opacity-60"
                        style={{
                          backgroundColor: isPicked ? palette.sky : palette.base,
                          borderColor: isPicked ? palette.sky : palette.darkStone,
                          color: isPicked ? palette.crust : palette.text,
                        }}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Feedback Banner */}
            {feedback && (
              <div
                className="mc-slot p-3 text-center text-xs font-extrabold sm:text-sm"
                style={{
                  borderColor: feedback.type === 'success' ? palette.green : palette.red,
                  color: feedback.type === 'success' ? palette.green : palette.yellow,
                }}
              >
                {feedback.text}
              </div>
            )}

            {/* Confirm Answer Button */}
            <div className="flex justify-center">
              <button
                type="button"
                disabled={isAdvancing || selectedY === null || selectedX === null}
                onClick={handleConfirmAnswer}
                className="mc-btn mc-btn-grass cursor-pointer px-8 py-3 text-sm font-black disabled:cursor-not-allowed disabled:opacity-45"
              >
                تأكيد الإجابة ✓
              </button>
            </div>
          </div>
        )}

        {/* ================= DONE SCREEN + STICKY GREEN FOOTER ================= */}
        {stage === 'done' && (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="mc-slot my-auto space-y-4 p-6 text-center">
              <span
                className="mc-badge inline-block px-4 py-1.5 text-sm font-black"
                style={{ backgroundColor: palette.grass, color: palette.crust }}
              >
                ✓ خلصتي الـ 4 جولات بنجاح!
              </span>

              <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-extrabold">
                <span
                  className="mc-panel-stone px-3.5 py-2"
                  style={{ color: palette.yellow }}
                >
                  أعلى Combo: {combo}x
                </span>
                <span
                  className="mc-panel-stone px-3.5 py-2"
                  style={{ color: palette.green }}
                >
                  المكافأة: +80 XP
                </span>
              </div>

              <p className="text-sm font-semibold leading-relaxed" style={{ color: palette.text }}>
                فهمتي الفرق بين{' '}
                <code dir="ltr" className="whitespace-nowrap font-mono" style={{ color: palette.yellow }}>
                  ++x
                </code>{' '}
                و{' '}
                <code dir="ltr" className="whitespace-nowrap font-mono" style={{ color: palette.sky }}>
                  x++
                </code>{' '}
                بوضوح تام! دلوقتي يلا نكتبهم بإيدينا في تحدي الكود.
              </p>
            </div>

            {/* Sticky Green Footer CTA */}
            <div
              className="mc-panel-grass sticky bottom-0 flex flex-wrap items-center justify-between gap-3 p-3.5"
            >
              <span className="text-xs font-extrabold sm:text-sm" style={{ color: palette.text }}>
                جاهزة تطبّقي في{' '}
                <code dir="ltr" className="whitespace-nowrap font-mono" style={{ color: palette.yellow }}>
                  TicketMachine.java
                </code>
                ؟
              </span>
              <button
                type="button"
                onClick={onComplete}
                className="mc-btn mc-btn-grass cursor-pointer px-6 py-2.5 text-sm font-black"
              >
                يلا على تحدي الكود (+80 XP) ←
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
