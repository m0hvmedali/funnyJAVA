import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import Editor from '@monaco-editor/react';
import { useGameStore } from '../../store/useGameStore';
import { LECTURES_NOTES_DATA } from '../../data/lecturesNotesData';
import { validateJavaProgram } from '../../utils/javaValidator';
import { palette } from '../../theme/palette';
import CodeAwareText from '../../utils/CodeAwareText';

function defineSandboxTheme(monaco) {
  monaco.editor.defineTheme('minecraft-craft', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: '', foreground: 'FFF5FA', background: '1A1326' },
      { token: 'keyword', foreground: 'F472B6', fontStyle: 'bold' },
      { token: 'type', foreground: 'F472B6', fontStyle: 'bold' },
      { token: 'string', foreground: '34D399' },
      { token: 'comment', foreground: 'B9A4C9', fontStyle: 'italic' },
      { token: 'number', foreground: 'FBBF24' },
      { token: 'identifier', foreground: 'FFF5FA' },
      { token: 'delimiter', foreground: 'FBCFE8' },
    ],
    colors: {
      'editor.background': '#1A1326',
      'editor.foreground': '#FFF5FA',
      'editorGutter.background': '#251B36',
      'editorLineNumber.foreground': '#DFCFE8',
      'editorLineNumber.activeForeground': '#F472B6',
      'editor.lineHighlightBackground': '#2A1F3D',
      'editorCursor.foreground': '#F472B6',
      'editor.selectionBackground': '#F472B644',
      'editorIndentGuide.background': '#4E396B',
    },
  });
}

function extractClassName(source) {
  const match = (source || '').match(/\b(?:public\s+)?class\s+([A-Za-z_][A-Za-z0-9_]*)/);
  return match ? match[1] : 'Main';
}

