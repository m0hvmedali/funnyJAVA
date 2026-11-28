import { useState } from 'react';
import Editor from '@monaco-editor/react';
import { useGameStore } from '../../store/useGameStore';
import { validateJavaProgram } from '../../utils/javaValidator';
import { palette } from '../../theme/palette';

function defineCatppuccinTheme(monaco) {
  monaco.editor.defineTheme('catppuccin-frappe', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: '', foreground: palette.text.slice(1), background: palette.crust.slice(1) },
      { token: 'keyword', foreground: palette.mauve.slice(1), fontStyle: 'bold' },
      { token: 'type', foreground: palette.yellow.slice(1) },
      { token: 'string', foreground: palette.green.slice(1) },
      { token: 'comment', foreground: palette.subtext.slice(1), fontStyle: 'italic' },
      { token: 'number', foreground: palette.yellow.slice(1) },
      { token: 'identifier', foreground: palette.blue.slice(1) },
      { token: 'delimiter', foreground: palette.sky.slice(1) },
    ],
    colors: {
      'editor.background': palette.crust,
      'editor.foreground': palette.text,
      'editorLineNumber.foreground': palette.surface2,
      'editorLineNumber.activeForeground': palette.blue,
      'editor.lineHighlightBackground': palette.mantle,
      'editorCursor.foreground': palette.sky,
      'editor.selectionBackground': `${palette.surface1}99`,
    },
  });
}

export default function JavaIDE({
  fileName,
  taskTitle,
  taskInstruction,
  expectedClassName,
  expectedOutput,
  successMessage,
  nextButtonLabel,
  onComplete,
}) {
  const userName = useGameStore((state) => state.userName);
  const triggerUserTyping = useGameStore((state) => state.triggerUserTyping);
  const setMentorState = useGameStore((state) => state.setMentorState);
  const setMonitorStatus = useGameStore((state) => state.setMonitorStatus);

  const [code, setCode] = useState('');
  const [runResult, setRunResult] = useState(null);

  const displayName = userName.trim() || 'Developer';

  const handleRun = () => {
    const result = validateJavaProgram(code, {
      expectedClassName,
      expectedOutput,
    });
    setRunResult(result);

    if (result.isValid) {
      setMentorState('happy');
      setMonitorStatus('online');
    } else {
      setMentorState('hint');
      setMonitorStatus('error');
    }
  };

  return (
    <div dir="rtl" className="flex h-full min-w-0 flex-col gap-3 p-4 sm:p-5">
      {/* Task Header */}
      <div
        className="min-w-0 rounded-2xl border p-4 shadow-md"
        style={{
          backgroundColor: `${palette.base}e6`,
          borderColor: `${palette.surface2}80`,
        }}
      >
        <h2 className="break-words text-base font-bold sm:text-lg" style={{ color: palette.text }}>
          {taskTitle}
        </h2>
        <p
          className="mt-1 break-words text-xs leading-relaxed sm:text-sm"
          style={{ color: palette.subtext }}
        >
          {taskInstruction.replaceAll('{userName}', displayName)}
        </p>
      </div>

      {/* VS Code-like Editor Container */}
      <div
        className="flex min-h-[240px] min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border shadow-xl"
        style={{
          backgroundColor: palette.crust,
          borderColor: palette.surface1,
        }}
      >
        {/* Top File Tab + Run Button */}
        <div
          dir="ltr"
          className="flex items-center justify-between border-b px-3.5 py-2"
          style={{
            backgroundColor: palette.base,
            borderColor: palette.surface0,
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: palette.yellow }}
            />
            <span className="font-mono text-xs font-semibold" style={{ color: palette.text }}>
              {fileName}
            </span>
          </div>

          <button
            type="button"
            onClick={handleRun}
            className="cursor-pointer rounded-lg px-3.5 py-1.5 font-mono text-xs font-bold shadow transition hover:opacity-90"
            style={{
              backgroundColor: palette.green,
              color: palette.crust,
            }}
          >
            Run Code ▶
          </button>
        </div>

        {/* Monaco Editor */}
        <div dir="ltr" className="min-h-[210px] flex-1">
          <Editor
            height="100%"
            defaultLanguage="java"
            theme="catppuccin-frappe"
            beforeMount={defineCatppuccinTheme}
            value={code}
            onChange={(value) => {
              setCode(value ?? '');
              triggerUserTyping();
            }}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              lineNumbers: 'on',
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 4,
              padding: { top: 12, bottom: 12 },
            }}
          />
        </div>
      </div>

      {/* Console Output & Mentor Feedback */}
      <div
        className="min-w-0 rounded-2xl border p-4 shadow-lg"
        style={{
          backgroundColor: palette.crust,
          borderColor:
            runResult === null
              ? palette.surface1
              : runResult.isValid
                ? palette.green
                : palette.red,
        }}
      >
        <div dir="ltr" className="mb-2 flex items-center justify-between">
          <span className="font-mono text-xs font-bold uppercase" style={{ color: palette.subtext }}>
            Console
          </span>
          {runResult && (
            <span
              className="font-mono text-xs font-semibold"
              style={{ color: runResult.isValid ? palette.green : palette.red }}
            >
              {runResult.isValid ? 'BUILD SUCCESS' : runResult.errorTitle}
            </span>
          )}
        </div>

        <div
          dir="ltr"
          className="min-h-[40px] rounded-xl border p-2.5 font-mono text-xs sm:text-sm"
          style={{
            backgroundColor: palette.mantle,
            borderColor: palette.surface0,
            color:
              runResult === null
                ? palette.subtext
                : runResult.isValid
                  ? palette.green
                  : palette.red,
          }}
        >
          {runResult === null
            ? 'Ready to compile & run...'
            : runResult.isValid
              ? `> ${runResult.output}`
              : `Error${runResult.errorLine ? ` (line ${runResult.errorLine})` : ''}: ${runResult.errorTitle}`}
        </div>

        {runResult && !runResult.isValid && (
          <div
            className="mt-3 rounded-xl border p-3 text-xs leading-relaxed sm:text-sm"
            style={{
              backgroundColor: `${palette.yellow}1a`,
              borderColor: `${palette.yellow}66`,
              color: palette.yellow,
            }}
          >
            <span className="font-bold">Eng. Mohamed: </span>
            <span className="break-words">{runResult.mentorHint}</span>
          </div>
        )}

        {runResult && runResult.isValid && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p
              className="min-w-0 flex-1 break-words text-xs leading-relaxed sm:text-sm"
              style={{ color: palette.green }}
            >
              {successMessage.replaceAll('{userName}', displayName)}
            </p>
            <button
              type="button"
              onClick={onComplete}
              className="cursor-pointer rounded-xl px-5 py-2 text-xs font-bold shadow-lg transition hover:opacity-90 sm:text-sm"
              style={{
                background: `linear-gradient(135deg, ${palette.green}, ${palette.sky})`,
                color: palette.crust,
              }}
            >
              {nextButtonLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
