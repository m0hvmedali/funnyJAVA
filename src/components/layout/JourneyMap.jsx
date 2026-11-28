import { useGameStore } from '../../store/useGameStore';
import { LEVELS_REGISTRY } from '../../levels/levelsRegistry';
import { palette } from '../../theme/palette';
import {
  LEVEL1_FINALE_DOWNLOAD_NAME,
  LEVEL1_FINALE_VIDEO_SRC,
} from '../ui/Level1FinaleModal';

export function StudioMapTopBar() {
  const userName = useGameStore((state) => state.userName);
  const userImage = useGameStore((state) => state.userImage);
  const xp = useGameStore((state) => state.xp);
  const streak = useGameStore((state) => state.streak);
  const soundEnabled = useGameStore((state) => state.soundEnabled);
  const knowledgeVault = useGameStore((state) => state.knowledgeVault);
  const completedPages = useGameStore((state) => state.completedPages);
  const level1FinaleWatched = useGameStore((state) => state.level1FinaleWatched);
  const setVaultOpen = useGameStore((state) => state.setVaultOpen);
  const setMapComputerOpen = useGameStore((state) => state.setMapComputerOpen);
  const toggleSound = useGameStore((state) => state.toggleSound);
  const openLevel1Finale = useGameStore((state) => state.openLevel1Finale);

  const level1Pages = LEVELS_REGISTRY[0]?.pages || [];
  const level1Completed =
    level1Pages.length > 0 && level1Pages.every((page) => completedPages.includes(page.id));
  const canAccessFinale = level1Completed || level1FinaleWatched;

  const displayName = userName.trim() || 'Developer';

  return (
    <header
      dir="rtl"
      className="mc-panel-wood fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between gap-2 px-3 sm:px-5"
    >
      <div className="flex items-center gap-2.5">
        <div
          className="mc-slot flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden"
          style={{ borderColor: palette.grass }}
        >
          {userImage ? (
            <img
              src={userImage}
              alt={`Eng. ${displayName}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="font-mono text-xs font-bold" style={{ color: palette.grass }}>
              {displayName.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <span className="text-xs font-bold sm:text-sm" style={{ color: palette.text }}>
          Eng. {displayName}
        </span>
        <span className="hidden text-xs sm:inline-block" style={{ color: palette.subtext }}>
          اختاري Level 1 من الخريطة اللي وراكي
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setMapComputerOpen(true)}
          className="mc-btn mc-btn-grass cursor-pointer px-3 py-1 text-xs"
        >
          Open Level 1
        </button>

        <button
          type="button"
          onClick={() => setVaultOpen(true)}
          className="mc-btn mc-btn-gold cursor-pointer px-2.5 py-1 text-xs"
        >
          Knowledge Vault ({knowledgeVault.length})
        </button>

        {canAccessFinale && (
          <>
            <button
              type="button"
              onClick={openLevel1Finale}
              className="mc-btn mc-btn-grass cursor-pointer px-2.5 py-1 text-xs"
            >
              إعادة الفيديو
            </button>
            <a
              href={LEVEL1_FINALE_VIDEO_SRC}
              download={LEVEL1_FINALE_DOWNLOAD_NAME}
              className="mc-btn mc-btn-water inline-flex items-center cursor-pointer px-2.5 py-1 text-xs no-underline"
            >
              تحميل الفيديو
            </a>
          </>
        )}

        <button
          type="button"
          onClick={toggleSound}
          className="mc-btn mc-btn-stone cursor-pointer px-2.5 py-1 text-xs"
        >
          {soundEnabled ? 'Sound ON' : 'Muted'}
        </button>

        <span
          className="mc-badge px-2.5 py-1 font-mono text-xs font-bold"
          style={{ backgroundColor: palette.crust, color: palette.yellow }}
        >
          {xp} XP
        </span>

        <span
          className="mc-badge hidden px-2.5 py-1 font-mono text-xs font-bold sm:inline-block"
          style={{ backgroundColor: palette.crust, color: palette.sky }}
        >
          {streak} Streak
        </span>
      </div>
    </header>
  );
}

export default function JourneyMap() {
  const userName = useGameStore((state) => state.userName);
  const userImage = useGameStore((state) => state.userImage);
  const xp = useGameStore((state) => state.xp);
  const streak = useGameStore((state) => state.streak);
  const completedPages = useGameStore((state) => state.completedPages);
  const knowledgeVault = useGameStore((state) => state.knowledgeVault);
  const level1FinaleWatched = useGameStore((state) => state.level1FinaleWatched);
  const devUnlockAll = useGameStore((state) => state.devUnlockAll);
  const setActivePage = useGameStore((state) => state.setActivePage);
  const setVaultOpen = useGameStore((state) => state.setVaultOpen);
  const setMapComputerOpen = useGameStore((state) => state.setMapComputerOpen);
  const openLevel1Finale = useGameStore((state) => state.openLevel1Finale);

  const displayName = userName.trim() || 'Developer';
  const activeLevel = LEVELS_REGISTRY[0];
  const totalLessons = activeLevel.pages.length;
  const completedCount = activeLevel.pages.filter((p) => completedPages.includes(p.id)).length;
  const progressPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
  const canAccessFinale = (totalLessons > 0 && completedCount === totalLessons) || level1FinaleWatched;

  return (
    <div
      dir="rtl"
      className="h-full w-full overflow-y-auto p-4 sm:p-5"
      style={{ backgroundColor: palette.mantle, color: palette.text }}
    >
      <div className="mx-auto max-w-4xl space-y-3.5">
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
              onClick={() => setVaultOpen(true)}
              className="mc-btn mc-btn-gold cursor-pointer px-3.5 py-1.5 text-xs"
            >
              Knowledge Vault ({knowledgeVault.length})
            </button>
            {canAccessFinale && (
              <>
                <button
                  type="button"
                  onClick={openLevel1Finale}
                  className="mc-btn mc-btn-grass cursor-pointer px-3 py-1.5 text-xs"
                >
                  إعادة الفيديو
                </button>
                <a
                  href={LEVEL1_FINALE_VIDEO_SRC}
                  download={LEVEL1_FINALE_DOWNLOAD_NAME}
                  className="mc-btn mc-btn-water inline-flex items-center cursor-pointer px-3 py-1.5 text-xs no-underline"
                >
                  تحميل الفيديو
                </a>
              </>
            )}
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

        {/* Level 1 Quest Card */}
        <div className="mc-panel-grass p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span
                dir="ltr"
                className="mc-badge inline-block px-2.5 py-0.5 font-mono text-xs font-bold"
                style={{ backgroundColor: palette.water, color: palette.text }}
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
                          ? palette.water
                          : palette.crust,
                      color: isCompleted ? palette.crust : palette.text,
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
  );
}
