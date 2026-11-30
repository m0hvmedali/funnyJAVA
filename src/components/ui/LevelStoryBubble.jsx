import { LEVELS_REGISTRY } from '../../levels/levelsRegistry';
import { useGameStore } from '../../store/useGameStore';

export default function LevelStoryBubble() {
  const hoveredLevelId = useGameStore((state) => state.hoveredLevelId);
  const completedPages = useGameStore((state) => state.completedPages);
  const devUnlockAll = useGameStore((state) => state.devUnlockAll);

  if (!hoveredLevelId) return null;

  const level = LEVELS_REGISTRY.find((l) => l.id === hoveredLevelId);
  if (!level) return null;

  const isOpen = level.unlocked || devUnlockAll;
  const totalCount = level.pages.length;
  const completedCount = level.pages.filter((p) => completedPages.includes(p.id)).length;
  const isCompleted =
    isOpen && ((totalCount > 0 && completedCount === totalCount) || level.status === 'completed');

  return (
    <div
      dir="rtl"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4"
    >
      <div className="coddy-mirror-panel w-full max-w-xl animate-[fadeIn_160ms_ease-out] px-5 py-3.5 shadow-2xl transition-all duration-200">
        {/* Top Row: Level Badge + Arabic Title + Status */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              dir="ltr"
              className="rounded-full border border-[#F472B6]/45 bg-[#F472B6]/15 px-2.5 py-0.5 font-mono text-xs font-extrabold text-[#FBCFE8]"
            >
              LVL {level.id}
            </span>
            <h3 className="text-sm font-extrabold text-[#FFF5FA] sm:text-base">
              {level.title}
            </h3>
          </div>

          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
              isCompleted
                ? 'border-[#34D399]/40 bg-[#34D399]/15 text-[#34D399]'
                : isOpen
                  ? 'border-[#F472B6]/45 bg-[#F472B6]/20 text-[#FBCFE8]'
                  : 'border-white/15 bg-white/10 text-[#DFCFE8]'
            }`}
          >
            {isCompleted ? '✅ مكتمل' : isOpen ? '✨ مفتوح الآن' : '🔒 قريباً'}
          </span>
        </div>

        {/* Middle: Story Snippet */}
        <p className="mt-2 text-xs leading-relaxed text-[#FFF5FA] sm:text-sm">
          {level.story}
        </p>

        {/* Bottom Row: Java Topic Badge + Action Hint */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2">
          <span
            dir="ltr"
            className="rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#7DD3FC]"
          >
            {level.topic}
          </span>

          <span className="text-[11px] font-semibold text-[#FBCFE8]">
            {isOpen ? 'اضغطي على الجزيرة للدخول ↵' : 'قريباً في التحديث الجاي ✨'}
          </span>
        </div>
      </div>
    </div>
  );
}
