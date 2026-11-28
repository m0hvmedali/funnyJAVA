import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';

export default function ConceptNotes({ notesData, onComplete }) {
  const userName = useGameStore((state) => state.userName);
  const displayName = userName.trim() || 'Developer';

  return (
    <div dir="rtl" className="min-w-0 space-y-3.5 p-1">
      {/* Header */}
      <div className="min-w-0">
        <h2
          className="break-words text-base font-bold sm:text-lg"
          style={{ color: palette.text }}
        >
          {notesData.title}
        </h2>
        <p
          className="mt-1 break-words text-xs leading-relaxed"
          style={{ color: palette.subtext }}
        >
          {notesData.subtitle.replaceAll('{userName}', displayName)}
        </p>
      </div>

      {/* Full Reference Code Block */}
      <div className="mc-slot min-w-0 overflow-x-auto p-3">
        <div className="mb-1.5 flex items-center justify-between">
          <span
            dir="ltr"
            className="font-mono text-xs font-bold"
            style={{ color: palette.sky }}
          >
            {notesData.referenceFileName}
          </span>
          <span className="text-[11px]" style={{ color: palette.subtext }}>
            مرجع الكود الكامل
          </span>
        </div>
        <pre
          dir="ltr"
          className="overflow-x-auto font-mono text-xs leading-relaxed"
          style={{ color: palette.text }}
        >
          <code>{notesData.referenceCode}</code>
        </pre>
      </div>

      {/* Blocky Note Cards */}
      <div className="min-w-0 space-y-2.5">
        {notesData.cards.map((card, index) => (
          <article key={card.id} className="mc-panel min-w-0 p-3.5">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="mc-badge inline-flex h-6 w-6 shrink-0 items-center justify-center font-mono text-xs font-bold"
                  style={{
                    backgroundColor: palette.water,
                    color: palette.text,
                  }}
                >
                  {index + 1}
                </span>
                <h3
                  className="break-words text-xs font-bold sm:text-sm"
                  style={{ color: palette.yellow }}
                >
                  {card.title}
                </h3>
              </div>

              {card.badge && (
                <code
                  dir="ltr"
                  className="mc-slot max-w-full break-all px-2 py-0.5 font-mono text-[11px] font-semibold"
                  style={{ color: palette.sky }}
                >
                  {card.badge}
                </code>
              )}
            </div>

            <p
              className="break-words text-xs leading-relaxed"
              style={{ color: palette.text }}
            >
              {card.explanation.replaceAll('{userName}', displayName)}
            </p>
          </article>
        ))}
      </div>

      {/* Sticky Action Button */}
      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={onComplete}
          className="mc-btn mc-btn-grass w-full cursor-pointer px-5 py-2.5 text-xs sm:w-auto sm:text-sm"
        >
          فهمت الملاحظات.. جاهزة للتحدي ▶
        </button>
      </div>
    </div>
  );
}
