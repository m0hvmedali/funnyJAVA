import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const STORAGE_KEY = 'dody_sticky_note_v1';

const STICKY_THEMES = [
  {
    id: 'yellow',
    label: 'أصفر',
    headerBg: '#FCD34D',
    bodyBg: '#FEF08A',
    border: '#F59E0B',
    text: '#2B1F07',
    muted: '#785A14',
    dot: '#F59E0B',
  },
  {
    id: 'pink',
    label: 'وردي',
    headerBg: '#F9A8D4',
    bodyBg: '#FCE7F3',
    border: '#EC4899',
    text: '#3B0A2A',
    muted: '#831843',
    dot: '#EC4899',
  },
  {
    id: 'mint',
    label: 'نعناعي',
    headerBg: '#6EE7B7',
    bodyBg: '#D1FAE5',
    border: '#10B981',
    text: '#062118',
    muted: '#065F46',
    dot: '#10B981',
  },
  {
    id: 'sky',
    label: 'سماوي',
    headerBg: '#7DD3FC',
    bodyBg: '#E0F2FE',
    border: '#0284C7',
    text: '#0C2438',
    muted: '#0369A1',
    dot: '#0284C7',
  },
];

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        text: typeof parsed.text === 'string' ? parsed.text : '',
        themeId: typeof parsed.themeId === 'string' ? parsed.themeId : 'yellow',
      };
    }
  } catch {
    // ignore storage errors
  }
  return { text: '', themeId: 'yellow' };
}

export default function DodyStickyNote() {
  const [isOpen, setIsOpen] = useState(false);
  const [noteState, setNoteState] = useState(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(noteState));
    } catch {
      // ignore quota/private mode errors
    }
  }, [noteState]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const theme = STICKY_THEMES.find((t) => t.id === noteState.themeId) || STICKY_THEMES[0];

  return createPortal(
    <div dir="rtl" className="pointer-events-none fixed bottom-4 right-4 z-[46] flex flex-col items-end gap-2">
      {isOpen && (
        <div
          className="pointer-events-auto flex w-72 flex-col overflow-hidden rounded-xl border-2 shadow-2xl transition-all duration-200 sm:w-80"
          style={{
            backgroundColor: theme.bodyBg,
            borderColor: theme.border,
            color: theme.text,
            boxShadow: '0 18px 45px rgba(0, 0, 0, 0.45)',
          }}
        >
          {/* Microsoft Sticky Notes Top Bar */}
          <div
            className="flex items-center justify-between px-3 py-2"
            style={{ backgroundColor: theme.headerBg }}
          >
            <div className="flex items-center gap-2">
              <span className="text-sm">📝</span>
              <span dir="ltr" className="text-xs font-extrabold tracking-wide">
                Dody sticky note
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Color Swatches */}
              {STICKY_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  title={t.label}
                  onClick={() => setNoteState((prev) => ({ ...prev, themeId: t.id }))}
                  className="h-3.5 w-3.5 cursor-pointer rounded-full border transition-transform hover:scale-110"
                  style={{
                    backgroundColor: t.dot,
                    borderColor: noteState.themeId === t.id ? '#16111C' : 'rgba(0,0,0,0.2)',
                  }}
                />
              ))}

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="إغلاق"
                className="mr-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-xs font-black transition hover:bg-black/15"
                style={{ color: theme.text }}
              >
                ✕
              </button>
            </div>
          </div>

          {/* Note Textarea */}
          <textarea
            value={noteState.text}
            onChange={(e) => setNoteState((prev) => ({ ...prev, text: e.target.value }))}
            placeholder="اكتبي ملاحظاتك هنا يا دودو... بتتحفظ تلقائياً ✨"
            rows={7}
            className="w-full resize-none border-none bg-transparent p-3.5 text-sm leading-relaxed outline-none placeholder:opacity-60"
            style={{ color: theme.text }}
          />

          {/* Bottom Bar */}
          <div
            className="flex items-center justify-between border-t px-3 py-1.5 text-[10px] font-bold"
            style={{ borderColor: 'rgba(0,0,0,0.08)', color: theme.muted }}
          >
            <span>💾 محفوظ تلقائياً في المتصفح</span>
            {noteState.text.length > 0 && (
              <button
                type="button"
                onClick={() => setNoteState((prev) => ({ ...prev, text: '' }))}
                className="cursor-pointer rounded px-1.5 py-0.5 transition hover:bg-black/10"
              >
                مسح
              </button>
            )}
          </div>
        </div>
      )}

      {/* Floating Notes Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="pointer-events-auto flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#F59E0B] border-b-2 bg-[#FCD34D] px-3.5 py-2 text-xs font-extrabold text-[#2B1F07] shadow-lg transition hover:brightness-105 active:translate-y-[1px]"
      >
        <span>📝</span>
        <span>Notes</span>
      </button>
    </div>,
    document.body
  );
}
