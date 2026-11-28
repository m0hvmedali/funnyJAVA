import { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';

export default function CodeAnatomy({ data, onComplete }) {
  const userName = useGameStore((state) => state.userName);
  const [exploredIds, setExploredIds] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const displayName = userName.trim() || 'Developer';
  const introText = data.intro.replaceAll('{userName}', displayName);

  const itemMap = Object.fromEntries(data.items.map((item) => [item.id, item]));
  const selectedItem = selectedId ? itemMap[selectedId] : null;
  const allExplored = exploredIds.length >= data.items.length;

  const handleSelect = (id) => {
    setSelectedId(id);
    setExploredIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const renderToken = (id, text) => {
    const isSelected = selectedId === id;
    const isExplored = exploredIds.includes(id);

    return (
      <button
        type="button"
        onClick={() => handleSelect(id)}
        className="mx-0.5 inline-flex cursor-pointer items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-xs font-semibold transition sm:text-sm"
        style={{
          backgroundColor: isSelected
            ? `${palette.blue}33`
            : isExplored
              ? `${palette.green}22`
              : `${palette.surface1}99`,
          borderColor: isSelected
            ? palette.blue
            : isExplored
              ? palette.green
              : palette.surface2,
          color: isSelected
            ? palette.sky
            : isExplored
              ? palette.green
              : palette.text,
        }}
      >
        <span>{text}</span>
        {isExplored && <span className="text-[10px]">✓</span>}
      </button>
    );
  };

  return (
    <div dir="rtl" className="flex h-full w-full flex-col justify-between p-4 sm:p-5">
      <div
        className="w-full rounded-2xl border p-4 shadow-xl sm:p-5"
        style={{
          backgroundColor: `${palette.base}e6`,
          borderColor: `${palette.surface2}80`,
          color: palette.text,
        }}
      >
        {/* Header & Exploration Counter */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold sm:text-lg" style={{ color: palette.text }}>
              {data.title}
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm" style={{ color: palette.subtext }}>
              {introText}
            </p>
          </div>

          <span
            className="rounded-full border px-3 py-1 text-xs font-bold tabular-nums"
            style={{
              backgroundColor: `${palette.crust}cc`,
              borderColor: allExplored ? palette.green : palette.blue,
              color: allExplored ? palette.green : palette.sky,
            }}
          >
            تم استكشاف {exploredIds.length} / {data.items.length}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {/* Interactive Code Block (LTR) */}
          <div
            dir="ltr"
            className="rounded-xl border p-3.5 font-mono text-xs leading-loose sm:text-sm"
            style={{
              backgroundColor: `${palette.crust}e6`,
              borderColor: palette.surface1,
              color: palette.text,
            }}
          >
            <div>
              {renderToken('public', 'public')}
              {renderToken('class', 'class Main')}
              {renderToken('braces', '{')}
            </div>
            <div className="pl-4">
              {renderToken('public', 'public')}
              {renderToken('static', 'static')}
              {renderToken('void', 'void')}
              {renderToken('main', 'main(String[] args)')}
              {renderToken('braces', '{')}
            </div>
            <div className="pl-8">
              {renderToken('println', 'System.out.println("Hello World")')}
              {renderToken('semicolon', ';')}
            </div>
            <div className="pl-4">{renderToken('braces', '}')}</div>
            <div>{renderToken('braces', '}')}</div>

            <div
              className="mt-3 flex items-center justify-between border-t pt-2.5"
              style={{ borderColor: palette.surface0 }}
            >
              <span className="text-[11px]" style={{ color: palette.subtext }}>
                Golden Rule:
              </span>
              {renderToken('caseSensitive', 'Case Sensitive')}
            </div>
          </div>

          {/* Eng. Mohamed Explanation Card (RTL) */}
          <div
            className="flex flex-col justify-between rounded-xl border p-4"
            style={{
              backgroundColor: `${palette.mantle}cc`,
              borderColor: selectedItem ? `${palette.yellow}80` : palette.surface1,
            }}
          >
            {selectedItem ? (
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                    style={{
                      backgroundColor: `${palette.yellow}26`,
                      color: palette.yellow,
                    }}
                  >
                    Eng. Mohamed
                  </span>
                  <code
                    dir="ltr"
                    className="rounded px-2 py-0.5 font-mono text-xs"
                    style={{
                      backgroundColor: palette.crust,
                      color: palette.sky,
                    }}
                  >
                    {selectedItem.codeSnippet}
                  </code>
                </div>
                <h3 className="text-sm font-bold" style={{ color: palette.text }}>
                  {selectedItem.title}
                </h3>
                <p
                  className="mt-1.5 text-xs leading-relaxed sm:text-sm"
                  style={{ color: palette.subtext }}
                >
                  {selectedItem.explanation.replaceAll('{userName}', displayName)}
                </p>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center py-6 text-center">
                <p className="text-xs sm:text-sm" style={{ color: palette.subtext }}>
                  اضغطي على أي جزء من الكود على الشمال عشان Eng. Mohamed يشرحهولك.
                </p>
              </div>
            )}

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                disabled={!allExplored}
                onClick={onComplete}
                className="cursor-pointer rounded-xl px-5 py-2 text-xs font-bold shadow-lg transition disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                style={{
                  background: allExplored
                    ? `linear-gradient(135deg, ${palette.green}, ${palette.sky})`
                    : palette.surface1,
                  color: allExplored ? palette.crust : palette.subtext,
                }}
              >
                جاهزة للمحطة 1
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
