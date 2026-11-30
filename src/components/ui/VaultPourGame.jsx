import { useCallback, useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';
import {
  playKeyError,
  playKeyHit,
  playStageClear,
  playWordComplete,
} from '../../utils/soundEngine';

const STAGE2_BARS = [
  {
    id: 'bar1',
    code: 'double d = 9;',
    options: ['9.0', '9', 'Error'],
    answer: '9.0',
    hint: 'الكوباية int جوه جردل double بتاخد .0 أوتوماتيك!',
  },
  {
    id: 'bar2',
    code: 'int whole = (int) 9.99;',
    options: ['9', '10', '9.9'],
    answer: '9',
    hint: 'مقص (int) بيقص القروش ويرميها مش بيقرّب!',
  },
  {
    id: 'bar3',
    code: 'int neg = (int) -4.9;',
    options: ['-4', '-5', '4'],
    answer: '-4',
    hint: 'المقص بيقطع الكسر باتجاه الصفر، فـ -4.9 تبقى -4!',
  },
  {
    id: 'bar4',
    code: 'double r = (double) 5 / 2;',
    options: ['2.5', '2.0', '2'],
    answer: '2.5',
    hint: '(double) لازقة في 5 الأول فبتحوّلها 5.0 ثم تقسم!',
  },
  {
    id: 'bar5',
    code: 'double r = (double) (5 / 2);',
    options: ['2.0', '2.5', '3.0'],
    answer: '2.0',
    hint: 'القوس (5 / 2) بيتحسب أعداد صحيحة الأول = 2 ثم .0!',
  },
];

export default function VaultPourGame({ onComplete }) {
  const combo = useGameStore((state) => state.combo);
  const incrementCombo = useGameStore((state) => state.incrementCombo);
  const resetCombo = useGameStore((state) => state.resetCombo);
  const triggerUserTyping = useGameStore((state) => state.triggerUserTyping);
  const setMentorState = useGameStore((state) => state.setMentorState);

  const [stage, setStage] = useState(1); // 1 | 2 | 'done'

  // Stage 1: Interactive Vessels
  const [expADone, setExpADone] = useState(false);
  const [expBState, setExpBState] = useState('idle'); // 'idle' | 'blocked' | 'trimmed'
  const [laserCutting, setLaserCutting] = useState(false);

  // Stage 2: 5 Gold Bars Inspection
  const [barIdx, setBarIdx] = useState(0);
  const [barApproved, setBarApproved] = useState(false);
  const [vaultFillPct, setVaultFillPct] = useState(0);
  const [feedback, setFeedback] = useState(null);

  // Dopamine FX
  const [floatingXp, setFloatingXp] = useState(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [sparks, setSparks] = useState([]);
  const [isLocked, setIsLocked] = useState(false);

  const arenaRef = useRef(null);
  const timersRef = useRef([]);
  const fxIdRef = useRef(0);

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

  const spawnSparks = useCallback(
    (color = palette.yellow) => {
      if (!arenaRef.current) return;
      const rect = arenaRef.current.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;

      const batch = Array.from({ length: 10 }).map((_, idx) => {
        fxIdRef.current += 1;
        const angle = (Math.PI * 2 * idx) / 10;
        const dist = 40 + Math.random() * 28;
        return {
          id: fxIdRef.current,
          x: cx,
          y: cy,
          tx: `${Math.round(Math.cos(angle) * dist)}px`,
          ty: `${Math.round(Math.sin(angle) * dist)}px`,
          color,
        };
      });

      setSparks((prev) => [...prev, ...batch]);
      scheduleTimeout(() => {
        const ids = new Set(batch.map((s) => s.id));
        setSparks((prev) => prev.filter((s) => !ids.has(s.id)));
      }, 480);
    },
    [scheduleTimeout]
  );

  const triggerFloatingXp = useCallback(
    (label) => {
      fxIdRef.current += 1;
      const id = fxIdRef.current;
      setFloatingXp({ id, label });
      scheduleTimeout(() => {
        setFloatingXp((prev) => (prev?.id === id ? null : prev));
      }, 950);
    },
    [scheduleTimeout]
  );

  // Stage 1 — Experiment A: Widening
  const handleExperimentA = () => {
    if (expADone) return;
    setExpADone(true);
    playWordComplete();
    incrementCombo();
    triggerUserTyping();
    setMentorState('happy');
    spawnSparks(palette.green);
    triggerFloatingXp('+15 XP');
    setFeedback({
      type: 'success',
      text: 'أوتوماتيك وآمن! الكوباية 7 اتصبّت في الجردل وبقت 7.0 بدون أي خسارة.',
    });
  };

  // Stage 1 — Experiment B Step 1: Blocked without (int)
  const handleExperimentBBlocked = () => {
    if (expBState !== 'idle') return;
    playKeyError();
    setMentorState('hint');
    setShakeKey((prev) => prev + 1);
    setExpBState('blocked');
    setFeedback({
      type: 'error',
      text: '🚫 Compile Error! الجردل (9.99) أكبر من الكوباية (int).. وقّعي إقرار (int) الأول!',
    });
  };

  // Stage 1 — Experiment B Step 2: Laser Scissor (int)
  const handleExperimentBTrim = () => {
    if (expBState !== 'blocked' || laserCutting) return;
    setLaserCutting(true);
    playStageClear();
    incrementCombo();
    triggerUserTyping();
    setMentorState('happy');
    spawnSparks(palette.yellow);
    triggerFloatingXp('+15 XP');

    scheduleTimeout(() => {
      setLaserCutting(false);
      setExpBState('trimmed');
      setFeedback({
        type: 'success',
        text: 'قص مش تقريب! مقص (int) قطع .99 ورمى القروش، ودخلت 9 سليمة جوه الكوباية!',
      });
    }, 650);
  };

  const handleStartStage2 = () => {
    clearScheduledTimers();
    setStage(2);
    setBarIdx(0);
    setBarApproved(false);
    setVaultFillPct(0);
    setFeedback(null);
    setIsLocked(false);
    setMentorState('idle');
  };

  // Stage 2 — Gold Bar Choice
  const handleStage2Choice = (chosen) => {
    if (isLocked || stage !== 2) return;
    const currentBar = STAGE2_BARS[barIdx];

    if (chosen === currentBar.answer) {
      setIsLocked(true);
      setBarApproved(true);
      const nextCombo = combo + 1;
      playKeyHit(nextCombo);
      incrementCombo();
      triggerUserTyping();
      setMentorState('happy');
      spawnSparks(palette.yellow);
      triggerFloatingXp('+20 XP');

      const nextPct = Math.min(100, (barIdx + 1) * 20);
      setVaultFillPct(nextPct);
      setFeedback({
        type: 'success',
        text: 'APPROVED ✓ سبيكة مظبوطة 100%!',
      });

      scheduleTimeout(() => {
        setFeedback(null);
        setBarApproved(false);
        setIsLocked(false);

        if (barIdx + 1 < STAGE2_BARS.length) {
          setBarIdx((prev) => prev + 1);
          setMentorState('idle');
        } else {
          playStageClear();
          setStage('done');
        }
      }, 950);
      return;
    }

    playKeyError();
    resetCombo();
    setMentorState('hint');
    setShakeKey((prev) => prev + 1);
    setFeedback({
      type: 'error',
      text: `Eng. Mohamed: ${currentBar.hint}`,
    });
  };

  const stage1Complete = expADone && expBState === 'trimmed';
  const currentBar = STAGE2_BARS[barIdx];

  return (
    <div dir="rtl" className="flex h-full min-h-0 flex-col gap-3">
      {/* 1. TOP DOPAMINE HUD */}
      <div className="mc-panel-wood shrink-0 space-y-2 px-4 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="mc-badge px-2.5 py-1 text-xs font-extrabold"
              style={{ backgroundColor: palette.yellow, color: palette.crust }}
            >
              خزنة الذهب 🪙 {vaultFillPct}%
            </span>
            <span
              className="mc-badge px-2.5 py-1 text-xs font-bold"
              style={{ backgroundColor: palette.water, color: palette.crust }}
            >
              {stage === 1
                ? 'المرحلة 1: جرّبي الصبّ'
                : stage === 2
                  ? `المرحلة 2: خط التفتيش (${barIdx + 1}/${STAGE2_BARS.length})`
                  : '✓ الخزنة مكتملة 100%'}
            </span>
          </div>

          <span
            key={`combo-${combo}`}
            className={`mc-badge px-2.5 py-1 font-mono text-xs font-extrabold ${
              combo > 0 ? 'animate-letter-pop' : ''
            }`}
            style={{
              backgroundColor: combo >= 2 ? palette.yellow : palette.crust,
              color: combo >= 2 ? palette.crust : palette.text,
            }}
          >
            🔥 Combo {combo}x
          </span>
        </div>

        {/* Glowing Gold Vault Progress Track */}
        <div className="mc-progress-track h-3 w-full overflow-hidden">
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${stage === 1 ? (expADone ? 50 : 0) + (expBState === 'trimmed' ? 50 : 0) : vaultFillPct}%`,
              background: `linear-gradient(90deg, ${palette.yellow}, ${palette.green})`,
              boxShadow: `0 0 12px ${palette.yellow}`,
            }}
          />
        </div>
      </div>

      {/* 2. CENTER INTERACTIVE GOLD STAGE */}
      <div
        ref={arenaRef}
        key={shakeKey}
        className={`mc-panel relative flex min-h-0 flex-1 flex-col justify-between overflow-y-auto p-4 sm:p-5 ${
          shakeKey > 0 && feedback?.type === 'error' ? 'animate-shake' : ''
        }`}
        style={{
          backgroundColor: palette.base,
          borderColor: palette.border,
          boxShadow: `inset 0 0 24px rgba(244, 114, 182, 0.12), 4px 4px 0 ${palette.crust}`,
        }}
      >
        {/* Sparks Burst */}
        {sparks.map((s) => (
          <span
            key={s.id}
            className="spark-particle"
            style={{
              left: `${s.x}px`,
              top: `${s.y}px`,
              '--tx': s.tx,
              '--ty': s.ty,
              backgroundColor: s.color,
            }}
          />
        ))}

        {/* Floating +XP Pop */}
        {floatingXp && (
          <div
            key={floatingXp.id}
            dir="ltr"
            className="animate-letter-pop pointer-events-none absolute left-1/2 top-4 z-20 -translate-x-1/2"
          >
            <span
              className="mc-badge px-3 py-1 font-mono text-sm font-black shadow-lg"
              style={{ backgroundColor: palette.green, color: palette.crust }}
            >
              {floatingXp.label}
            </span>
          </div>
        )}

        {/* ================= STAGE 1: Interactive Pouring & Penny Scissor ================= */}
        {stage === 1 && (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="text-center">
              <h2 className="text-base font-black sm:text-lg" style={{ color: palette.text }}>
                المرحلة 1 — جرّبي الصبّ والمقص بإيدك
              </h2>
              <p className="mt-1 text-xs font-semibold" style={{ color: palette.subtext }}>
                شوفي الفرق بين الصبّ من الصغير للكبير ومن الكبير للصغير!
              </p>
            </div>

            {/* Two Stylish Vessels Side-by-Side */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* RIGHT (in RTL): Small Blue Cup (int) */}
              <div
                className="mc-panel-stone flex flex-col items-center justify-between gap-3 p-4 text-center"
                style={{
                  borderColor: expBState === 'blocked' ? palette.red : palette.sky,
                }}
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className="mc-badge px-2.5 py-0.5 text-xs font-extrabold"
                    style={{ backgroundColor: palette.sky, color: palette.crust }}
                  >
                    🥛 كوباية صغيرة (int)
                  </span>
                  <span className="text-xs font-bold" style={{ color: palette.subtext }}>
                    أعداد صحيحة بس
                  </span>
                </div>

                {/* SVG Cup Illustration */}
                <div className="relative flex h-32 w-28 flex-col items-center justify-end overflow-hidden border-4 border-t-0 bg-[#16111C]"
                  style={{ borderColor: palette.sky }}
                >
                  {/* Golden Liquid */}
                  <div
                    className="w-full transition-all duration-500"
                    style={{
                      height: expBState === 'trimmed' ? '78%' : '58%',
                      background: `linear-gradient(180deg, ${palette.yellow}, #C78C1B)`,
                    }}
                  />
                  {/* Displayed Number inside Cup */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      dir="ltr"
                      className="font-mono text-3xl font-black drop-shadow"
                      style={{ color: palette.text, textShadow: '0 2px 4px rgba(0,0,0,0.9)' }}
                    >
                      {expBState === 'trimmed' ? '9' : '7'}
                    </span>
                    {expBState === 'trimmed' && (
                      <span
                        className="mc-badge animate-letter-pop mt-1 px-2 py-0.5 text-[10px] font-black"
                        style={{ backgroundColor: palette.green, color: palette.crust }}
                      >
                        ✅ 9.99 ➔ 9
                      </span>
                    )}
                  </div>
                </div>

                {/* Laser Scissor Animation Visual */}
                {expBState === 'blocked' && (
                  <div className="mc-slot w-full p-2 text-center">
                    <div dir="ltr" className="flex items-center justify-center gap-1 font-mono text-lg font-black">
                      <span style={{ color: palette.yellow }}>9</span>
                      <span style={{ color: palette.red }}>{laserCutting ? '✂️' : '|'}</span>
                      <span
                        className={`transition-all duration-500 ${
                          laserCutting ? 'translate-y-4 opacity-0' : 'opacity-100'
                        }`}
                        style={{ color: palette.red }}
                      >
                        .99
                      </span>
                    </div>
                  </div>
                )}

                {expBState === 'trimmed' && (
                  <div
                    className="mc-slot w-full px-2.5 py-1.5 text-center"
                    style={{ borderColor: palette.green }}
                  >
                    <code dir="ltr" className="whitespace-nowrap font-mono text-xs font-bold" style={{ color: palette.green }}>
                      int whole = (int) 9.99;
                    </code>
                  </div>
                )}
              </div>

              {/* LEFT (in RTL): Wide Purple/Gold Bucket (double) */}
              <div
                className="mc-panel-stone flex flex-col items-center justify-between gap-3 p-4 text-center"
                style={{ borderColor: palette.yellow }}
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className="mc-badge px-2.5 py-0.5 text-xs font-extrabold"
                    style={{ backgroundColor: palette.yellow, color: palette.crust }}
                  >
                    🪣 جردل كبير (double)
                  </span>
                  <span className="text-xs font-bold" style={{ color: palette.yellow }}>
                    يشيل الكسور
                  </span>
                </div>

                {/* Wide SVG/CSS Bucket Illustration */}
                <div
                  className="relative flex h-32 w-44 flex-col items-center justify-end overflow-hidden border-4 border-t-0 bg-[#21192B]"
                  style={{ borderColor: palette.pink }}
                >
                  {/* Golden Liquid rises smoothly on Experiment A */}
                  <div
                    className="w-full transition-all duration-700"
                    style={{
                      height: expADone ? '82%' : '38%',
                      background: `linear-gradient(180deg, #FFE07D, #C78C1B)`,
                    }}
                  />
                  {/* Bubbles */}
                  {expADone && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-around text-xs opacity-85">
                      <span className="animate-bounce">🫧</span>
                      <span className="animate-pulse">✨</span>
                      <span className="animate-bounce">🫧</span>
                    </div>
                  )}

                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      dir="ltr"
                      className="font-mono text-3xl font-black"
                      style={{ color: palette.text, textShadow: '0 2px 4px rgba(0,0,0,0.9)' }}
                    >
                      {expADone ? '7.0' : '9.99'}
                    </span>
                    {expADone && (
                      <span
                        className="mc-badge animate-letter-pop mt-1 px-2 py-0.5 text-[10px] font-black"
                        style={{ backgroundColor: palette.green, color: palette.crust }}
                      >
                        ✅ أوتوماتيك (Zero Loss)
                      </span>
                    )}
                  </div>
                </div>

                {expADone && (
                  <div
                    className="mc-slot w-full px-2.5 py-1.5 text-center"
                    style={{ borderColor: palette.green }}
                  >
                    <code dir="ltr" className="whitespace-nowrap font-mono text-xs font-bold" style={{ color: palette.green }}>
                      double d = 7;
                    </code>
                  </div>
                )}
              </div>
            </div>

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

            {/* 3. BOTTOM CONTROL BAR + STICKY FOOTER */}
            <div className="mt-auto shrink-0 space-y-2.5 border-t border-[#433054] pt-3">
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  disabled={expADone}
                  onClick={handleExperimentA}
                  className="mc-btn mc-btn-grass cursor-pointer px-4 py-3 text-xs font-black active:translate-y-1 disabled:cursor-default disabled:opacity-55 sm:text-sm"
                >
                  {expADone ? '✓ تمت تجربة التوسيع (7 ← 7.0)' : '🫗 صُبّي الكوباية (7) في الجردل (double)'}
                </button>

                {expBState === 'idle' && (
                  <button
                    type="button"
                    onClick={handleExperimentBBlocked}
                    className="mc-btn mc-btn-gold cursor-pointer px-4 py-3 text-xs font-black active:translate-y-1 sm:text-sm"
                  >
                    🫗 صُبّي الجردل (9.99) في الكوباية (int)
                  </button>
                )}

                {expBState === 'blocked' && (
                  <button
                    type="button"
                    disabled={laserCutting}
                    onClick={handleExperimentBTrim}
                    className="mc-btn mc-btn-gold animate-pulse cursor-pointer px-4 py-3 text-xs font-black ring-4 ring-yellow-300/75 active:translate-y-1 sm:text-sm"
                  >
                    ✂️ وقّعي إقرار (int) وقصّي القروش!
                  </button>
                )}

                {expBState === 'trimmed' && (
                  <span
                    className="mc-badge px-3.5 py-2.5 text-xs font-black"
                    style={{ backgroundColor: palette.green, color: palette.crust }}
                  >
                    ✅ قص مش تقريب! (9.99 ➔ 9)
                  </span>
                )}
              </div>

              {stage1Complete && (
                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    onClick={handleStartStage2}
                    className="mc-btn mc-btn-grass animate-letter-pop cursor-pointer px-6 py-3 text-sm font-black active:translate-y-1"
                  >
                    فهمت اللعبة! ابدئي خط تفتيش الخزنة 🔥 ←
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= STAGE 2: 5 Gold Bars Rapid Inspection ================= */}
        {stage === 2 && (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="text-center">
              <h2 className="text-base font-black sm:text-lg" style={{ color: palette.text }}>
                المرحلة 2 — خط تفتيش الخزنة السريع
              </h2>
              <p className="mt-1 text-xs font-semibold" style={{ color: palette.subtext }}>
                اختاري الناتج الصح لكل سبيكة ذهب بأقصى سرعة!
              </p>
            </div>

            {/* Sliding Glowing Gold Bar */}
            <div
              key={currentBar.id}
              className="mc-panel animate-letter-pop relative mx-auto w-full max-w-xl p-6 text-center"
              style={{
                background: 'linear-gradient(135deg, #4B3814 0%, #2B210B 100%)',
                borderColor: barApproved ? palette.green : palette.yellow,
                boxShadow: `0 0 26px ${barApproved ? palette.green : palette.yellow}44, 4px 4px 0 ${palette.crust}`,
              }}
            >
              <span
                className="mc-badge mb-3 inline-block px-3 py-0.5 font-mono text-[11px] font-black"
                style={{ backgroundColor: palette.yellow, color: palette.crust }}
              >
                سبيكة رقم {barIdx + 1} من {STAGE2_BARS.length}
              </span>

              <div className="mc-slot px-4 py-4">
                <code
                  dir="ltr"
                  className="whitespace-nowrap font-mono text-lg font-black sm:text-2xl"
                  style={{ color: palette.text }}
                >
                  {currentBar.code}
                </code>
              </div>

              {barApproved && (
                <div className="animate-letter-pop mt-3">
                  <span
                    dir="ltr"
                    className="mc-badge px-4 py-1 font-mono text-sm font-black"
                    style={{ backgroundColor: palette.green, color: palette.crust }}
                  >
                    APPROVED ✓
                  </span>
                </div>
              )}
            </div>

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

            {/* 3 Big High-Contrast 3D Choice Buttons */}
            <div className="mt-auto shrink-0 border-t border-[#433054] pt-3">
              <div className="mx-auto grid max-w-xl grid-cols-3 gap-3">
                {currentBar.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={isLocked}
                    onClick={() => handleStage2Choice(opt)}
                    dir="ltr"
                    className="mc-btn mc-btn-gold cursor-pointer py-3.5 font-mono text-base font-black active:translate-y-1 disabled:opacity-60 sm:text-lg"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= DONE SCREEN + STICKY GREEN FOOTER ================= */}
        {stage === 'done' && (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="mc-slot my-auto space-y-4 p-6 text-center">
              <span
                className="mc-badge inline-block px-4 py-1.5 text-sm font-black"
                style={{ backgroundColor: palette.yellow, color: palette.crust }}
              >
                🏆 خزنة طلعت جاهزة للتفتيش!
              </span>

              <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-extrabold">
                <span className="mc-panel-stone px-3.5 py-2" style={{ color: palette.yellow }}>
                  🔥 أعلى Combo: {combo}x
                </span>
                <span className="mc-panel-stone px-3.5 py-2" style={{ color: palette.green }}>
                  المكافأة: +90 XP
                </span>
              </div>

              <p className="text-sm font-semibold leading-relaxed" style={{ color: palette.text }}>
                فهمتي التوسيع التلقائي ومقص{' '}
                <code dir="ltr" className="whitespace-nowrap font-mono" style={{ color: palette.yellow }}>
                  (int)
                </code>{' '}
                وأولوية{' '}
                <code dir="ltr" className="whitespace-nowrap font-mono" style={{ color: palette.sky }}>
                  (double)
                </code>{' '}
                100%! يلا نكتبهم في محرر الكود.
              </p>
            </div>

            {/* Sticky Green Footer CTA */}
            <div className="mc-panel-grass sticky bottom-0 mt-auto flex shrink-0 flex-wrap items-center justify-between gap-3 border-t pt-3 p-3.5">
              <span className="text-xs font-extrabold sm:text-sm" style={{ color: palette.text }}>
                جاهزة تحلّي{' '}
                <code dir="ltr" className="whitespace-nowrap font-mono" style={{ color: palette.yellow }}>
                  VaultConverter.java
                </code>
                ؟
              </span>
              <button
                type="button"
                onClick={onComplete}
                className="mc-btn mc-btn-grass cursor-pointer px-6 py-2.5 text-sm font-black active:translate-y-1"
              >
                يلا على تحدي الكود (+90 XP) ←
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
