import { useState } from 'react';
import Editor from '@monaco-editor/react';
import { useGameStore } from '../../store/useGameStore';
import { validateJavaProgram } from '../../utils/javaValidator';
import { palette } from '../../theme/palette';

function defineMinecraftTheme(monaco) {
  monaco.editor.defineTheme('minecraft-craft', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: '', foreground: palette.text.slice(1), background: palette.crust.slice(1) },
      { token: 'keyword', foreground: palette.yellow.slice(1), fontStyle: 'bold' },
      { token: 'type', foreground: palette.sky.slice(1) },
      { token: 'string', foreground: palette.green.slice(1) },
      { token: 'comment', foreground: palette.stone.slice(1), fontStyle: 'italic' },
      { token: 'number', foreground: palette.sand.slice(1) },
      { token: 'identifier', foreground: palette.text.slice(1) },
      { token: 'delimiter', foreground: palette.sand.slice(1) },
    ],
    colors: {
      'editor.background': palette.crust,
      'editor.foreground': palette.text,
      'editorLineNumber.foreground': palette.stone,
      'editorLineNumber.activeForeground': palette.grass,
      'editor.lineHighlightBackground': palette.mantle,
      'editorCursor.foreground': palette.grass,
      'editor.selectionBackground': `${palette.water}55`,
    },
  });
}

