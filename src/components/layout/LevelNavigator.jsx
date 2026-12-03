import { useGameStore } from '../../store/useGameStore';
import { LEVELS_REGISTRY } from '../../levels/levelsRegistry';
import { palette } from '../../theme/palette';

export function FloatingGameHUD({ isLessonView = false }) {
  const userName = useGameStore((state) => state.userName);
  const userImage = useGameStore((state) => state.userImage);
  const xp = useGameStore((state) => state.xp);
  const streak = useGameStore((state) => state.streak);
  const combo = useGameStore((state) => state.combo);
  const soundEnabled = useGameStore((state) => state.soundEnabled);
  const knowledgeVault = useGameStore((state) => state.knowledgeVault);
  const isVaultOpen = useGameStore((state) => state.isVaultOpen);
  const isRewardsGalleryOpen = useGameStore((state) => state.isRewardsGalleryOpen);
  const isLecturesNotesOpen = useGameStore((state) => state.isLecturesNotesOpen);
  const activeLevelId = useGameStore((state) => state.activeLevelId);
  const activePageId = useGameStore((state) => state.activePageId);
  const workspaceMode = useGameStore((state) => state.workspaceMode);
  const studioFocusMode = useGameStore((state) => state.studioFocusMode);
  const mapComputerOpen = useGameStore((state) => state.mapComputerOpen);
  const setViewMode = useGameStore((state) => state.setViewMode);
  const setMapComputerOpen = useGameStore((state) => state.setMapComputerOpen);
  const toggleStudioFocusMode = useGameStore((state) => state.toggleStudioFocusMode);
  const toggleSound = useGameStore((state) => state.toggleSound);
  const setVaultOpen = useGameStore((state) => state.setVaultOpen);
  const openRewardsGallery = useGameStore((state) => state.openRewardsGallery);
  const closeRewardsGallery = useGameStore((state) => state.closeRewardsGallery);
  const setLecturesNotesOpen = useGameStore((state) => state.setLecturesNotesOpen);

  const displayName = userName.trim() || 'Developer';
  const currentLevel =
    LEVELS_REGISTRY.find((lvl) => lvl.id === activeLevelId) || LEVELS_REGISTRY[0];
  const totalPages = currentLevel.pages.length;
  const pageIdx = currentLevel.pages.findIndex((p) => p.id === activePageId);
  const displayLessonNum = pageIdx >= 0 ? pageIdx + 1 : activePageId;

  const isMapHighlighted = !isLessonView && mapComputerOpen;

  return (
    <header
      dir="rtl"
      className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-3 p-3 sm:p-4"
      style={{ color: palette.text }}
    >
      {/* Top-Right (RTL Start): Compact Floating Player Card */}
      <div className="coddy-mirror-panel pointer-events-auto flex items-center gap-3 !rounded-2xl px-3.5 py-2">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#F472B6]"
          style={{
            backgroundColor: palette.base,
            boxShadow: '0 0 14px rgba(244, 114, 182, 0.50)',
          }}
        >
          {userImage ? (
            <img
              src={userImage}
              alt={`Eng. ${displayName}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="font-mono text-sm font-bold" style={{ color: palette.pink }}>
              {displayName.charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate text-xs font-extrabold tracking-wide text-[#FFF5FA] sm:text-sm">
              Eng. {displayName}
            </span>
            {combo >= 3 && (
              <span className="rounded-full border border-[#FBBF24]/40 bg-[#FBBF24]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#FDE68A]">
                {combo}x
              </span>
            )}
          </div>

          <div className="mt-1 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#FFF5FA]">
              <span className="text-[#FBBF24]">⚡</span>
              <span>{xp} XP</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#FFF5FA]">
              <span className="text-[#F472B6]">🔥</span>
              <span>{streak} Day</span>
            </span>
          </div>
        </div>
      </div>

      {/* Top-Center: Lesson Station Pill (ONLY visible inside a lesson) */}
      {isLessonView && (
        <div className="coddy-mirror-panel pointer-events-auto hidden items-center gap-2.5 !rounded-full px-4 py-2 md:flex">
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className="cursor-pointer rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-bold text-[#FFF5FA] transition hover:border-[#F472B6]/60 hover:bg-[#F472B6]/20"
          >
            ← الخريطة
          </button>

          <span className="h-4 w-px bg-white/15" />

          <span className="font-mono text-xs font-bold text-[#FBCFE8]">
            Station {displayLessonNum} • Lesson {displayLessonNum}/{totalPages}
          </span>

          {workspaceMode === 'desk' && (
            <>
              <span className="h-4 w-px bg-white/15" />
              <button
                type="button"
                onClick={toggleStudioFocusMode}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition ${
                  studioFocusMode
                    ? 'coddy-btn-success !rounded-full'
                    : 'border border-white/15 bg-white/10 text-[#FFF5FA] hover:border-[#F472B6]/60'
                }`}
              >
                {studioFocusMode ? 'Back to Code' : 'View Studio'}
              </button>
            </>
          )}
        </div>
      )}

      {/* Top-Left (RTL End): Arcade Game Dock */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            setVaultOpen(false);
            closeRewardsGallery();
            if (isLessonView) {
              setViewMode('map');
            } else {
              setMapComputerOpen(!mapComputerOpen);
            }
          }}
          className={`cursor-pointer rounded-xl border-b-2 px-3 py-2 text-xs font-bold shadow-lg backdrop-blur-md transition-all active:translate-y-[1px] ${
            isMapHighlighted
              ? 'border-[#F472B6] bg-[#DB2777] text-white shadow-[0_0_18px_rgba(219,39,119,0.55)]'
              : 'border-[#4E396B] bg-[#2A1F3D]/90 text-[#FFF5FA] hover:border-[#F472B6]/60 hover:bg-[#352849]'
          }`}
        >
          🗺️ الخريطة
        </button>

        <button
          type="button"
          onClick={() => {
            setVaultOpen(false);
            closeRewardsGallery();
            setLecturesNotesOpen(!isLecturesNotesOpen);
          }}
          className={`cursor-pointer rounded-xl border-b-2 px-3 py-2 text-xs font-bold shadow-lg backdrop-blur-md transition-all active:translate-y-[1px] ${
            isLecturesNotesOpen
              ? 'border-[#34D399] bg-[#059669] text-white shadow-[0_0_18px_rgba(52,211,153,0.45)]'
              : 'border border-[#34D399]/35 border-b-[#059669]/70 bg-[#2A1F3D]/90 text-[#FFF5FA] hover:border-[#34D399] hover:bg-[#352849]'
          }`}
        >
          📚 Lectures notes
        </button>

        <button
          type="button"
          onClick={() => {
            setVaultOpen(false);
            setLecturesNotesOpen(false);
            if (isRewardsGalleryOpen) {
              closeRewardsGallery();
            } else {
              openRewardsGallery(activeLevelId);
            }
          }}
          className="cursor-pointer rounded-xl border border-[#FBBF24]/35 border-b-2 border-b-[#D97706]/60 bg-[#2A1F3D]/90 px-3 py-2 text-xs font-bold text-[#FFF5FA] shadow-lg backdrop-blur-md transition-all hover:border-[#F472B6]/60 hover:bg-[#352849] active:translate-y-[1px]"
        >
          🏆 الجوائز
        </button>

        <button
          type="button"
          onClick={() => {
            closeRewardsGallery();
            setLecturesNotesOpen(false);
            setVaultOpen(!isVaultOpen);
          }}
          className="cursor-pointer rounded-xl border border-[#F472B6]/40 border-b-2 border-b-[#DB2777]/70 bg-[#2A1F3D]/90 px-3 py-2 text-xs font-bold text-[#FFF5FA] shadow-lg backdrop-blur-md transition-all hover:border-[#F472B6] hover:bg-[#352849] active:translate-y-[1px]"
        >
          💎 الخزنة ({knowledgeVault.length})
        </button>

        <button
          type="button"
          onClick={toggleSound}
          title={soundEnabled ? 'Mute Sound' : 'Enable Sound'}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 border-b-2 bg-[#2A1F3D]/90 text-sm text-[#FFF5FA] shadow-lg backdrop-blur-md transition-all hover:border-[#F472B6]/70 hover:bg-[#352849] active:translate-y-[1px]"
        >
          {soundEnabled ? '🔊' : '🔇'}
        </button>
      </div>
    </header>
  );
}

export default function LevelNavigator() {
  return <FloatingGameHUD isLessonView />;
}
