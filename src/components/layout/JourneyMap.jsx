import { useGameStore } from '../../store/useGameStore';
import { LEVELS_REGISTRY } from '../../levels/levelsRegistry';
import { palette } from '../../theme/palette';

export default function JourneyMap() {
  const userName = useGameStore((state) => state.userName);
  const userImage = useGameStore((state) => state.userImage);
  const xp = useGameStore((state) => state.xp);
  const streak = useGameStore((state) => state.streak);
  const completedPages = useGameStore((state) => state.completedPages);
  const knowledgeVault = useGameStore((state) => state.knowledgeVault);
  const devUnlockAll = useGameStore((state) => state.devUnlockAll);
  const setActivePage = useGameStore((state) => state.setActivePage);
  const setVaultOpen = useGameStore((state) => state.setVaultOpen);

  const displayName = userName.trim() || 'Developer';

  return (
    <div
      dir="rtl"
      className="h-full w-full overflow-y-auto p-5"
      style={{ backgroundColor: palette.mantle, color: palette.text }}
    >
      <div className="mx-auto max-w-4xl space-y-4">
        {/* Top Wooden Bulletin Header */}
        <header className="mc-panel-wood flex flex-wrap items-center justify-between gap-4 p-4">
          <div className="flex items-center gap-3">
            <div
              className="mc-slot flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden"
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
                مسار احتراف Java من الصفر
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setVaultOpen(true)}
              className="mc-btn mc-btn-gold cursor-pointer px-3.5 py-1.5 text-xs"
            >
              بنك المعرفة 🧠 ({knowledgeVault.length})
            </button>
            <span
              className="mc-badge px-3 py-1.5 font-mono text-xs font-bold"
              style={{ backgroundColor: palette.crust, color: palette.yellow }}
            >
              ⚡ {xp} XP
            </span>
            <span
              className="mc-badge px-3 py-1.5 font-mono text-xs font-bold"
              style={{ backgroundColor: palette.crust, color: palette.sky }}
            >
              🔥 {streak} Streak
            </span>
          </div>
        </header>

        {/* Levels & Lessons */}
        {LEVELS_REGISTRY.map((level) => {
          const totalLessons = level.pages.length;
          const completedCount = level.pages.filter((p) =>
            completedPages.includes(p.id)
          ).length;
          const progressPct = Math.round((completedCount / totalLessons) * 100);

          return (
            <section key={level.id} className="space-y-3">
              {/* Grass-Topped Level Quest Card */}
              <div className="mc-panel-grass p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span
                      className="mc-badge inline-block px-2.5 py-0.5 font-mono text-xs font-bold"
                      style={{ backgroundColor: palette.water, color: palette.text }}
                    >
                      Level {level.id}
                    </span>
                    <h1
                      className="mt-2 text-lg font-bold sm:text-xl"
                      style={{ color: palette.text }}
                    >
                      {level.title}
                    </h1>
                  </div>

                  <span
                    className="mc-slot px-3 py-1.5 font-mono text-xs font-bold tabular-nums"
                    style={{ color: palette.sky }}
                  >
                    {completedCount} / {totalLessons} Lessons
                  </span>
                </div>

                {/* Segmented Pixel Progress Bar */}
                <div className="mc-progress-track mt-3.5 h-3.5 w-full overflow-hidden">
                  <div
                    className="mc-progress-fill h-full transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* Lessons Block List */}
              <div className="space-y-2.5">
                {level.pages.map((page) => {
                  const isCompleted = completedPages.includes(page.id);
                  const isUnlocked =
                    page.implemented &&
                    (page.id === 1 ||
                      completedPages.includes(page.id - 1) ||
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
                          {isCompleted ? '✓' : page.id}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h2
                            className="break-words text-sm font-bold sm:text-base"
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
                          onClick={() => setActivePage(level.id, page.id)}
                          className="mc-btn mc-btn-grass cursor-pointer px-4 py-2 text-xs"
                        >
                          مكتمل ✓
                        </button>
                      ) : isUnlocked ? (
                        <button
                          type="button"
                          onClick={() => setActivePage(level.id, page.id)}
                          className="mc-btn mc-btn-water cursor-pointer px-4 py-2 text-xs"
                        >
                          ابدئي الدرس ▶
                        </button>
                      ) : (
                        <span
                          className="mc-badge px-4 py-2 text-xs font-bold"
                          style={{
                            backgroundColor: palette.crust,
                            color: palette.stone,
                          }}
                        >
                          مقفل 🔒
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