export default function CoddyJavaIDE({
  fileName,
  initialCode = '',
  expectedClassName,
  expectedOutput,
  requiredTokens = [],
  requiredDeclarations = [],
  requiredVariableTypes = [],
  requireReassignment = false,
  requiredOperators = [],
  requireStringConcat = false,
  requireSingleLineComment = false,
  requireMultiLineComment = false,
  requireJavadoc = false,
  mustKeepCodeText = [],
  hints = [],
  successMessage,
  nextButtonLabel,
  onComplete,
}) {
  const userName = useGameStore((state) => state.userName);
  const triggerUserTyping = useGameStore((state) => state.triggerUserTyping);
  const setMentorState = useGameStore((state) => state.setMentorState);
  const setMonitorStatus = useGameStore((state) => state.setMonitorStatus);
  const addXp = useGameStore((state) => state.addXp);

  const [code, setCode] = useState(initialCode);
  const [activeTab, setActiveTab] = useState('tests'); // 'tests' | 'mentor' | 'hints'
  const [runResult, setRunResult] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [xpAwarded, setXpAwarded] = useState(0);
  const [revealedHints, setRevealedHints] = useState(0);

  const displayName = userName.trim() || 'Developer';

  const handleRun = () => {
    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);

    const result = validateJavaProgram(code, {
      expectedClassName,
      expectedOutput,
      requiredTokens,
      requiredDeclarations,
      requiredVariableTypes,
      requireReassignment,
      requiredOperators,
      requireStringConcat,
      requireSingleLineComment,
      requireMultiLineComment,
      requireJavadoc,
      mustKeepCodeText,
    });
    setRunResult(result);

    if (result.passed) {
      setMentorState('happy');
      setMonitorStatus('online');
      if (xpAwarded === 0) {
        const earned = nextAttempt === 1 ? 75 : 50;
        addXp(earned);
        setXpAwarded(earned);
      }
      setActiveTab('tests');
    } else {
      setMentorState('hint');
      setMonitorStatus('error');
    }
  };

  const handleClear = () => {
    setCode('');
    setRunResult(null);
    setMentorState('idle');
    setMonitorStatus('offline');
  };

  const tabs = [
    { id: 'tests', label: 'Test Cases' },
    { id: 'mentor', label: 'Eng. Mohamed' },
    { id: 'hints', label: `Hints (${revealedHints}/${hints.length})` },
  ];

  return (
    <div dir="rtl" className="flex h-full min-h-0 min-w-0 flex-col">
      {/* Top Wooden IDE Bar */}
      <div
        dir="ltr"
        className="mc-panel-wood flex shrink-0 items-center justify-between px-3.5 py-2"
      >
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-3 w-3 border border-black"
            style={{ backgroundColor: palette.yellow }}
          />
          <span className="font-mono text-xs font-bold sm:text-sm" style={{ color: palette.text }}>
            {fileName}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleClear}
            className="mc-btn mc-btn-stone cursor-pointer px-3 py-1 text-xs"
          >
            مسح الكود
          </button>

          <button
            type="button"
            onClick={handleRun}
            className="mc-btn mc-btn-grass cursor-pointer px-4 py-1 font-mono text-xs"
          >
            Run Code ▶
          </button>
        </div>
      </div>

      {/* Monaco Code Editor */}
      <div dir="ltr" className="min-h-[200px] flex-1" style={{ backgroundColor: palette.crust }}>
        <Editor
          height="100%"
          defaultLanguage="java"
          theme="minecraft-craft"
          beforeMount={defineMinecraftTheme}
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

      {/* Results Panel with Blocky Tabs */}
      <div
        className="flex h-[240px] shrink-0 flex-col border-t-4"
        style={{
          backgroundColor: palette.mantle,
          borderColor: palette.crust,
        }}
      >
        {/* Tabs Header */}
        <div
          className="flex items-center justify-between border-b-2 px-3 py-1"
          style={{
            backgroundColor: palette.base,
            borderColor: palette.crust,
          }}
        >
          <div className="flex items-center gap-1.5">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`mc-btn cursor-pointer px-3 py-1 text-xs ${
                    isActive ? 'mc-btn-water' : 'mc-btn-stone'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {xpAwarded > 0 && (
            <span
              className="mc-badge px-2.5 py-0.5 font-mono text-[11px] font-bold"
              style={{
                backgroundColor: palette.grass,
                color: palette.crust,
              }}
            >
              +{xpAwarded} XP {xpAwarded === 75 ? 'First Try!' : ''}
            </span>
          )}
        </div>

        {/* Tab Body */}
        <div className="min-w-0 flex-1 overflow-y-auto p-3">
          {activeTab === 'tests' && (
            <div className="space-y-2.5">
              {runResult === null ? (
                <p
                  dir="ltr"
                  className="mc-slot p-3 font-mono text-xs"
                  style={{ color: palette.subtext }}
                >
                  Ready to compile & run...
                </p>
              ) : (
                <>
                  {/* Comparison Table */}
                  <div
                    dir="ltr"
                    className="mc-slot overflow-x-auto"
                    style={{
                      borderColor: runResult.passed ? palette.grass : palette.red,
                    }}
                  >
                    <table className="w-full text-left font-mono text-xs">
                      <thead>
                        <tr
                          className="border-b-2"
                          style={{
                            backgroundColor: palette.base,
                            borderColor: palette.crust,
                            color: palette.subtext,
                          }}
                        >
                          <th className="px-3 py-2">Expected Output</th>
                          <th className="px-3 py-2">Your Output</th>
                          <th className="px-3 py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="px-3 py-2 align-top" style={{ color: palette.text }}>
                            <pre className="whitespace-pre-wrap font-mono">{runResult.expectedOutput}</pre>
                          </td>
                          <td
                            className="px-3 py-2 align-top"
                            style={{
                              color: runResult.passed ? palette.grass : palette.red,
                            }}
                          >
                            <pre className="whitespace-pre-wrap font-mono">
                              {runResult.actualOutput || '(no output)'}
                            </pre>
                          </td>
                          <td
                            className="px-3 py-2 align-top font-bold"
                            style={{
                              color: runResult.passed ? palette.grass : palette.red,
                            }}
                          >
                            {runResult.passed ? 'Passed ✓' : 'Failed ✗'}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Differences Box */}
                  {!runResult.passed && runResult.diffMessage && (
                    <div
                      className="mc-slot p-2.5 text-xs"
                      style={{
                        borderColor: palette.red,
                        color: palette.red,
                      }}
                    >
                      <span className="font-bold">Differences: </span>
                      <span className="break-words">{runResult.diffMessage}</span>
                    </div>
                  )}

                  {/* Success Action */}
                  {runResult.passed && (
                    <div
                      className="mc-panel flex flex-wrap items-center justify-between gap-3 p-3"
                      style={{ borderColor: palette.grass }}
                    >
                      <p
                        className="min-w-0 flex-1 break-words text-xs font-bold"
                        style={{ color: palette.grass }}
                      >
                        {successMessage.replaceAll('{userName}', displayName)}
                      </p>
                      <button
                        type="button"
                        onClick={onComplete}
                        className="mc-btn mc-btn-grass shrink-0 cursor-pointer px-4 py-2 text-xs"
                      >
                        {nextButtonLabel} ←
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === 'mentor' && (
            <div className="space-y-2">
              {runResult === null ? (
                <p className="text-xs leading-relaxed" style={{ color: palette.subtext }}>
                  Eng. Mohamed متابع معاكي بصمت.. اكتبي الكود واضغطي Run Code ▶ لما تجهزي.
                </p>
              ) : runResult.passed ? (
                <div
                  className="mc-slot p-3 text-xs leading-relaxed"
                  style={{
                    borderColor: palette.grass,
                    color: palette.grass,
                  }}
                >
                  <span className="font-bold">Eng. Mohamed: </span>
                  <span className="break-words">
                    {successMessage.replaceAll('{userName}', displayName)}
                  </span>
                </div>
              ) : (
                <div
                  className="mc-slot p-3 text-xs leading-relaxed"
                  style={{
                    borderColor: palette.yellow,
                    color: palette.yellow,
                  }}
                >
                  <span className="font-bold">Eng. Mohamed: </span>
                  <span className="break-words">{runResult.mentorHint}</span>
                </div>
              )}
            </div>
          )}

          {activeTab === 'hints' && (
            <div className="space-y-2.5">
              {revealedHints === 0 ? (
                <p className="text-xs" style={{ color: palette.subtext }}>
                  التلميحات مخفية عشان تعتمدي على نفسك الأول. لو احتجتي مساعدة اضغطي الزر تحت.
                </p>
              ) : (
                <div className="space-y-2">
                  {hints.slice(0, revealedHints).map((hint, idx) => (
                    <div
                      key={idx}
                      className="mc-slot p-2.5 text-xs leading-relaxed"
                      style={{
                        borderColor: palette.yellow,
                        color: palette.yellow,
                      }}
                    >
                      <span className="font-bold">تلميح {idx + 1}: </span>
                      <span className="break-words">{hint}</span>
                    </div>
                  ))}
                </div>
              )}

              {revealedHints < hints.length && (
                <button
                  type="button"
                  onClick={() => setRevealedHints((prev) => prev + 1)}
                  className="mc-btn mc-btn-gold cursor-pointer px-3.5 py-1.5 text-xs"
                >
                  اكشفي التلميح التالي ({revealedHints + 1}/{hints.length})
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
