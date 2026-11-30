import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';
import CodeAwareText from '../../utils/CodeAwareText';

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
          <CodeAwareText text={notesData.title} />
        </h2>
        <p
          className="mt-1 break-words text-xs leading-relaxed"
          style={{ color: palette.subtext }}
        >
          <CodeAwareText text={notesData.subtitle.replaceAll('{userName}', displayName)} />
        </p>
      </div>

      {/* Full Reference Code Block */}
      <div className="coddy-glass-card min-w-0 overflow-x-auto bg-[#0B0810]/75 p-3">
        <div className="mb-1.5 flex items-center justify-between border-b border-white/10 pb-1.5">
          <span
            dir="ltr"
            className="font-mono text-xs font-bold"
            style={{ color: palette.pink }}
          >
            {notesData.referenceFileName}
          </span>
          <span className="text-[11px]" style={{ color: palette.subtext }}>
            Reference Code
          </span>
        </div>
        <pre
          dir="ltr"
          className="overflow-x-auto text-left font-mono text-xs leading-relaxed"
          style={{ color: palette.text, unicodeBidi: 'isolate' }}
        >
          <code>{notesData.referenceCode}</code>
        </pre>
      </div>

      {/* Glossy Note Cards */}
      <div className="min-w-0 space-y-2.5">
        {notesData.cards.map((card, index) => (
          <article key={card.id} className="coddy-glass-card min-w-0 p-3.5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#F472B6]/35 bg-[#F472B6]/15 font-mono text-xs font-bold text-[#FBCFE8]">
                  {index + 1}
                </span>
                <h3
                  className="break-words text-xs font-bold sm:text-sm"
                  style={{ color: palette.softPink }}
                >
                  <CodeAwareText text={card.title} />
                </h3>
              </div>

              {card.badge && (
                <code
                  dir="ltr"
                  style={{ unicodeBidi: 'isolate', color: palette.sky }}
                  className="max-w-full break-all rounded-md border border-white/10 bg-[#0B0810]/85 px-2 py-0.5 text-left font-mono text-[11px] font-semibold"
                >
                  {card.badge}
                </code>
              )}
            </div>

            <p
              className="break-words text-xs leading-relaxed"
              style={{ color: palette.text }}
            >
              <CodeAwareText text={card.explanation.replaceAll('{userName}', displayName)} />
            </p>
          </article>
        ))}
      </div>

      {/* Sticky Action Button */}
      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={onComplete}
          className="coddy-btn-success w-full cursor-pointer px-5 py-2.5 text-xs sm:w-auto sm:text-sm"
        >
          تمام، يلا نبدأ
        </button>
      </div>
    </div>
  );
}
