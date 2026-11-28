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
    <header className="pointer-events-none fixed inset-x-0 top-0 z-10 flex flex-wrap items-center justify-between gap-3 p-4">
      {/* Player Card */}
      <div
        className="pointer-events-auto flex items-center gap-3 rounded-full border py-1.5 pl-2 pr-4 shadow-xl backdrop-blur-xl"
        style={{
          backgroundColor: `${palette.base}cc`,
          borderColor: `${palette.surface2}80`,
        }}
      >
        <div
          className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border"
          style={{
            backgroundColor: palette.surface0,
            borderColor: palette.blue,
          }}
        >
          {userImage ? (
            <img
              src={userImage}
              alt={`Eng. ${userName}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-sm font-bold" style={{ color: palette.blue }}>
              {userName.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <span
          className="text-sm font-semibold tracking-wide"
          style={{ color: palette.text }}
        >
          Eng. {userName}
        </span>
      </div>

      {/* Active Contract Card */}
      <div
        dir="rtl"
        className="pointer-events-auto flex flex-wrap items-center gap-2.5 rounded-full border px-4 py-2 text-xs shadow-xl backdrop-blur-xl"
        style={{
          backgroundColor: `${palette.base}cc`,
          borderColor: `${palette.surface2}80`,
          color: palette.text,
        }}
      >
        <span
          className="rounded-full px-2.5 py-0.5 font-bold"
          style={{
            backgroundColor: `${palette.mauve}26`,
            color: palette.mauve,
          }}
        >
          Ticket {ticket.id}
        </span>
        <span style={{ color: palette.surface2 }}>|</span>
        <span className="font-semibold" style={{ color: palette.text }}>
          {ticket.clientName}
        </span>
        <span style={{ color: palette.surface2 }}>|</span>
        <span
          className="font-bold"
          style={{ color: palette.green }}
        >
          {ticket.budget}
        </span>
        <span style={{ color: palette.surface2 }}>|</span>
        <span style={{ color: palette.subtext }}>{ticket.title}</span>
      </div>

      {/* Mastery Progress Bar */}
      <div
        className="pointer-events-auto flex min-w-[200px] items-center gap-3 rounded-full border px-4 py-2 shadow-xl backdrop-blur-xl"
        style={{
          backgroundColor: `${palette.base}cc`,
          borderColor: `${palette.surface2}80`,
        }}
      >
        <span
          className="text-xs font-semibold"
          style={{ color: palette.subtext }}
        >
          Mastery
        </span>
        <div
          className="h-2 flex-1 overflow-hidden rounded-full"
          style={{ backgroundColor: palette.crust }}
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${clampedProgress}%`,
              background: `linear-gradient(90deg, ${palette.blue}, ${palette.green})`,
            }}
          />
        </div>
        <span
          className="text-xs font-bold tabular-nums"
          style={{ color: palette.sky }}
        >
          {clampedProgress}%
        </span>
      </div>
    </header>
  );
}
