import { useGameStore } from '../../store/useGameStore';

export default function WorkspaceLayout({ children, rightPanel, leftPanel }) {
  const workspaceMode = useGameStore((state) => state.workspaceMode);
  const isDeskMode = workspaceMode === 'desk';

  if (!isDeskMode) {
    /* Wide Mode: Bottom Dialogue Overlay over Full-Screen 3D Voxel World */
    return (
      <div
        dir="rtl"
        className="pointer-events-none fixed inset-0 z-10 flex h-screen w-screen flex-col overflow-hidden bg-transparent"
      >
        <div className="relative h-full w-full pt-14">{children}</div>
      </div>
    );
  }

  /* Desk Mode: Pure 2D Native HiDPI DOM Overlay (no matrix3d / CSS scale) */
  return (
    <div
      dir="rtl"
      className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-3 pb-4 pt-16 sm:px-6"
    >
      <div className="coddy-mirror-panel pointer-events-auto flex h-full max-h-[82vh] w-full max-w-6xl flex-row overflow-hidden">
        {/* Right Column (42%): Notes / Guidelines */}
        <section className="flex h-full w-[42%] min-w-0 shrink-0 flex-col overflow-y-auto border-l border-white/10 bg-white/[0.02] p-3.5">
          {rightPanel}
        </section>

        {/* Left Column (58%): Monaco IDE / Interactive Game */}
        <section className="flex h-full min-h-0 w-[58%] min-w-0 flex-1 flex-col overflow-hidden">
          {leftPanel}
        </section>
      </div>
    </div>
  );
}
