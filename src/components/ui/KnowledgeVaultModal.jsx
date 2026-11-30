import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';

export default function KnowledgeVaultModal() {
  const isVaultOpen = useGameStore((state) => state.isVaultOpen);
  const setVaultOpen = useGameStore((state) => state.setVaultOpen);
  const knowledgeVault = useGameStore((state) => state.knowledgeVault);

  const [query, setQuery] = useState('');

  const groupedByLesson = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? knowledgeVault.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.codeTag.toLowerCase().includes(q) ||
            item.summary.toLowerCase().includes(q)
        )
      : knowledgeVault;

    const map = new Map();
    filtered.forEach((item) => {
      if (!map.has(item.pageId)) {
        map.set(item.pageId, {
          pageId: item.pageId,
          pageTitle: item.pageTitle,
          items: [],
        });
      }
      map.get(item.pageId).items.push(item);
    });

    return Array.from(map.values()).sort((a, b) => a.pageId - b.pageId);
  }, [knowledgeVault, query]);

  useEffect(() => {
    if (!isVaultOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setVaultOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isVaultOpen, setVaultOpen]);

  if (!isVaultOpen) return null;

  return createPortal(
    <div
      dir="rtl"
      onClick={(e) => {
        if (e.target === e.currentTarget) setVaultOpen(false);
      }}
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
    >
      <div
        className="coddy-mirror-panel pointer-events-auto relative z-10 flex max-h-[85vh] w-full max-w-3xl flex-col p-6"
        style={{ color: palette.text }}
      >
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold sm:text-xl" style={{ color: palette.text }}>
              Knowledge Vault
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm" style={{ color: palette.subtext }}>
              Saved Concepts: {knowledgeVault.length}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setVaultOpen(false)}
            className="cursor-pointer rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#DB2777]"
          >
            ✕ إغلاق
          </button>
        </div>

        {/* Search Input */}
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحثي في المفاهيم (مثلاً: println أو class)..."
          className="mc-input mb-4 w-full px-4 py-2.5 text-xs sm:text-sm"
        />

        {/* Vault Content */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
          {knowledgeVault.length === 0 ? (
            <div className="mc-slot p-8 text-center">
              <p className="text-sm font-bold" style={{ color: palette.text }}>
                Knowledge Vault is Empty
              </p>
              <p className="mt-1 text-xs" style={{ color: palette.subtext }}>
                كمّلي أول درس واحفظي المفاهيم في النهاية عشان تظهر هنا.
              </p>
            </div>
          ) : groupedByLesson.length === 0 ? (
            <p className="py-6 text-center text-sm" style={{ color: palette.subtext }}>
              مفيش نتائج مطابقة لـ "{query}".
            </p>
          ) : (
            groupedByLesson.map((group) => (
              <section key={group.pageId} className="space-y-2.5">
                <h3 className="text-xs font-bold sm:text-sm" style={{ color: palette.yellow }}>
                  Lesson {group.pageId}: {group.pageTitle}
                </h3>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {group.items.map((item) => (
                    <div key={item.id} className="mc-panel-stone p-3.5">
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <code
                          dir="ltr"
                          className="mc-slot max-w-full truncate px-2 py-0.5 font-mono text-xs font-semibold"
                          style={{ color: palette.sky }}
                        >
                          {item.codeTag}
                        </code>
                        <span className="text-xs font-bold" style={{ color: palette.grass }}>
                          ✓
                        </span>
                      </div>
                      <h4 className="text-xs font-bold sm:text-sm" style={{ color: palette.text }}>
                        {item.title}
                      </h4>
                      <p
                        className="mt-1 text-xs leading-relaxed"
                        style={{ color: palette.subtext }}
                      >
                        {item.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
