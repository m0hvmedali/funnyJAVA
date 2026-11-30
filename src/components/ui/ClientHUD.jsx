import { useGameStore } from '../../store/useGameStore';
import { scene1Data } from '../../data/level1_scene1';
import { palette } from '../../theme/palette';

export default function ClientHUD() {
  const userName = useGameStore((state) => state.userName);
  const userImage = useGameStore((state) => state.userImage);
  const masteryProgress = useGameStore((state) => state.masteryProgress);

  const { ticket } = scene1Data;
  const clampedProgress = Math.max(0, Math.min(100, masteryProgress));

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-10 flex justify-center p-3 sm:p-4">
      <div
        className="coddy-mirror-panel pointer-events-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2"
        style={{ color: palette.text }}
      >
        {/* Player Pill */}
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-[#F472B6]/40"
            style={{ backgroundColor: palette.base }}
          >
            {userImage ? (
              <img
                src={userImage}
                alt={`Eng. ${userName}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xs font-bold" style={{ color: palette.pink }}>
                {userName.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <span className="text-xs font-semibold tracking-wide text-[#FDF2F8] sm:text-sm">
            Eng. {userName}
          </span>
        </div>

        <span className="hidden h-5 w-px bg-white/10 md:inline-block" />

        {/* Active Contract Info */}
        <div dir="rtl" className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="rounded-full border border-[#F472B6]/30 bg-[#F472B6]/10 px-2.5 py-0.5 font-semibold text-[#FBCFE8]">
            Ticket {ticket.id}
          </span>
          <span className="h-4 w-px bg-white/10" />
          <span className="font-semibold text-[#FDF2F8]">{ticket.clientName}</span>
          <span className="h-4 w-px bg-white/10" />
          <span className="font-bold text-[#34D399]">{ticket.budget}</span>
          <span className="h-4 w-px bg-white/10" />
          <span style={{ color: palette.subtext }}>{ticket.title}</span>
        </div>

        <span className="hidden h-5 w-px bg-white/10 md:inline-block" />

        {/* Mastery Progress Bar */}
        <div className="flex min-w-[180px] items-center gap-2.5">
          <span className="text-xs font-semibold" style={{ color: palette.subtext }}>
            Mastery
          </span>
          <div className="mc-progress-track h-2 flex-1 overflow-hidden">
            <div
              className="mc-progress-fill h-full transition-all duration-300"
              style={{ width: `${clampedProgress}%` }}
            />
          </div>
          <span className="font-mono text-xs font-bold tabular-nums text-[#FBCFE8]">
            {clampedProgress}%
          </span>
        </div>
      </div>
    </header>
  );
}
