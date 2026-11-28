import { useGameStore } from '../../store/useGameStore';
import { LEVELS_REGISTRY } from '../../levels/levelsRegistry';
import { palette } from '../../theme/palette';

export default function LevelNavigator() {
  const userName = useGameStore((state) => state.userName);
  const userImage = useGameStore((state) => state.userImage);
  const xp = useGameStore((state) => state.xp);
  const streak = useGameStore((state) => state.streak);
  const combo = useGameStore((state) => state.combo);
  const soundEnabled = useGameStore((state) => state.soundEnabled);
  const knowledgeVault = useGameStore((state) => state.knowledgeVault);
  const activeLevelId = useGameStore((state) => state.activeLevelId);
  const activePageId = useGameStore((state) => state.activePageId);
  const workspaceMode = useGameStore((state) => state.workspaceMode);
  const studioFocusMode = useGameStore((state) => state.studioFocusMode);
  const setViewMode = useGameStore((state) => state.setViewMode);
  const toggleStudioFocusMode = useGameStore((state) => state.toggleStudioFocusMode);
  const toggleSound = useGameStore((state) => state.toggleSound);
  const setVaultOpen = useGameStore((state) => state.setVaultOpen);

  const displayName = userName.trim() || 'Developer';
  const currentLevel =
    LEVELS_REGISTRY.find((lvl) => lvl.id === activeLevelId) || LEVELS_REGISTRY[0];
  const totalPages = currentLevel.pages.length;
  const pageIdx = currentLevel.pages.findIndex((p) => p.id === activePageId);
  const displayLessonNum = pageIdx >= 0 ? pageIdx + 1 : activePageId;

  return (
    <header
      dir="rtl"
      className="mc-panel-wood fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between gap-2 px-3 sm:px-5"
    >
      {/* Right (RTL start): Back to Map + Lesson Indicator + Studio Peek */}
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={() => setViewMode('map')}
          className="mc-btn mc-btn-stone cursor-pointer px-3 py-1 text-xs"
        >
          Lesson Map
        </button>

        <span
          className="mc-badge hidden px-2.5 py-1 font-mono text-xs font-bold sm:inline-block"
          style={{ backgroundColor: palette.crust, color: palette.sky }}
        >
          Lesson {displayLessonNum} / {totalPages}
        </span>

        {workspaceMode === 'desk' && (
          <button
            type="button"
            onClick={toggleStudioFocusMode}
            className={`mc-btn cursor-pointer px-3 py-1 text-xs ${
              studioFocusMode ? 'mc-btn-grass' : 'mc-btn-water'
            }`}
          >
            {studioFocusMode ? 'Back to Code' : 'View Studio'}
          </button>
        )}
      </div>

      {/* Left (RTL end): Combo, Vault, Sound, XP, Streak, and Player Slot */}
      <div className="flex items-center gap-2">
        {combo >= 3 && (
          <span
            className="mc-badge px-2.5 py-1 font-mono text-xs font-extrabold"
            style={{
              backgroundColor: combo >= 10 ? palette.grass : palette.yellow,
              color: palette.crust,
            }}
          >
            {combo}x
          </span>
        )}

        <button
          type="button"
          onClick={() => setVaultOpen(true)}
          className="mc-btn mc-btn-gold cursor-pointer px-2.5 py-1 text-xs"
        >
          Vault ({knowledgeVault.length})
        </button>

        <button
          type="button"
          onClick={toggleSound}
          title={soundEnabled ? 'Mute Sound' : 'Enable Sound'}
          className="mc-btn mc-btn-stone cursor-pointer px-2.5 py-1 text-xs"
        >
          {soundEnabled ? 'Sound ON' : 'Muted'}
        </button>

        <span
          className="mc-badge px-2.5 py-1 font-mono text-xs font-bold"
          style={{
            backgroundColor: palette.crust,
            color: palette.yellow,
          }}
        >
          {xp} XP
        </span>

        <span
          className="mc-badge hidden px-2.5 py-1 font-mono text-xs font-bold sm:inline-block"
          style={{
            backgroundColor: palette.crust,
            color: palette.sky,
          }}
        >
          {streak} Streak
        </span>

        <div
          className="mc-slot flex items-center gap-2 py-0.5 pl-2 pr-2.5"
        >
          <div
            className="flex h-6 w-6 items-center justify-center overflow-hidden border border-black"
            style={{ backgroundColor: palette.base }}
          >
            {userImage ? (
              <img
                src={userImage}
                alt={`Eng. ${displayName}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="font-mono text-[11px] font-bold" style={{ color: palette.grass }}>
                {displayName.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <span className="text-xs font-bold" style={{ color: palette.text }}>
            Eng. {displayName}
          </span>
        </div>
      </div>
    </header>
  );
}
