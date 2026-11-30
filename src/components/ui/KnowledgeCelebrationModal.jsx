import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { LEVELS_REGISTRY } from '../../levels/levelsRegistry';
import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';
import { playKeyHit, playStageClear } from '../../utils/soundEngine';

const CONFETTI_PIECES = [
  { left: '6%', delay: '0s', color: palette.grass },
  { left: '14%', delay: '0.35s', color: palette.yellow },
  { left: '22%', delay: '0.15s', color: palette.sky },
  { left: '31%', delay: '0.55s', color: palette.wood },
  { left: '40%', delay: '0.2s', color: palette.grass },
  { left: '50%', delay: '0.45s', color: palette.yellow },
  { left: '60%', delay: '0.1s', color: palette.sky },
  { left: '69%', delay: '0.5s', color: palette.wood },
  { left: '78%', delay: '0.25s', color: palette.grass },
  { left: '86%', delay: '0.4s', color: palette.yellow },
  { left: '93%', delay: '0.18s', color: palette.sky },
];

export default function KnowledgeCelebrationModal({
  isOpen,
  pageId,
  pageTitle,
  items = [],
  onFinish,
}) {
  const userName = useGameStore((state) => state.userName);
  const knowledgeVault = useGameStore((state) => state.knowledgeVault);
  const savePageKnowledge = useGameStore((state) => state.savePageKnowledge);
  const markPageCompleted = useGameStore((state) => state.markPageCompleted);
  const setMentorState = useGameStore((state) => state.setMentorState);
  const level1FinaleWatched = useGameStore((state) => state.level1FinaleWatched);
  const level2FinaleWatched = useGameStore((state) => state.level2FinaleWatched);
  const openLevel1Finale = useGameStore((state) => state.openLevel1Finale);
  const openLevel2Finale = useGameStore((state) => state.openLevel2Finale);

  const [phase, setPhase] = useState('checklist'); // 'checklist' | 'celebration'
  const [checkedIds, setCheckedIds] = useState([]);

  const displayName = userName.trim() || 'Developer';

  const previousGrouped = useMemo(() => {
    const prevItems = knowledgeVault.filter((item) => item.pageId !== pageId);
    const map = new Map();
    prevItems.forEach((item) => {
      if (!map.has(item.pageId)) {
        map.set(item.pageId, {
          pageId: item.pageId,
          pageTitle: item.pageTitle,
          items: [],
        });
      }
      map.get(item.pageId).items.push(item);
    });
    return Array.from(map.values()).sort((a, b) => a.pageId - b.pageId);
  }, [knowledgeVault, pageId]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onFinish?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onFinish]);

  if (!isOpen) return null;

  const allChecked = items.length > 0 && checkedIds.length === items.length;

  const handleToggleItem = (id) => {
    setCheckedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      if (!exists) {
        playKeyHit(next.length);
      }
      return next;
    });
  };

  const handleCelebrate = () => {
    if (!allChecked) return;
    savePageKnowledge(pageId, pageTitle, items);
    markPageCompleted(pageId);
    playStageClear();
    setMentorState('happy');
    setPhase('celebration');
  };

  return createPortal(
    <div
      dir="rtl"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFinish?.();
      }}
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
    >
      <div
        className="coddy-mirror-panel pointer-events-auto relative z-10 max-h-[88vh] w-full max-w-3xl overflow-y-auto p-6"
        style={{ color: palette.text }}
      >
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            onClick={() => onFinish?.()}
            className="cursor-pointer rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#DB2777]"
          >
            ✕ إغلاق
          </button>
        </div>
        {phase === 'celebration' && (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-full overflow-hidden">
            {CONFETTI_PIECES.map((piece, idx) => (
              <span
                key={idx}
                className="animate-confetti-fall pointer-events-none absolute top-0 h-3 w-3 border border-black"
                style={{
                  left: piece.left,
                  animationDelay: piece.delay,
                  backgroundColor: piece.color,
                }}
              />
            ))}
          </div>
        )}

        {phase === 'checklist' ? (
          <div className="relative z-10 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold sm:text-xl" style={{ color: palette.text }}>
                  مراجعة الدرس
                </h2>
                <p className="mt-1 text-xs sm:text-sm" style={{ color: palette.subtext }}>
                  علمي على كل نقطة عشان تتحفظ في الـ Knowledge Vault.
                </p>
              </div>

              <span
                className="mc-badge px-3.5 py-1 font-mono text-xs font-bold tabular-nums"
                style={{
                  backgroundColor: allChecked ? palette.grass : palette.crust,
                  color: allChecked ? palette.crust : palette.sky,
                }}
              >
                {checkedIds.length} / {items.length}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {items.map((item) => {
                const isChecked = checkedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleToggleItem(item.id)}
                    className={`flex cursor-pointer flex-col items-start p-4 text-right transition ${
                      isChecked ? 'mc-panel' : 'mc-slot'
                    }`}
                    style={{
                      borderColor: isChecked ? palette.grass : palette.crust,
                    }}
                  >
                    <div className="mb-2 flex w-full items-center justify-between gap-2">
                      <code
                        dir="ltr"
                        className="mc-badge max-w-[75%] truncate px-2 py-0.5 font-mono text-xs font-semibold"
                        style={{
                          backgroundColor: palette.crust,
                          color: isChecked ? palette.grass : palette.sky,
                        }}
                      >
                        {item.codeTag}
                      </code>

                      <span
                        className="mc-badge flex h-6 w-6 shrink-0 items-center justify-center text-xs font-bold"
                        style={{
                          backgroundColor: isChecked ? palette.grass : palette.crust,
                          color: isChecked ? palette.crust : palette.subtext,
                        }}
                      >
                        {isChecked ? '✓' : ''}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold" style={{ color: palette.text }}>
                      {item.title}
                    </h3>
                    <p
                      className="mt-1 text-xs leading-relaxed"
                      style={{ color: palette.subtext }}
                    >
                      {item.summary}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                disabled={!allChecked}
                onClick={handleCelebrate}
                className="mc-btn mc-btn-grass cursor-pointer px-6 py-3 text-sm"
              >
                فهمتهم، احفظ في Knowledge Vault
              </button>
            </div>
          </div>
        ) : (
          <div className="relative z-10 space-y-5">
            {/* Eng. Mohamed Celebration Block */}
            <div className="mc-panel-wood p-5 text-center">
              <span
                className="mc-badge inline-block px-3 py-1 text-xs font-bold"
                style={{
                  backgroundColor: palette.yellow,
                  color: palette.crust,
                }}
              >
                Eng. Mohamed
              </span>
              <h2 className="mt-2 text-lg font-bold sm:text-xl" style={{ color: palette.text }}>
                عاش يا {displayName}، كده بقى معاكي {knowledgeVault.length} مفهوم محفوظين في الـ Knowledge Vault.
              </h2>
            </div>

            {/* New Knowledge Earned */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold" style={{ color: palette.sky }}>
                New Concepts Learned
              </h3>
              <div className="flex flex-wrap gap-2">
                {items.map((item) => (
                  <span
                    key={item.id}
                    className="mc-badge px-3 py-1 text-xs font-bold"
                    style={{
                      backgroundColor: palette.grass,
                      color: palette.crust,
                    }}
                  >
                    {item.title} ({item.codeTag})
                  </span>
                ))}
              </div>
            </div>

            {/* Previous Lessons Cumulative Recall */}
            <div className="mc-slot p-4">
              {previousGrouped.length > 0 ? (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold" style={{ color: palette.yellow }}>
                    Saved in Knowledge Vault
                  </h3>
                  {previousGrouped.map((group) => (
                    <div key={group.pageId} className="space-y-1.5">
                      <p className="text-xs font-bold" style={{ color: palette.sand }}>
                        Lesson {group.pageId}: {group.pageTitle}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {group.items.map((prevItem) => (
                          <span
                            key={prevItem.id}
                            className="mc-badge px-2.5 py-1 text-xs"
                            style={{
                              backgroundColor: palette.base,
                              color: palette.text,
                            }}
                          >
                            {prevItem.title}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs leading-relaxed sm:text-sm" style={{ color: palette.subtext }}>
                  دي أول مفاهيم تتحفظ في الـ Knowledge Vault، وكل درس جديد هيتضاف هنا.
                </p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  if (typeof onFinish === 'function') {
                    onFinish();
                  }
                  const completedPages = useGameStore.getState().completedPages || [];
                  const level1Pages = LEVELS_REGISTRY[0]?.pages || [];
                  const allLevel1Done =
                    level1Pages.length > 0 &&
                    level1Pages.every((page) => completedPages.includes(page.id));
                  if (allLevel1Done && !level1FinaleWatched) {
                    openLevel1Finale();
                    return;
                  }

                  const level2Pages = LEVELS_REGISTRY[1]?.pages || [];
                  const allLevel2Done =
                    level2Pages.length > 0 &&
                    level2Pages.every((page) => completedPages.includes(page.id));
                  if ((pageId === 204 || allLevel2Done) && allLevel2Done && !level2FinaleWatched) {
                    openLevel2Finale();
                  }
                }}
                className="mc-btn mc-btn-water cursor-pointer px-6 py-3 text-sm"
              >
                رجوع للخريطة
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
