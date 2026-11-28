import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';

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

  /* Desk Mode: Mounted Inside 3D In-World Voxel Monitor (<Html transform>) */
  return (
    <div
      dir="rtl"
      className="flex h-full w-full flex-row gap-3 p-3"
      style={{ backgroundColor: palette.crust }}
    >
      {/* Right Column (42%): Stone & Wood Notes / Guidelines */}
      <section className="mc-panel-stone flex h-full w-[42%] min-w-0 shrink-0 flex-col overflow-y-auto p-3.5">
        {rightPanel}
      </section>

      {/* Left Column (58%): Monaco IDE / Interactive Voxel Game */}
      <section className="mc-panel flex h-full min-h-0 w-[58%] min-w-0 flex-1 flex-col overflow-hidden">
        {leftPanel}
      </section>
    </div>
  );
}
