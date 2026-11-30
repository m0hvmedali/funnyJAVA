import { useCallback, useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';
import {
  playKeyError,
  playKeyHit,
  playStageClear,
  playWordComplete,
} from '../../utils/soundEngine';

const TOWER_LANDMARKS = [
  { floor: 97, label: "'a'", pct: 86 },
  { floor: 67, label: "'C'", pct: 62 },
  { floor: 66, label: "'B'", pct: 54 },
  { floor: 65, label: "'A'", pct: 46 },
  { floor: 48, label: "'0'", pct: 26 },
  { floor: 32, label: "' '", pct: 12 },
];

const STAGE2_LOCKS = [
  {
    id: 'lock1',
    title: 'قفل التشفير (Shift)',
    code: "(char) ('A' + 2)",
    options: ["'C'", "'B'", '67'],
    answer: "'C'",
    targetFloor: 67,
    targetChar: "'C'",
    hint: "عدّي خطوتين بعد 'A' (65 + 2 = 67) ومعانا كارت (char)!",
  },
  {
    id: 'lock2',
    title: 'قفل الكبير والصغير (-32)',
    code: "(char) ('a' - 32)",
    options: ["'A'", "'b'", '65'],
    answer: "'A'",
    targetFloor: 65,
    targetChar: "'A'",
    hint: 'طرح 32 من السمول يرجّع الحرف كابيتال ومعانا كارت (char)!',
  },
  {
    id: 'lock3',
    title: "فخ الحرف الرقم ('7' - '0')",
    code: "int n = '7' - '0';",
    options: ['7', "'7'", '55'],
    answer: '7',
    targetFloor: 7,
    targetChar: 'int 7',
    hint: "طرح '0' من حرف رقم بيطلع القيمة الرقمية الحقيقية int!",
  },
  {
    id: 'lock4',
    title: 'فخ غياب الكارت',
    code: "int x = 'A' + 1;",
    options: ['66', "'B'", 'Error'],
    answer: '66',
    targetFloor: 66,
    targetChar: 'int 66',
    hint: "النوع هنا int ومن غير (char)، فيطلع رقم الدور 66!",
  },
  {
    id: 'lock5',
    title: 'قفل الزعيم (VIP التلقائي)',
    code: "char ch = 'A';  // لـ 'B' بدون (char)؟",
    options: ['ch++;', 'ch = ch + 1;', 'الاتنين Error'],
    answer: 'ch++;',
    targetFloor: 66,
    targetChar: "'B'",
    hint: 'ch++ معاها كارت VIP أوتوماتيك فبتشتغل لوحدها!',
  },
];

function getCabinBottomPct(floor) {
  if (floor >= 97) return 82;
  if (floor >= 67) return 60;
  if (floor === 66) return 52;
  if (floor === 65) return 44;
  if (floor >= 48) return 24;
  if (floor >= 32) return 10;
  return 4;
}

export default function AsciiElevatorGame({ onComplete }) {
  const combo = useGameStore((state) => state.combo);
  const incrementCombo = useGameStore((state) => state.incrementCombo);
  const resetCombo = useGameStore((state) => state.resetCombo);
  const triggerUserTyping = useGameStore((state) => state.triggerUserTyping);
  const setMentorState = useGameStore((state) => state.setMentorState);

  const [stage, setStage] = useState(1); // 1 | 2 | 'done'

  // Live Elevator State
  const [elevatorFloor, setElevatorFloor] = useState(65);
  const [elevatorChar, setElevatorChar] = useState("'A'");
  const [doorOpenFlash, setDoorOpenFlash] = useState(false);

  // Stage 1: Two VIP Experiments
  const [expADone, setExpADone] = useState(false);
  const [expBState, setExpBState] = useState('idle'); // 'idle' | 'blocked' | 'unlocked'

  // Stage 2: 5 Vault Locks
  const [lockIdx, setLockIdx] = useState(0);
  const [lockOpened, setLockOpened] = useState(false);
  const [vaultPct, setVaultPct] = useState(0);

  // Dopamine FX
  const [feedback, setFeedback] = useState(null);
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
        const dist = 38 + Math.random() * 28;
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

  const flashDoors = useCallback(() => {
    setDoorOpenFlash(true);
    scheduleTimeout(() => setDoorOpenFlash(false), 750);
  }, [scheduleTimeout]);

  // Stage 1 — Experiment A: Free char -> int
  const handleExpA = () => {
    if (expADone) return;
    setExpADone(true);
    setElevatorFloor(65);
    setElevatorChar('int 65');
    flashDoors();
    playWordComplete();
    incrementCombo();
    triggerUserTyping();
    setMentorState('happy');
    spawnSparks(palette.green);
    triggerFloatingXp('+15 XP');
    setFeedback({
      type: 'success',
      text: "✅ مجاني وتلقائي! ('A' = 65) — الحرف نزل لدور الرقم من غير أي Cast!",
    });
  };

  // Stage 1 — Experiment B Step 1: Blocked without (char)
  const handleExpBBlocked = () => {
    if (expBState !== 'idle') return;
    setElevatorFloor(97);
    setElevatorChar('int 97');
    playKeyError();
    setMentorState('hint');
    setShakeKey((prev) => prev + 1);
    setExpBState('blocked');
    setFeedback({
      type: 'error',
      text: '🚫 مقفول! الناتج int (97) مش char.. اسحبي كارت الـ VIP (char)!',
    });
  };

  // Stage 1 — Experiment B Step 2: VIP (char) Card
  const handleExpBUnlock = () => {
    if (expBState !== 'blocked') return;
    setExpBState('unlocked');
    setElevatorFloor(97);
    setElevatorChar("'a'");
    flashDoors();
    playStageClear();
    incrementCombo();
    triggerUserTyping();
    setMentorState('happy');
    spawnSparks(palette.yellow);
    triggerFloatingXp('+15 XP');
    setFeedback({
      type: 'success',
      text: "✅ +32 حوّلت الكبير لصغير! الباب اتفتح وطلع الحرف 'a'!",
    });
  };

  const handleStartStage2 = () => {
    clearScheduledTimers();
    setStage(2);
    setLockIdx(0);
    setLockOpened(false);
    setVaultPct(0);
    setElevatorFloor(65);
    setElevatorChar("'A'");
    setFeedback(null);
    setIsLocked(false);
    setMentorState('idle');
  };

  // Stage 2 — 5 Vault Locks
  const handleStage2Choice = (chosen) => {
    if (isLocked || stage !== 2) return;
    const currentLock = STAGE2_LOCKS[lockIdx];

    if (chosen === currentLock.answer) {
      setIsLocked(true);
      setLockOpened(true);
      setElevatorFloor(currentLock.targetFloor);
      setElevatorChar(currentLock.targetChar);
      flashDoors();

      const nextCombo = combo + 1;
      playKeyHit(nextCombo);
      incrementCombo();
      triggerUserTyping();
      setMentorState('happy');
      spawnSparks(palette.yellow);
      triggerFloatingXp('+20 XP');

      const nextPct = Math.min(100, (lockIdx + 1) * 20);
      setVaultPct(nextPct);
      setFeedback({
        type: 'success',
        text: `🔓 اتفتح القفل! الناتج ${currentLock.answer}`,
      });

      scheduleTimeout(() => {
        setFeedback(null);
        setLockOpened(false);
        setIsLocked(false);

        if (lockIdx + 1 < STAGE2_LOCKS.length) {
          setLockIdx((prev) => prev + 1);
          setMentorState('idle');
        } else {
          playStageClear();
          setStage('done');
        }
      }, 1000);
      return;
    }

    playKeyError();
    resetCombo();
    setMentorState('hint');
    setShakeKey((prev) => prev + 1);
    setFeedback({
      type: 'error',
      text: `Eng. Mohamed: ${currentLock.hint}`,
    });
  };

  const stage1Complete = expADone && expBState === 'unlocked';
  const currentLock = STAGE2_LOCKS[lockIdx];
  const cabinBottomPct = getCabinBottomPct(elevatorFloor);

  return (
    <div dir="rtl" className="flex h-full min-h-0 flex-col gap-3">
      {/* 1. DOPAMINE HUD */}
      <div className="mc-panel-wood shrink-0 space-y-2 px-4 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="mc-badge px-2.5 py-1 text-xs font-extrabold"
              style={{ backgroundColor: palette.sky, color: palette.crust }}
            >
              أقفال الخزنة 🔐 {vaultPct}%
            </span>
            <span
              className="mc-badge px-2.5 py-1 text-xs font-bold"
              style={{ backgroundColor: palette.yellow, color: palette.crust }}
            >
              {stage === 1
                ? 'المرحلة 1: جرّبي الأسانسير'
                : stage === 2
                  ? `المرحلة 2: القفل ${lockIdx + 1} من ${STAGE2_LOCKS.length}`
                  : '🔓 الخزنة اتفتحت 100%'}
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

        <div className="mc-progress-track h-3 w-full overflow-hidden">
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${stage === 1 ? (expADone ? 50 : 0) + (expBState === 'unlocked' ? 50 : 0) : vaultPct}%`,
              background: `linear-gradient(90deg, ${palette.sky}, ${palette.yellow})`,
              boxShadow: `0 0 12px ${palette.sky}`,
            }}
          />
        </div>
      </div>

      {/* 2. CENTER INTERACTIVE STAGE (2 Balanced Columns) */}
      <div
        ref={arenaRef}
        key={shakeKey}
        className={`mc-panel relative flex min-h-0 flex-1 flex-col justify-between overflow-y-auto p-4 ${
          shakeKey > 0 && feedback?.type === 'error' ? 'animate-shake' : ''
        }`}
      >
        {/* Sparks */}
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

        {/* Floating +XP */}
        {floatingXp && (
          <div
            key={floatingXp.id}
            dir="ltr"
            className="animate-letter-pop pointer-events-none absolute left-1/2 top-3 z-20 -translate-x-1/2"
          >
            <span
              className="mc-badge px-3 py-1 font-mono text-sm font-black shadow-lg"
              style={{ backgroundColor: palette.green, color: palette.crust }}
            >
              {floatingXp.label}
            </span>
          </div>
        )}

        <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
          {/* RIGHT COLUMN (in RTL): Live ASCII Elevator Tower */}
          <div className="flex flex-col justify-between gap-2.5 lg:col-span-5">
            {/* Top LED Display: Floor <-> Char */}
            <div
              className="mc-slot p-3 text-center"
              style={{
                backgroundColor: palette.base,
                borderColor: doorOpenFlash ? palette.yellow : palette.pink,
                boxShadow: doorOpenFlash ? `0 0 18px ${palette.yellow}66` : undefined,
              }}
            >
              <span className="block text-[11px] font-bold" style={{ color: palette.subtext }}>
                شاشة برج الـ ASCII (الدور ⇄ الحرف)
              </span>
              <div
                key={`${elevatorFloor}-${elevatorChar}`}
                dir="ltr"
                className="animate-letter-pop mt-1 whitespace-nowrap font-mono text-xl font-black sm:text-2xl"
                style={{ color: palette.yellow }}
              >
                {elevatorFloor} ⇄ {elevatorChar}
              </div>
            </div>

            {/* Vertical Glowing Elevator Shaft */}
            <div
              className="mc-slot relative min-h-[210px] flex-1 overflow-hidden p-3"
              style={{
                backgroundColor: palette.card,
                borderColor: doorOpenFlash ? palette.yellow : palette.border,
              }}
            >
              {/* Landmark Floor Markers */}
              {TOWER_LANDMARKS.map((lm) => {
                const isActive = elevatorFloor === lm.floor;
                return (
                  <div
                    key={lm.floor}
                    dir="ltr"
                    className="absolute inset-x-3 flex items-center justify-between border-b border-dashed border-[#433054] text-[10px] font-mono"
                    style={{
                      bottom: `${lm.pct}%`,
                      color: isActive ? palette.yellow : palette.subtext,
                    }}
                  >
                    <span className="font-bold">{lm.floor}</span>
                    <span className="font-bold">{lm.label}</span>
                  </div>
                );
              })}

              {/* Moving Elevator Cabin */}
              <div
                className="absolute left-1/2 z-10 w-36 -translate-x-1/2 transition-all duration-700"
                style={{ bottom: `${cabinBottomPct}%` }}
              >
                <div
                  className="mc-panel flex items-center justify-between px-3 py-2 text-xs font-black"
                  style={{
                    backgroundColor: doorOpenFlash ? '#1A2E26' : palette.elevated,
                    borderColor: doorOpenFlash ? palette.green : palette.pink,
                    boxShadow: `0 0 14px ${doorOpenFlash ? palette.green : palette.pink}55`,
                  }}
                >
                  <span>{doorOpenFlash ? '🔓' : '🛗'}</span>
                  <span dir="ltr" className="whitespace-nowrap font-mono" style={{ color: palette.text }}>
                    {elevatorFloor} | {elevatorChar}
                  </span>
                </div>
              </div>
            </div>

            {/* Fixed 4-Magic-Numbers Mini Card */}
            <div className="mc-panel-stone px-3 py-2 text-center">
              <p className="mb-1 text-[10px] font-bold" style={{ color: palette.yellow }}>
                أرقام مساعدة سريعة (بدون حفظ):
              </p>
              <code
                dir="ltr"
                className="block whitespace-nowrap font-mono text-[11px] font-bold"
                style={{ color: palette.sky }}
              >
                &apos; &apos;=32 | &apos;0&apos;=48 | &apos;A&apos;=65 | &apos;a&apos;=97
              </code>
            </div>
          </div>

          {/* LEFT COLUMN (in RTL): Code & Mission Control Board */}
          <div className="flex flex-col justify-between gap-3 lg:col-span-7">
            {stage === 1 && (
              <>
                <div className="mc-panel-stone space-y-2 p-4">
                  <span
                    className="mc-badge inline-block px-2.5 py-0.5 text-xs font-extrabold"
                    style={{ backgroundColor: palette.yellow, color: palette.crust }}
                  >
                    المرحلة 1 — جرّبي الأسانسير وكارت الـ VIP
                  </span>
                  <p className="text-xs font-bold leading-relaxed sm:text-sm" style={{ color: palette.text }}>
                    جرّبي تنزلي من الحرف للرقم (تلقائي)، وبعدها ارجعي من الرقم للحرف بكارت الـ VIP{' '}
                    <code dir="ltr" className="whitespace-nowrap font-mono" style={{ color: palette.yellow }}>
                      (char)
                    </code>
                    !
                  </p>

                  <div className="mc-slot space-y-1.5 px-3.5 py-3 text-center">
                    <div dir="ltr" className="whitespace-nowrap font-mono text-sm font-black sm:text-base" style={{ color: palette.sky }}>
                      int code = &apos;A&apos;;
                    </div>
                    <div dir="ltr" className="whitespace-nowrap font-mono text-sm font-black sm:text-base" style={{ color: palette.yellow }}>
                      char small = (char) (&apos;A&apos; + 32);
                    </div>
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

                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled={expADone}
                    onClick={handleExpA}
                    className="mc-btn mc-btn-water w-full cursor-pointer px-4 py-3 text-xs font-black active:translate-y-1 disabled:cursor-default disabled:opacity-55 sm:text-sm"
                  >
                    {expADone
                      ? "✅ مجاني وتلقائي! ('A' = 65)"
                      : "🔢 انزلي لدور الرقم (int code = 'A')"}
                  </button>

                  {expBState === 'idle' && (
                    <button
                      type="button"
                      onClick={handleExpBBlocked}
                      className="mc-btn mc-btn-stone w-full cursor-pointer px-4 py-3 text-xs font-black active:translate-y-1 sm:text-sm"
                    >
                      🚪 افتحي باب الحرف بدون كارت (97)
                    </button>
                  )}

                  {expBState === 'blocked' && (
                    <button
                      type="button"
                      onClick={handleExpBUnlock}
                      className="mc-btn mc-btn-gold animate-pulse w-full cursor-pointer px-4 py-3 text-xs font-black ring-4 ring-yellow-300/75 active:translate-y-1 sm:text-sm"
                    >
                      🪪 اسحبي كارت الـ VIP: (char)(&apos;A&apos; + 32)
                    </button>
                  )}

                  {expBState === 'unlocked' && (
                    <div
                      className="mc-slot p-2.5 text-center text-xs font-black"
                      style={{ borderColor: palette.green, color: palette.green }}
                    >
                      ✅ +32 حوّلت الكبير لصغير! (&apos;A&apos; ➔ &apos;a&apos;)
                    </div>
                  )}
                </div>
              </>
            )}

            {stage === 2 && (
              <>
                <div className="mc-panel-stone space-y-3 p-4 text-center">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="mc-badge px-2.5 py-0.5 text-xs font-extrabold"
                      style={{ backgroundColor: palette.yellow, color: palette.crust }}
                    >
                      {lockOpened ? '🔓 مفتوح!' : `🔐 ${currentLock.title}`}
                    </span>
                    <span className="font-mono text-xs font-bold" style={{ color: palette.sky }}>
                      {lockIdx + 1} / {STAGE2_LOCKS.length}
                    </span>
                  </div>

                  <p className="text-xs font-bold sm:text-sm" style={{ color: palette.subtext }}>
                    احسبي الشفرة وافتحي القفل بسرعة:
                  </p>

                  <div
                    className="mc-slot overflow-x-auto px-4 py-4"
                    style={{ borderColor: lockOpened ? palette.green : palette.yellow }}
                  >
                    <code
                      dir="ltr"
                      className="whitespace-nowrap font-mono text-lg font-black sm:text-xl"
                      style={{ color: palette.text }}
                    >
                      {currentLock.code}
                    </code>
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

                <div className="grid grid-cols-3 gap-2.5">
                  {currentLock.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={isLocked}
                      onClick={() => handleStage2Choice(opt)}
                      dir="ltr"
                      className="mc-btn mc-btn-gold cursor-pointer py-3.5 font-mono text-sm font-black active:translate-y-1 disabled:opacity-60 sm:text-base"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {stage === 'done' && (
              <div className="mc-slot my-auto space-y-3.5 p-5 text-center">
                <span
                  className="mc-badge inline-block px-4 py-1.5 text-sm font-black"
                  style={{ backgroundColor: palette.green, color: palette.crust }}
                >
                  🔓 الخزنة اتفتحت!
                </span>

                <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-extrabold">
                  <span className="mc-panel-stone px-3.5 py-2" style={{ color: palette.yellow }}>
                    🔥 أعلى Combo: {combo}x
                  </span>
                  <span className="mc-panel-stone px-3.5 py-2" style={{ color: palette.green }}>
                    المكافأة: +90 XP
                  </span>
                </div>

                <p className="text-xs font-semibold leading-relaxed sm:text-sm" style={{ color: palette.text }}>
                  فكيتي الـ 5 أقفال السرية ببراعة! يلا نكتب شفرة{' '}
                  <code dir="ltr" className="whitespace-nowrap font-mono" style={{ color: palette.yellow }}>
                    AsciiVault.java
                  </code>{' '}
                  في المحرر.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 3. STICKY FOOTER */}
        {(stage1Complete && stage === 1) || stage === 'done' ? (
          <div className="mc-panel-grass sticky bottom-0 mt-auto flex shrink-0 flex-wrap items-center justify-between gap-3 border-t pt-3 p-3">
            {stage === 1 ? (
              <>
                <span className="text-xs font-extrabold sm:text-sm" style={{ color: palette.text }}>
                  جاهزة تفكّي الـ 5 أقفال السرية للخزنة؟
                </span>
                <button
                  type="button"
                  onClick={handleStartStage2}
                  className="mc-btn mc-btn-grass animate-letter-pop cursor-pointer px-5 py-2.5 text-xs font-black active:translate-y-1 sm:text-sm"
                >
                  فهمت الأسانسير! يلا نفك الـ 5 أقفال السرية 🔥 ←
                </button>
              </>
            ) : (
              <>
                <span className="text-xs font-extrabold sm:text-sm" style={{ color: palette.text }}>
                  جاهزة تكتبي{' '}
                  <code dir="ltr" className="whitespace-nowrap font-mono" style={{ color: palette.yellow }}>
                    AsciiVault.java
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
              </>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
