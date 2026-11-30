import { useEffect } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { LEVELS_REGISTRY } from '../../levels/levelsRegistry';
import { palette } from '../../theme/palette';
import { FloatingGameHUD } from './LevelNavigator';

export function StudioMapTopBar() {
  return <FloatingGameHUD isLessonView={false} />;
}

export function MapHoverStatusBar() {
  const hoveredLevelId = useGameStore((state) => state.hoveredLevelId);
  const completedPages = useGameStore((state) => state.completedPages);
  const devUnlockAll = useGameStore((state) => state.devUnlockAll);

  if (!hoveredLevelId) return null;

  const level = LEVELS_REGISTRY.find((l) => l.id === hoveredLevelId);
  if (!level) return null;

  const isOpen = level.unlocked || devUnlockAll;
  const totalCount = level.pages.length;
  const completedCount = level.pages.filter((p) => completedPages.includes(p.id)).length;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
      <div
        dir="ltr"
        className="coddy-mirror-panel flex items-center gap-3 !rounded-full px-4 py-1.5 text-xs font-bold shadow-xl"
      >
        <span
          className="inline-block h-2 w-2 rounded-full"
          style={{ backgroundColor: isOpen ? '#34D399' : '#94A3B8' }}
        />
        <span className="font-mono text-[#FBCFE8]">LVL {level.id}</span>
        <span className="h-3.5 w-px bg-white/15" />
        <span className="text-[#FFF5FA]">{level.title.replace(/^Level \d+:\s*/, '')}</span>
        <span className="h-3.5 w-px bg-white/15" />
        <span
          className="font-mono text-[11px]"
          style={{ color: isOpen ? '#34D399' : '#DFCFE8' }}
        >
          {isOpen ? `OPEN • ${completedCount}/${totalCount}` : 'LOCKED'}
        </span>
      </div>
    </div>
  );
}

