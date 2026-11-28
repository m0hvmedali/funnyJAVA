import { useCallback, useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';
import {
  playKeyError,
  playKeyHit,
  playStageClear,
  playWordComplete,
} from '../../utils/soundEngine';

const BOX_SLOTS = [
  {
    type: 'String',
    label: '💄 كلام بين " "',
    color: palette.mauve,
  },
  {
    type: 'int',
    label: '🖌️ رقم صحيح',
    color: palette.blue,
  },
  {
    type: 'double',
    label: '🧴 رقم بكسور .',
    color: palette.sky,
  },
  {
    type: 'char',
    label: "🏷️ حرف واحد ' '",
    color: palette.yellow,
  },
  {
    type: 'boolean',
    label: '💧 صح أو غلط',
    color: palette.green,
  },
];

const ROUND1_ITEMS = [
  {
    id: 'm1',
    icon: '💄',
    label: 'درجة ليب ستيك: "Rose"',
    targetType: 'String',
    varName: 'lipstick',
    value: '"Rose"',
    codeLine: 'String lipstick = "Rose";',
    hint: 'ده كلام بين تنصيص، مكانه String!',
  },
  {
    id: 'm2',
    icon: '🖌️',
    label: 'عدد البروش: 5',
    targetType: 'int',
    varName: 'brushes',
    value: '5',
    codeLine: 'int brushes = 5;',
    hint: '5 رقم صحيح بدون كسور، اختاري int!',
  },
  {
    id: 'm3',
    icon: '🧴',
    label: 'سعر الفاونديشن: 199.5',
    targetType: 'double',
    varName: 'price',
    value: '199.5',
    codeLine: 'double price = 199.5;',
    hint: 'الرقم فيه كسر عشري، مكانه double!',
  },
  {
    id: 'm4',
    icon: '🏷️',
    label: "مقاس الشنطة: 'M'",
    targetType: 'char',
    varName: 'size',
    value: "'M'",
    codeLine: "char size = 'M';",
    hint: "حرف واحد بين ' ' مكانه char!",
  },
  {
    id: 'm5',
    icon: '💧',
    label: 'ضد المية؟: true',
    targetType: 'boolean',
    varName: 'waterproof',
    value: 'true',
    codeLine: 'boolean waterproof = true;',
    hint: 'true صح أو غلط بدون تنصيص boolean!',
  },
  {
    id: 'm6',
    icon: '💄',
    label: 'فخ ممتع: كود درجة ليب ستيك "99"',
    targetType: 'String',
    varName: 'code',
    value: '"99"',
    codeLine: 'String code = "99";',
    hint: 'حواليه علامات تنصيص " " يبقى String!',
  },
];

export default function MakeupBoxGame({ onComplete }) {
  const combo = useGameStore((state) => state.combo);
  const incrementCombo = useGameStore((state) => state.incrementCombo);
  const resetCombo = useGameStore((state) => state.resetCombo);
  const triggerUserTyping = useGameStore((state) => state.triggerUserTyping);
  const setMentorState = useGameStore((state) => state.setMentorState);

  const [round, setRound] = useState(1); // 1 | 2 | 3 | 'done'
  const [itemIdx, setItemIdx] = useState(0);
  const [placedByType, setPlacedByType] = useState({});
  const [shakeType, setShakeType] = useState(null);
  const [popType, setPopType] = useState(null);
  const [sparks, setSparks] = useState([]);
  const [feedback, setFeedback] = useState(null);

  // Round 2 state
  const [isLipstickOpen, setIsLipstickOpen] = useState(false);
  const [lipstickSwapped, setLipstickSwapped] = useState(false);

  // Round 3 state
  const [round3Preview, setRound3Preview] = useState(null); // 'sticker' | 'open'

  const boxRef = useRef(null);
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
    if (!boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;

    const batch = Array.from({ length: 8 }).map((_, idx) => {
      sparkIdRef.current += 1;
      const angle = (Math.PI * 2 * idx) / 8;
      const dist = 34 + Math.random() * 28;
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

  const currentItem = ROUND1_ITEMS[itemIdx];

  const handleSlotClick = (slotType) => {
    if (round === 1 && currentItem) {
      if (slotType === currentItem.targetType) {
        playKeyHit(combo);
        incrementCombo();
        triggerUserTyping();
        setMentorState('happy');
        setPopType(slotType);
        spawnSparks();

        setPlacedByType((prev) => ({
          ...prev,
          [slotType]: currentItem.codeLine,
        }));
        setFeedback({ type: 'success', text: `تمام! ${currentItem.codeLine}` });

        if (itemIdx + 1 >= ROUND1_ITEMS.length) {
          scheduleTimeout(() => {
            setRound(2);
            setFeedback(null);
            setPopType(null);
          }, 600);
        } else {
          setItemIdx((prev) => prev + 1);
        }
      } else {
        playKeyError();
        resetCombo();
        setMentorState('hint');
        setShakeType(slotType);
        setFeedback({ type: 'error', text: currentItem.hint });
        scheduleTimeout(() => setShakeType(null), 260);
      }
      return;
    }

    if (round === 2 && slotType === 'String' && !lipstickSwapped) {
      setIsLipstickOpen(true);
      playKeyHit(2);
    }
  };

  const handleSwapLipstick = () => {
    setLipstickSwapped(true);
    setIsLipstickOpen(false);
    setPopType('String');
    triggerUserTyping();
    setMentorState('happy');
    playWordComplete();
    spawnSparks();
    setPlacedByType((prev) => ({
      ...prev,
      String: 'lipstick = "Red";',
    }));
    setFeedback({
      type: 'success',
      text: 'شفتي؟ بدّلنا اللي جوه الخانة من غير ما نكتب String تاني!',
    });

    scheduleTimeout(() => {
      setRound(3);
      setFeedback(null);
      setPopType(null);
    }, 1100);
  };

  const handleRound3Choice = (choice) => {
    setRound3Preview(choice);
    if (choice === 'open') {
      playStageClear();
      setMentorState('happy');
      triggerUserTyping();
      setRound('done');
      setFeedback({
        type: 'success',
        text: 'مظبوط! الغطاء اتفتح 🔓 وطلع اللون Red (+70 XP)!',
      });
    } else {
      playKeyError();
      resetCombo();
      setMentorState('hint');
      setFeedback({
        type: 'error',
        text: 'دي طبعت كلمة الاستيكر "lipstick" عشان علامات التنصيص!',
      });
    }
  };

  const isDone = round === 'done';

  return (
    <div dir="rtl" className="flex h-full min-h-0 min-w-0 flex-col p-4 sm:p-5">
      {/* Scrollable Game Body */}
      <div ref={boxRef} className="relative min-h-0 flex-1 space-y-3.5 overflow-y-auto pr-1">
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

        {/* 3-Round Step Indicator */}
        <div className="mc-panel flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs font-bold">
          <span style={{ color: round === 1 ? palette.yellow : palette.grass }}>
            1. رصّي البوكس {round !== 1 ? '✓' : `(${itemIdx}/${ROUND1_ITEMS.length})`}
          </span>
          <span style={{ color: palette.stone }}>|</span>
          <span
            style={{
              color:
                round === 2
                  ? palette.yellow
                  : round === 3 || isDone
                    ? palette.grass
                    : palette.subtext,
            }}
          >
            2. غيّري اللوك {round === 3 || isDone ? '✓' : ''}
          </span>
          <span style={{ color: palette.stone }}>|</span>
          <span
            style={{
              color: round === 3 ? palette.yellow : isDone ? palette.grass : palette.subtext,
            }}
          >
            3. افتحي الخانة {isDone ? '✓' : ''}
          </span>
        </div>

        {/* Round 1: Current Makeup Item Card */}
        {round === 1 && currentItem && (
          <div className="mc-panel-wood p-4 text-center">
            <p className="text-xs font-semibold" style={{ color: palette.subtext }}>
              رصّي القطعة دي في الخانة الصح جوه بوكس الميكب:
            </p>
            <p className="mt-1.5 text-base font-extrabold sm:text-lg" style={{ color: palette.text }}>
              {currentItem.icon} {currentItem.label}
            </p>
          </div>
        )}

        {/* Round 2: Swap Look Prompt */}
        {round === 2 && (
          <div
            className="mc-slot space-y-2.5 p-4 text-center"
            style={{
              borderColor: palette.yellow,
            }}
          >
            <p className="text-xs font-bold sm:text-sm" style={{ color: palette.yellow }}>
              قررتي تغيّري درجة الليب ستيك من "Rose" لـ "Red"! اضغطي على خانة lipstick (String) واختاري اللون الجديد.
            </p>
            {isLipstickOpen && !lipstickSwapped && (
              <button
                type="button"
                onClick={handleSwapLipstick}
                className="mc-btn mc-btn-redstone cursor-pointer px-5 py-2 text-xs"
              >
                💄 اختاري "Red" (تبديل بـ =)
              </button>
            )}
          </div>
        )}

        {/* Round 3: Sticker vs Open Box */}
        {round === 3 && (
          <div
            className="mc-slot space-y-3 p-4"
            style={{
              borderColor: palette.sky,
            }}
          >
            <p className="text-xs font-bold sm:text-sm" style={{ color: palette.sky }}>
              الجولة 3: اضغطي على الزر اللي هيطبع لون الليب ستيك الحقيقي (Red):
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleRound3Choice('sticker')}
                className="mc-btn mc-btn-stone cursor-pointer p-3 text-right"
                style={{
                  borderColor: round3Preview === 'sticker' ? palette.red : palette.surface2,
                }}
              >
                <code dir="ltr" className="block font-mono text-xs font-bold" style={{ color: palette.text }}>
                  System.out.println("lipstick");
                </code>
                <span className="mt-1 block text-[11px]" style={{ color: palette.subtext }}>
                  🔒 الغطاء مقفول — يطبع كلمة الاستيكر lipstick
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleRound3Choice('open')}
                className="mc-btn mc-btn-stone cursor-pointer p-3 text-right"
                style={{
                  borderColor: round3Preview === 'open' ? palette.green : palette.surface2,
                }}
              >
                <code dir="ltr" className="block font-mono text-xs font-bold" style={{ color: palette.text }}>
                  System.out.println(lipstick);
                </code>
                <span className="mt-1 block text-[11px]" style={{ color: palette.green }}>
                  🔓 الغطاء يتفتح — يطلع اللون Red!
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Makeup Organizer Box (5 Colored Slots) */}
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {BOX_SLOTS.map((slot) => {
            const placedLine = placedByType[slot.type];
            const isShaking = shakeType === slot.type;
            const isPopping = popType === slot.type;
            const highlightForRound2 = round === 2 && slot.type === 'String' && !lipstickSwapped;

            return (
              <button
                key={slot.type}
                type="button"
                onClick={() => handleSlotClick(slot.type)}
                className={`mc-panel cursor-pointer p-3 text-right transition ${
                  isShaking ? 'animate-micro-shake' : ''
                } ${isPopping ? 'animate-letter-pop' : ''}`}
                style={{
                  borderColor: highlightForRound2
                    ? palette.yellow
                    : isShaking
                      ? palette.red
                      : slot.color,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    dir="ltr"
                    className="mc-badge px-2 py-0.5 font-mono text-xs font-extrabold"
                    style={{
                      backgroundColor: palette.crust,
                      color: slot.color,
                    }}
                  >
                    {slot.type}
                  </span>
                  <span className="text-xs font-bold" style={{ color: palette.text }}>
                    {slot.label}
                  </span>
                </div>

                <div
                  dir="ltr"
                  className="mc-slot mt-2 min-h-[28px] px-2 py-1 font-mono text-[11px]"
                  style={{
                    color: placedLine ? slot.color : palette.subtext,
                  }}
                >
                  {placedLine || 'خانة فاضية...'}
                </div>
              </button>
            );
          })}
        </div>

        {/* Feedback Banner */}
        {feedback && (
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
              {feedback.type === 'success' ? 'عاش! ' : 'Eng. Mohamed: '}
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
            ? 'جاهزة تكتبي كود شنطتك بإيدك! ←'
            : 'كمّلي الـ 3 جولات في بوكس الميكب للانتقال للمحرر'}
        </button>
      </div>
    </div>
  );
}
