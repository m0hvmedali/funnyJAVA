import { useCallback, useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';
import {
  playKeyError,
  playKeyHit,
  playStageClear,
  playWordComplete,
} from '../../utils/soundEngine';

const ROUND1_STEPS = [
  {
    id: 'r1_s1',
    prompt: 'اطلعي دور واحد لفوق عشان نجيب المفاتيح!',
    answer: 'floor++;',
    longForm: 'floor = floor + 1;',
    nextFloor: 2,
    nextHearts: 5,
    talaatLine: 'فوق يا أسانسير! طلعنا للدور 2!',
  },
  {
    id: 'r1_s2',
    prompt: 'اطلعي كمان دور!',
    answer: 'floor++;',
    longForm: 'floor = floor + 1;',
    nextFloor: 3,
    nextHearts: 5,
    talaatLine: 'أهو كده الشغل! وصلنا الدور 3!',
  },
  {
    id: 'r1_s3',
    prompt: 'أستاذ طلعت اتخض وخسر قلب طاقة!',
    answer: 'hearts--;',
    longForm: 'hearts = hearts - 1;',
    nextFloor: 3,
    nextHearts: 4,
    talaatLine: 'آخ! صوت اللجنة خضّني.. خسرت قلب!',
  },
  {
    id: 'r1_s4',
    prompt: 'انزلي دور واحد لتحت!',
    answer: 'floor--;',
    longForm: 'floor = floor - 1;',
    nextFloor: 2,
    nextHearts: 4,
    talaatLine: 'ممتازة! نزلنا للدور 2 بأقل مجهود!',
  },
];

const ROUND1_OPTIONS = [
  { code: 'floor++;', label: 'أسانسير لفوق (+1)' },
  { code: 'floor--;', label: 'أسانسير لتحت (-1)' },
  { code: 'hearts--;', label: 'خسارة قلب (-1)' },
  { code: 'hearts++;', label: 'زيادة قلب (+1)' },
];

const ROUND2_STEPS = [
  {
    id: 'r2_s1',
    prompt: 'عميل حوّل 50 جنيه في المحفظة!',
    answer: 'wallet += 50;',
    nextWallet: 150,
    deltaText: '+50 جنيه',
    hint: 'لما نزوّد مبلغ كبير على المحفظة بنستخدم +=.',
  },
  {
    id: 'r2_s2',
    prompt: 'طلعت اشترى قهوة سادة بـ 30 جنيه عشان يصحى!',
    answer: 'wallet -= 30;',
    nextWallet: 120,
    deltaText: '-30 جنيه',
    hint: 'لما نخصم 30 جنيه من المحفظة بنستخدم -=.',
  },
  {
    id: 'r2_s3',
    prompt: 'مفاجأة! البنك ضاعف الرصيد في 2!',
    answer: 'wallet *= 2;',
    nextWallet: 240,
    deltaText: '× 2',
    hint: 'المضاعفة في 2 اختصارها *=. ',
  },
  {
    id: 'r2_s4',
    prompt: 'طلعت قسّم المبلغ على 4 موظفين!',
    answer: 'wallet /= 4;',
    nextWallet: 60,
    deltaText: '÷ 4',
    hint: 'القسمة على 4 اختصارها /=.',
  },
  {
    id: 'r2_s5',
    prompt: 'فكّينا الـ 60 جنيه ورق بـ 25 جنيه (ورقتين = 50).. كام جنيه فكة اتبقوا؟',
    answer: 'wallet %= 25;',
    nextWallet: 10,
    deltaText: 'باقي 10 فكة',
    hint: 'عشان ناخد الفكة اللي اتبقت بعد القسمة على 25 بنستخدم %=.',
  },
];

const ROUND2_OPTIONS = [
  'wallet += 50;',
  'wallet -= 30;',
  'wallet *= 2;',
  'wallet /= 4;',
  'wallet %= 25;',
];

export default function TalaatBankRushGame({ onComplete }) {
  const combo = useGameStore((state) => state.combo);
  const incrementCombo = useGameStore((state) => state.incrementCombo);
  const resetCombo = useGameStore((state) => state.resetCombo);
  const triggerUserTyping = useGameStore((state) => state.triggerUserTyping);
  const setMentorState = useGameStore((state) => state.setMentorState);

  const [round, setRound] = useState(1); // 1 | 2 | 3 | 'done'
  const [r1Idx, setR1Idx] = useState(0);
  const [floor, setFloor] = useState(1);
  const [hearts, setHearts] = useState(5);
  const [shrinkDemo, setShrinkDemo] = useState(null);

  const [r2Idx, setR2Idx] = useState(0);
  const [wallet, setWallet] = useState(100);
  const [coinBurst, setCoinBurst] = useState('');

  const [shieldActive, setShieldActive] = useState(false);
  const [r3Solved, setR3Solved] = useState(false);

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

    const batch = Array.from({ length: 10 }).map((_, idx) => {
      sparkIdRef.current += 1;
      const angle = (Math.PI * 2 * idx) / 10;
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

  const handleRound1Choice = (chosenCode) => {
    if (isLocked || round !== 1) return;
    const step = ROUND1_STEPS[r1Idx];
    setIsLocked(true);

    if (chosenCode === step.answer) {
      playKeyHit(combo);
      incrementCombo();
      triggerUserTyping();
      setMentorState('happy');
      spawnSparks();
      setFloor(step.nextFloor);
      setHearts(step.nextHearts);
      setShrinkDemo({ longForm: step.longForm, shortForm: step.answer });
      setFeedback({ type: 'success', text: `أستاذ طلعت: ${step.talaatLine}` });

      scheduleTimeout(() => {
        setFeedback(null);
        setShrinkDemo(null);
        setMentorState('idle');
        if (r1Idx + 1 < ROUND1_STEPS.length) {
          setR1Idx((prev) => prev + 1);
          setIsLocked(false);
        } else {
          playWordComplete();
          setRound(2);
          setIsLocked(false);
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
      text: `قريبة! المطلوب هنا ${step.answer} (${step.longForm}). جرّبيها!`,
    });
    scheduleTimeout(() => {
      setIsLocked(false);
    }, 550);
  };

  const handleRound2Choice = (chosenCode) => {
    if (isLocked || round !== 2) return;
    const step = ROUND2_STEPS[r2Idx];
    setIsLocked(true);

    if (chosenCode === step.answer) {
      playKeyHit(combo);
      incrementCombo();
      triggerUserTyping();
      setMentorState('happy');
      spawnSparks();
      setWallet(step.nextWallet);
      setCoinBurst(step.deltaText);
      setFeedback({
        type: 'success',
        text: `عاش! ${step.answer} ← الرصيد بقى ${step.nextWallet} جنيه`,
      });

      scheduleTimeout(() => {
        setFeedback(null);
        setCoinBurst('');
        setMentorState('idle');
        if (r2Idx + 1 < ROUND2_STEPS.length) {
          setR2Idx((prev) => prev + 1);
          setIsLocked(false);
        } else {
          playWordComplete();
          setRound(3);
          setIsLocked(false);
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
      text: `Eng. Mohamed: ${step.hint}`,
    });
    scheduleTimeout(() => {
      setIsLocked(false);
    }, 550);
  };

  const handleActivateShield = () => {
    if (shieldActive || round !== 3) return;
    playWordComplete();
    triggerUserTyping();
    setShieldActive(true);
    setMentorState('happy');
    setFeedback({
      type: 'success',
      text: 'درع الأقواس حضن اليمين! 2 + 3 بقت 5.. اختاري الناتج الصح دلوقتي!',
    });
  };

  const handleRound3Answer = (val) => {
    if (isLocked || round !== 3 || !shieldActive || r3Solved) return;
    setIsLocked(true);

    if (val === 25) {
      playStageClear();
      incrementCombo();
      triggerUserTyping();
      setMentorState('happy');
      spawnSparks();
      setR3Solved(true);
      setFeedback({
        type: 'success',
        text: 'قفشتي فخ المفتش! 5 * (2 + 3) = 25 مش 13!',
      });

      scheduleTimeout(() => {
        setRound('done');
        setIsLocked(false);
      }, 1100);
      return;
    }

    playKeyError();
    resetCombo();
    setMentorState('hint');
    setShakeKey((prev) => prev + 1);
    setFeedback({
      type: 'error',
      text: 'ده الفخ! 13 تطلع لو حسبنا 5 * 2 + 3. درع الأقواس بيحسب (2 + 3) الأول = 5، يلا اضربي 5 * 5!',
    });
    scheduleTimeout(() => {
      setIsLocked(false);
    }, 550);
  };

  const isDone = round === 'done';
  const currentR1 = ROUND1_STEPS[r1Idx];
  const currentR2 = ROUND2_STEPS[r2Idx];

  return (
    <div dir="rtl" className="flex h-full min-h-0 flex-col gap-3">
      {/* Top Wooden Bar */}
      <div className="mc-panel-wood flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span
            className="mc-badge px-2.5 py-0.5 text-xs font-bold"
            style={{ backgroundColor: palette.grass, color: palette.crust }}
          >
            بنك أستاذ طلعت — سباق الاختصارات
          </span>
          {combo >= 2 && (
            <span
              className="mc-badge animate-letter-pop px-2 py-0.5 font-mono text-xs font-extrabold"
              style={{ backgroundColor: palette.yellow, color: palette.crust }}
            >
              {combo}x Combo
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
          <span
            className="mc-badge px-2.5 py-0.5"
            style={{
              backgroundColor: round === 1 ? palette.pink : palette.surface1,
              color: round === 1 ? palette.crust : palette.text,
            }}
          >
            1. الأسانسير {round !== 1 ? '✓' : `(${r1Idx + 1}/${ROUND1_STEPS.length})`}
          </span>
          <span
            className="mc-badge px-2.5 py-0.5"
            style={{
              backgroundColor: round === 2 ? palette.pink : palette.surface1,
              color: round === 2 ? palette.crust : palette.text,
            }}
          >
            2. المحفظة {round === 3 || isDone ? '✓' : round === 2 ? `(${r2Idx + 1}/${ROUND2_STEPS.length})` : ''}
          </span>
          <span
            className="mc-badge px-2.5 py-0.5"
            style={{
              backgroundColor: round === 3 ? palette.pink : palette.surface1,
              color: round === 3 ? palette.crust : palette.text,
            }}
          >
            3. درع الأقواس {isDone ? '✓' : ''}
          </span>
        </div>
      </div>

      {/* Main Arena */}
      <div
        ref={arenaRef}
        key={shakeKey}
        className={`mc-panel relative flex flex-1 flex-col justify-between overflow-y-auto p-4 sm:p-5 ${
          shakeKey > 0 && feedback?.type === 'error' ? 'animate-shake' : ''
        }`}
      >
        {/* Sparks Layer */}
        {sparks.map((s) => (
          <span
            key={s.id}
            className="spark-particle"
            style={{
              left: `${s.x}px`,
              top: `${s.y}px`,
              '--tx': s.tx,
              '--ty': s.ty,
              backgroundColor: palette.gold,
            }}
          />
        ))}

        {/* ROUND 1: Bank Elevator & Hearts */}
        {round === 1 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold" style={{ color: palette.yellow }}>
                  الجولة 1: أسانسير البنك وقلوب طلعت (++ و --)
                </p>
                <p className="mt-1 text-sm font-bold" style={{ color: palette.text }}>
                  {currentR1.prompt}
                </p>
              </div>
              <span
                className="mc-slot px-3 py-1 font-mono text-xs font-bold"
                style={{ color: palette.sky }}
              >
                {r1Idx + 1} / {ROUND1_STEPS.length}
              </span>
            </div>

            {/* Elevator & Hearts Visual Stage */}
            <div className="grid gap-3 sm:grid-cols-2">
              {/* Elevator Shaft */}
              <div className="mc-slot p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold" style={{ color: palette.subtext }}>
                    🛗 أسانسير البنك
                  </span>
                  <span
                    dir="ltr"
                    className="mc-badge px-2 py-0.5 font-mono text-xs font-bold"
                    style={{ backgroundColor: palette.water, color: palette.crust }}
                  >
                    floor = {floor}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {[4, 3, 2, 1].map((lvl) => {
                    const isHere = floor === lvl;
                    return (
                      <div
                        key={lvl}
                        className="flex items-center justify-between border-2 px-3 py-1.5 transition-all duration-300"
                        style={{
                          borderColor: isHere ? palette.gold : palette.crust,
                          backgroundColor: isHere ? `${palette.grass}33` : palette.base,
                        }}
                      >
                        <span className="font-mono text-xs font-bold" style={{ color: palette.subtext }}>
                          Floor {lvl}
                        </span>
                        {isHere && (
                          <span
                            className="mc-badge animate-letter-pop px-2 py-0.5 text-xs font-bold"
                            style={{ backgroundColor: palette.gold, color: palette.crust }}
                          >
                            🛗 كابينة طلعت
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Talaat Energy Hearts + Shrink Demo */}
              <div className="flex flex-col justify-between gap-3">
                <div className="mc-slot p-3.5">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold" style={{ color: palette.subtext }}>
                      ☕ طاقة أستاذ طلعت (2 الفجر)
                    </span>
                    <span
                      dir="ltr"
                      className="mc-badge px-2 py-0.5 font-mono text-xs font-bold"
                      style={{ backgroundColor: palette.red, color: palette.text }}
                    >
                      hearts = {hearts}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-2xl">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span
                        key={i}
                        className="transition-all duration-300"
                        style={{
                          opacity: i < hearts ? 1 : 0.2,
                          transform: i < hearts ? 'scale(1)' : 'scale(0.8)',
                        }}
                      >
                        ❤️
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mc-panel-stone p-3 text-center">
                  {shrinkDemo ? (
                    <div className="animate-letter-pop space-y-1">
                      <p className="text-[11px]" style={{ color: palette.subtext }}>
                        الشكل الطويل انكمش وبقى اختصار!
                      </p>
                      <div dir="ltr" className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
                        <span className="line-through opacity-60" style={{ color: palette.red }}>
                          {shrinkDemo.longForm}
                        </span>
                        <span style={{ color: palette.gold }}>→</span>
                        <span
                          className="mc-badge px-2.5 py-0.5 text-sm font-extrabold"
                          style={{ backgroundColor: palette.grass, color: palette.crust }}
                        >
                          {shrinkDemo.shortForm}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs" style={{ color: palette.subtext }}>
                      اضغطي على الاختصار الصح تحت وشوفي الأسانسير بيتحرك!
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Code Choice Buttons */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {ROUND1_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  disabled={isLocked}
                  onClick={() => handleRound1Choice(opt.code)}
                  className="mc-btn mc-btn-water cursor-pointer p-3 text-center disabled:opacity-60"
                >
                  <span dir="ltr" className="block font-mono text-sm font-extrabold">
                    {opt.code}
                  </span>
                  <span className="mt-1 block text-[11px] opacity-90">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ROUND 2: Talaat's Magic Wallet */}
        {round === 2 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold" style={{ color: palette.yellow }}>
                  الجولة 2: محفظة طلعت السحرية (+=, -=, *=, /=, %=)
                </p>
                <p className="mt-1 text-sm font-bold" style={{ color: palette.text }}>
                  {currentR2.prompt}
                </p>
              </div>
              <span
                className="mc-slot px-3 py-1 font-mono text-xs font-bold"
                style={{ color: palette.sky }}
              >
                {r2Idx + 1} / {ROUND2_STEPS.length}
              </span>
            </div>

            {/* Glowing Digital Wallet */}
            <div
              className="mc-panel-grass relative mx-auto w-full max-w-md p-5 text-center"
              style={{
                boxShadow: `0 0 28px ${palette.grass}44, 4px 4px 0 ${palette.crust}`,
              }}
            >
              <p className="text-xs font-bold" style={{ color: palette.sand }}>
                💳 محفظة أستاذ طلعت الرقمية
              </p>
              <div className="mt-2 flex items-center justify-center gap-3">
                <span
                  dir="ltr"
                  className="font-mono text-3xl font-black sm:text-4xl"
                  style={{ color: palette.gold }}
                >
                  wallet = {wallet}
                </span>
                <span className="text-sm font-bold" style={{ color: palette.text }}>
                  جنيه
                </span>
              </div>
              {coinBurst && (
                <span
                  key={coinBurst + wallet}
                  className="mc-badge animate-letter-pop mt-2 inline-block px-3 py-1 font-mono text-xs font-extrabold"
                  style={{ backgroundColor: palette.gold, color: palette.crust }}
                >
                  🪙 {coinBurst}
                </span>
              )}
            </div>

            {/* Compound Assignment Choices */}
            <div className="flex flex-wrap justify-center gap-2.5">
              {ROUND2_OPTIONS.map((codeOpt) => (
                <button
                  key={codeOpt}
                  type="button"
                  disabled={isLocked}
                  onClick={() => handleRound2Choice(codeOpt)}
                  dir="ltr"
                  className="mc-btn mc-btn-gold cursor-pointer px-4 py-3 font-mono text-sm font-extrabold disabled:opacity-60"
                >
                  {codeOpt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ROUND 3: Brackets Shield vs Inspector Trap */}
        {round === 3 && (
          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold" style={{ color: palette.yellow }}>
                الجولة 3: درع الأقواس ضد فخ المفتش (a *= 2 + 3)
              </p>
              <p className="mt-1 text-sm font-bold" style={{ color: palette.text }}>
                المفتش ساب اللغز ده لأستاذ طلعت.. فعّلي درع الأقواس عشان تشوفي جافا بتحسبه إزاي!
              </p>
            </div>

            <div className="mc-slot mx-auto w-full max-w-lg space-y-3 p-5 text-center">
              <div dir="ltr" className="font-mono text-base font-bold" style={{ color: palette.sky }}>
                int a = 5;
              </div>

              <div
                dir="ltr"
                className="mc-panel-stone inline-flex flex-wrap items-center justify-center gap-2 px-5 py-3 font-mono text-xl font-black"
              >
                <span style={{ color: palette.text }}>a *=</span>
                {shieldActive ? (
                  <span
                    className="mc-badge animate-letter-pop inline-flex items-center gap-1.5 px-3 py-1 text-lg"
                    style={{
                      backgroundColor: `${palette.grass}33`,
                      borderColor: palette.grass,
                      color: palette.gold,
                    }}
                  >
                    <span>🛡️ (2 + 3)</span>
                    <span>=</span>
                    <span style={{ color: palette.green }}>5</span>
                  </span>
                ) : (
                  <span style={{ color: palette.yellow }}>2 + 3</span>
                )}
              </div>

              {shieldActive && (
                <p
                  dir="ltr"
                  className="animate-letter-pop font-mono text-sm font-bold"
                  style={{ color: palette.green }}
                >
                  a = 5 * (2 + 3) = 5 * 5 = ?
                </p>
              )}
            </div>

            {!shieldActive ? (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleActivateShield}
                  className="mc-btn mc-btn-grass cursor-pointer px-6 py-3 text-sm font-bold"
                >
                  🛡️ فعّلي درع الأقواس
                </button>
              </div>
            ) : (
              <div className="grid mx-auto max-w-md grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={isLocked || r3Solved}
                  onClick={() => handleRound3Answer(25)}
                  className="mc-btn mc-btn-water cursor-pointer p-4 font-mono text-xl font-black disabled:opacity-60"
                >
                  25
                </button>
                <button
                  type="button"
                  disabled={isLocked || r3Solved}
                  onClick={() => handleRound3Answer(13)}
                  className="mc-btn mc-btn-stone cursor-pointer p-4 font-mono text-xl font-black disabled:opacity-60"
                >
                  13
                </button>
              </div>
            )}
          </div>
        )}

        {/* DONE SCREEN */}
        {isDone && (
          <div className="mc-slot my-auto space-y-4 p-6 text-center">
            <p className="text-lg font-black" style={{ color: palette.green }}>
              عاش يا بشمهندسة! خلصتي الـ 3 جولات بنجاح
            </p>
            <p className="text-sm leading-relaxed" style={{ color: palette.text }}>
              فهمتي أسانسير <code dir="ltr">++ / --</code> ومحفظة <code dir="ltr">+= -= *= /= %=</code> وكمان كشفتي فخ المفتش! دلوقتي يلا نكتبهم بإيدينا في كود <code dir="ltr">TalaatWallet.java</code>.
            </p>
            <button
              type="button"
              onClick={onComplete}
              className="mc-btn mc-btn-grass cursor-pointer px-6 py-3 text-sm font-bold"
            >
              يلا على تحدي الكود (+60 XP)
            </button>
          </div>
        )}

        {/* Feedback Banner */}
        {feedback && !isDone && (
          <div
            className="mc-slot mt-3 p-3 text-center text-xs font-bold sm:text-sm"
            style={{
              borderColor: feedback.type === 'success' ? palette.green : palette.red,
              color: feedback.type === 'success' ? palette.green : palette.red,
            }}
          >
            {feedback.text}
          </div>
        )}
      </div>
    </div>
  );
}