export default function LecturesNotesModal() {
  const isLecturesNotesOpen = useGameStore((state) => state.isLecturesNotesOpen);
  const setLecturesNotesOpen = useGameStore((state) => state.setLecturesNotesOpen);

  const [activeLectureId, setActiveLectureId] = useState(LECTURES_NOTES_DATA[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCmd, setSelectedCmd] = useState(LECTURES_NOTES_DATA[0].commands[0]);

  // Separate Sandbox IDE state
  const [sandboxCode, setSandboxCode] = useState(LECTURES_NOTES_DATA[0].commands[0].starterCode);
  const [inputsText, setInputsText] = useState('');
  const [runOutput, setRunOutput] = useState(null);

  const activeLecture = useMemo(
    () => LECTURES_NOTES_DATA.find((l) => l.id === activeLectureId) || LECTURES_NOTES_DATA[0],
    [activeLectureId]
  );

  const visibleCommands = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeLecture.commands;
    return activeLecture.commands.filter(
      (cmd) =>
        cmd.command.toLowerCase().includes(q) ||
        cmd.title.toLowerCase().includes(q) ||
        cmd.example.toLowerCase().includes(q) ||
        cmd.note.toLowerCase().includes(q)
    );
  }, [activeLecture, searchQuery]);

  useEffect(() => {
    if (!isLecturesNotesOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLecturesNotesOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLecturesNotesOpen, setLecturesNotesOpen]);

  const handleSelectCommand = (cmd) => {
    setSelectedCmd(cmd);
    setSandboxCode(cmd.starterCode);
    setInputsText((cmd.defaultInputs || []).join('\n'));
    setRunOutput(null);
  };

  const handleRunSandbox = () => {
    const detectedClass = extractClassName(sandboxCode);
    const parsedInputs = inputsText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const res = validateJavaProgram(sandboxCode, {
      expectedClassName: detectedClass,
      expectedOutput: '',
      mockInputs: parsedInputs,
    });

    if (res.errorType && res.errorType !== 'output_mismatch') {
      setRunOutput({
        ok: false,
        output: res.actualOutput || '',
        error: res.diffMessage,
        hint: res.mentorHint,
      });
    } else {
      setRunOutput({
        ok: true,
        output: res.actualOutput || '(لا توجد مخرجات مطبوعة)',
        error: '',
        hint: '',
      });
    }
  };

  if (!isLecturesNotesOpen) return null;

  return createPortal(
    <div
      dir="rtl"
      onClick={(e) => {
        if (e.target === e.currentTarget) setLecturesNotesOpen(false);
      }}
      className="pointer-events-auto fixed inset-0 z-[1250] flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Lectures notes"
    >
      <div
        className="coddy-mirror-panel pointer-events-auto relative z-10 flex h-[90vh] w-full max-w-6xl flex-col gap-3 p-4 sm:p-5"
        style={{ color: palette.text }}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#FFF5FA] sm:text-xl">
              📚 Lectures notes — مرجع الأوامر والمحرر التجريبي
            </h2>
            <p className="mt-0.5 text-xs text-[#DFCFE8]">
              كل أوامر المحاضرات الخمس مع مثال بسيط؛ اضغطي على أي أمر لتجربته وتشغيله فوراً في الـ IDE المنفصل
            </p>
          </div>

          <button
            type="button"
            onClick={() => setLecturesNotesOpen(false)}
            className="cursor-pointer rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#DB2777]"
          >
            ✕ إغلاق
          </button>
        </div>

        {/* Lecture Tabs + Search */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {LECTURES_NOTES_DATA.map((lec, idx) => {
              const active = lec.id === activeLectureId;
              return (
                <button
                  key={lec.id}
                  type="button"
                  onClick={() => {
                    setActiveLectureId(lec.id);
                    setSearchQuery('');
                    if (lec.commands[0]) {
                      handleSelectCommand(lec.commands[0]);
                    }
                  }}
                  className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-bold transition-all ${
                    active
                      ? 'border-[#F472B6] bg-[#DB2777] text-white shadow-md shadow-pink-500/25'
                      : 'border-white/15 bg-white/5 text-[#DFCFE8] hover:bg-white/10'
                  }`}
                >
                  محاضرة {idx + 1}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحثي عن أمر داخل المحاضرة..."
            className="mc-input w-full px-3 py-1.5 text-xs sm:w-64"
          />
        </div>

        {/* Main Split Body */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Right Panel: Commands List */}
          <div className="flex min-h-0 flex-col gap-2 lg:col-span-6">
            <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 px-3 py-2">
              <div className="text-xs font-extrabold text-amber-300">{activeLecture.lectureLabel}</div>
              <div className="mt-0.5 text-[11px] text-[#DFCFE8]">{activeLecture.subtitle}</div>
            </div>

            <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
              {visibleCommands.map((cmd) => {
                const isSelected = selectedCmd?.id === cmd.id;
                return (
                  <button
                    key={cmd.id}
                    type="button"
                    onClick={() => handleSelectCommand(cmd)}
                    className={`w-full cursor-pointer rounded-xl border p-3 text-right transition-all ${
                      isSelected
                        ? 'border-[#F472B6] bg-[#F472B6]/15 shadow-md shadow-pink-500/15'
                        : 'border-white/10 bg-white/[0.04] hover:border-pink-400/40 hover:bg-white/[0.08]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#FFF5FA]">{cmd.title}</span>
                      <code
                        dir="ltr"
                        style={{ unicodeBidi: 'isolate' }}
                        className="rounded-lg bg-[#120B1C] px-2 py-0.5 font-mono text-[11px] font-bold text-[#34D399]"
                      >
                        {cmd.command}
                      </code>
                    </div>

                    <div
                      dir="ltr"
                      style={{ unicodeBidi: 'isolate' }}
                      className="mt-1.5 rounded-lg border border-white/10 bg-[#120B1C]/90 px-2.5 py-1.5 font-mono text-[11px] text-amber-200 text-left overflow-x-auto"
                    >
                      {cmd.example}
                    </div>

                    <p className="mt-1.5 text-[11px] leading-relaxed text-[#DFCFE8]">
                      <CodeAwareText text={cmd.note} />
                    </p>
                  </button>
                );
              })}

              {visibleCommands.length === 0 && (
                <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-center text-xs text-[#DFCFE8]">
                  لا توجد أوامر مطابقة للبحث في هذه المحاضرة.
                </div>
              )}
            </div>
          </div>

          {/* Left Panel: Separate Sandbox IDE */}
          <div className="flex min-h-0 flex-col gap-2.5 rounded-2xl border border-pink-400/25 bg-[#120B1C]/80 p-3 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-pink-500/20 px-2 py-0.5 font-mono text-[11px] font-bold text-pink-300" dir="ltr">
                  Sandbox IDE
                </span>
                <span className="text-xs font-bold text-[#FFF5FA] truncate max-w-[220px]">
                  {selectedCmd?.title}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!selectedCmd) return;
                    setSandboxCode(selectedCmd.starterCode);
                    setInputsText((selectedCmd.defaultInputs || []).join('\n'));
                    setRunOutput(null);
                  }}
                  className="coddy-btn-ghost cursor-pointer px-2.5 py-1 text-[11px]"
                >
                  ↺ إعادة المثال
                </button>
                <button
                  type="button"
                  onClick={handleRunSandbox}
                  className="coddy-btn-success cursor-pointer px-3.5 py-1 text-xs font-bold"
                >
                  ▶ تشغيل الكود
                </button>
              </div>
            </div>

            {/* Monaco Editor */}
            <div className="min-h-[210px] flex-1 overflow-hidden rounded-xl border border-white/15" dir="ltr">
              <Editor
                height="100%"
                defaultLanguage="java"
                theme="minecraft-craft"
                beforeMount={defineSandboxTheme}
                value={sandboxCode}
                onChange={(val) => setSandboxCode(val || '')}
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 4,
                  wordWrap: 'on',
                }}
              />
            </div>

            {/* Optional Scanner Inputs */}
            {sandboxCode.includes('Scanner') && (
              <div className="rounded-xl border border-amber-400/25 bg-amber-400/5 p-2.5">
                <label className="mb-1 block text-[11px] font-bold text-amber-300">
                  مدخلات Scanner (كل قيمة في سطر جديد):
                </label>
                <textarea
                  rows={2}
                  dir="ltr"
                  value={inputsText}
                  onChange={(e) => setInputsText(e.target.value)}
                  placeholder="مثال: 4 أو 30"
                  className="w-full rounded-lg border border-white/15 bg-[#1A1326] px-2.5 py-1.5 font-mono text-xs text-white focus:border-pink-400 focus:outline-none"
                />
              </div>
            )}

            {/* Console Output */}
            <div
              dir="ltr"
              style={{ unicodeBidi: 'isolate' }}
              className="min-h-[78px] max-h-[140px] overflow-y-auto rounded-xl border border-white/15 bg-[#0B0712] p-3 font-mono text-xs"
            >
              {!runOutput ? (
                <span className="text-white/45">// اضغطي &quot;▶ تشغيل الكود&quot; لمشاهدة النتيجة هنا...</span>
              ) : runOutput.ok ? (
                <pre className="whitespace-pre-wrap text-[#34D399]">{runOutput.output}</pre>
              ) : (
                <div className="space-y-1">
                  <div className="text-rose-400 font-bold">✗ {runOutput.error}</div>
                  {runOutput.hint && (
                    <div dir="rtl" className="font-sans text-[11px] text-amber-200">
                      <CodeAwareText text={runOutput.hint} />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