export default function JourneyMap() {
  const userName = useGameStore((state) => state.userName);
  const userImage = useGameStore((state) => state.userImage);
  const xp = useGameStore((state) => state.xp);
  const streak = useGameStore((state) => state.streak);
  const completedPages = useGameStore((state) => state.completedPages);
  const knowledgeVault = useGameStore((state) => state.knowledgeVault);
  const activeLevelId = useGameStore((state) => state.activeLevelId);
  const devUnlockAll = useGameStore((state) => state.devUnlockAll);
  const setActivePage = useGameStore((state) => state.setActivePage);
  const setActiveLevelId = useGameStore((state) => state.setActiveLevelId);
  const setVaultOpen = useGameStore((state) => state.setVaultOpen);
  const setMapComputerOpen = useGameStore((state) => state.setMapComputerOpen);
  const openRewardsGallery = useGameStore((state) => state.openRewardsGallery);

  const displayName = userName.trim() || 'Developer';
  const unlockedLevels = LEVELS_REGISTRY.filter((lvl) => lvl.unlocked || devUnlockAll);
  const activeLevel =
    LEVELS_REGISTRY.find((lvl) => lvl.id === activeLevelId && (lvl.unlocked || devUnlockAll)) ||
    LEVELS_REGISTRY[0];
  const totalLessons = activeLevel.pages.length;
  const completedCount = activeLevel.pages.filter((p) => completedPages.includes(p.id)).length;
  const progressPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMapComputerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setMapComputerOpen]);

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-40 flex justify-end bg-black/50 p-3 backdrop-blur-sm sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) setMapComputerOpen(false);
      }}
    >
      <div
        className="coddy-mirror-panel flex h-full w-full max-w-2xl flex-col overflow-y-auto p-4 sm:p-5"
        style={{ color: palette.text }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-3.5">
        {/* Top Computer Bar */}
        <header className="mc-panel-wood flex flex-wrap items-center justify-between gap-3 p-3.5">
          <div className="flex items-center gap-3">
            <div
              className="mc-slot flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden"
              style={{ borderColor: palette.grass }}
            >
              {userImage ? (
                <img
                  src={userImage}
                  alt={`Eng. ${displayName}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-mono text-base font-bold" style={{ color: palette.grass }}>
                  {displayName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <p className="text-sm font-bold" style={{ color: palette.text }}>
                Eng. {displayName}
              </p>
              <p className="text-xs" style={{ color: palette.subtext }}>
                Java Basics Computer
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMapComputerOpen(false)}
              className="mc-btn mc-btn-stone cursor-pointer px-3 py-1.5 text-xs"
            >
              Back to Studio Map
            </button>
            <button
              type="button"
              onClick={() => openRewardsGallery(activeLevel.id)}
              className="cursor-pointer rounded-lg border border-[#F472B6]/40 bg-[#F472B6]/10 px-3.5 py-1.5 text-xs font-semibold text-[#FDF2F8] transition-all duration-200 hover:border-[#F472B6]/70 hover:bg-[#F472B6]/20"
            >
              🏆 الجوائز والشهادات
            </button>
            <button
              type="button"
              onClick={() => setVaultOpen(true)}
              className="mc-btn mc-btn-water cursor-pointer px-3.5 py-1.5 text-xs"
            >
              Knowledge Vault ({knowledgeVault.length})
            </button>
            <span
              className="mc-badge px-3 py-1.5 font-mono text-xs font-bold"
              style={{ backgroundColor: palette.crust, color: palette.yellow }}
            >
              {xp} XP
            </span>
            <span
              className="mc-badge px-3 py-1.5 font-mono text-xs font-bold"
              style={{ backgroundColor: palette.crust, color: palette.sky }}
            >
              {streak} Streak
            </span>
          </div>
        </header>

        {/* Unlocked Level Switcher Tabs */}
        {unlockedLevels.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            {unlockedLevels.map((lvl) => {
              const isSelected = lvl.id === activeLevel.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setActiveLevelId(lvl.id)}
                  className={`mc-btn cursor-pointer px-3.5 py-1.5 text-xs ${
                    isSelected ? 'mc-btn-grass' : 'mc-btn-stone'
                  }`}
                >
                  Level {lvl.id}
                </button>
              );
            })}
          </div>
        )}

        {/* Active Level Quest Card */}
        <div className="mc-panel-grass p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span
                dir="ltr"
                className="mc-badge inline-block px-2.5 py-0.5 font-mono text-xs font-bold"
                style={{ backgroundColor: palette.pink, color: palette.crust }}
              >
                Level {activeLevel.id}
              </span>
              <h1
                dir="ltr"
                className="mt-2 text-lg font-bold sm:text-xl"
                style={{ color: palette.text }}
              >
                {activeLevel.title}
              </h1>
            </div>

            <span
              className="mc-slot px-3 py-1.5 font-mono text-xs font-bold tabular-nums"
              style={{ color: palette.sky }}
            >
              {completedCount} / {totalLessons} Lessons
            </span>
          </div>

          <div className="mc-progress-track mt-3.5 h-3.5 w-full overflow-hidden">
            <div
              className="mc-progress-fill h-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* 7 Completed Lessons of Level 1 */}
        <div className="space-y-2.5">
          {activeLevel.pages.map((page, idx) => {
            const isCompleted = completedPages.includes(page.id);
            const prevPage = idx > 0 ? activeLevel.pages[idx - 1] : null;
            const isUnlocked =
              page.implemented &&
              (idx === 0 ||
                (prevPage && completedPages.includes(prevPage.id)) ||
                devUnlockAll ||
                isCompleted);

            return (
              <div
                key={page.id}
                className={`flex flex-wrap items-center justify-between gap-3 p-3.5 transition ${
                  isUnlocked ? 'mc-panel-stone' : 'mc-slot'
                }`}
                style={{ opacity: isUnlocked ? 1 : 0.72 }}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <div
                    className="mc-badge flex h-9 w-9 shrink-0 items-center justify-center font-mono text-sm font-bold"
                    style={{
                      backgroundColor: isCompleted
                        ? palette.grass
                        : isUnlocked
                          ? palette.pink
                          : palette.crust,
                      color: isCompleted || isUnlocked ? palette.crust : palette.text,
                    }}
                  >
                    {isCompleted ? '✓' : idx + 1}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2
                      dir="ltr"
                      className="break-words text-right text-sm font-bold sm:text-base"
                      style={{ color: palette.text }}
                    >
                      {page.title}
                    </h2>
                    <p
                      className="mt-0.5 break-words text-xs"
                      style={{ color: palette.subtext }}
                    >
                      {page.description}
                    </p>
                  </div>
                </div>

                {isCompleted ? (
                  <button
                    type="button"
                    onClick={() => setActivePage(activeLevel.id, page.id)}
                    className="mc-btn mc-btn-grass cursor-pointer px-4 py-2 text-xs"
                  >
                    Completed
                  </button>
                ) : isUnlocked ? (
                  <button
                    type="button"
                    onClick={() => setActivePage(activeLevel.id, page.id)}
                    className="mc-btn mc-btn-water cursor-pointer px-4 py-2 text-xs"
                  >
                    Start Lesson
                  </button>
                ) : (
                  <span
                    className="mc-badge px-4 py-2 text-xs font-bold"
                    style={{
                      backgroundColor: palette.crust,
                      color: palette.stone,
                    }}
                  >
                    Locked
                  </span>
                )}
              </div>
            );
          })}
        </div>
        </div>
      </div>
    </div>
  );
}
