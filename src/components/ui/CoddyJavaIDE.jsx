import { useEffect, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import { useGameStore } from '../../store/useGameStore';
import { validateJavaProgram } from '../../utils/javaValidator';
import { requestAiMistakeAnalysis } from '../../services/aiMentorClient';
import { palette } from '../../theme/palette';
import CodeAwareText from '../../utils/CodeAwareText';

function defineMinecraftTheme(monaco) {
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

export default function CoddyJavaIDE({
  fileName,
  initialCode = '',
  exerciseTitle = '',
  exerciseGuidelines = [],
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
  mockInputs = [],
  testCases = [],
  requireSwitch = false,
  hints = [],
  successMessage,
  nextButtonLabel,
  onComplete,
}) {
  const userName = useGameStore((state) => state.userName);
  const activeLevelId = useGameStore((state) => state.activeLevelId);
  const activePageId = useGameStore((state) => state.activePageId);
  const triggerUserTyping = useGameStore((state) => state.triggerUserTyping);
  const setMentorState = useGameStore((state) => state.setMentorState);
  const setMonitorStatus = useGameStore((state) => state.setMonitorStatus);
  const addXp = useGameStore((state) => state.addXp);
  const recordIdeAttempt = useGameStore((state) => state.recordIdeAttempt);
  const setIdeHintLevel = useGameStore((state) => state.setIdeHintLevel);
  const resetIdeSession = useGameStore((state) => state.resetIdeSession);
  const setMentorBubble = useGameStore((state) => state.setMentorBubble);
  const clearMentorBubble = useGameStore((state) => state.clearMentorBubble);

  const exerciseKey = `${activeLevelId}:${activePageId}:${fileName}`;
  const sessionAttempts = useGameStore(
    (state) => state.ideSessions[exerciseKey]?.attempts ?? 0
  );

  const [code, setCode] = useState(initialCode);
  const [activeTab, setActiveTab] = useState('tests'); // 'tests' | 'mentor' | 'hints'
  const [runResult, setRunResult] = useState(null);
  const [xpAwarded, setXpAwarded] = useState(0);
  const [revealedHints, setRevealedHints] = useState(0);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [aiFallback, setAiFallback] = useState(false);

  const abortControllerRef = useRef(null);
  const requestSeqRef = useRef(0);
  const activeKeyRef = useRef(exerciseKey);
  const inFlightSignatureRef = useRef('');

  useEffect(() => {
    activeKeyRef.current = exerciseKey;
    return () => {
      requestSeqRef.current += 1;
      abortControllerRef.current?.abort();
      inFlightSignatureRef.current = '';
      clearMentorBubble();
    };
  }, [exerciseKey, clearMentorBubble]);

  const displayName = userName.trim() || 'Developer';

  const triggerAiAnalysis = async ({
    submittedCode,
    validatorResult,
    attemptCount,
    hintLevel,
  }) => {
    const signature = `${exerciseKey}::${hintLevel}::${submittedCode}`;
    if (inFlightSignatureRef.current === signature) {
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    inFlightSignatureRef.current = signature;

    requestSeqRef.current += 1;
    const seq = requestSeqRef.current;

    setAiLoading(true);
    setAiFallback(false);
    setMentorState('thinking');
    setMentorBubble({
      loading: true,
      passed: false,
      localHint: validatorResult?.mentorHint || '',
      analysis: null,
      fallback: false,
    });

    const res = await requestAiMistakeAnalysis(
      {
        code: submittedCode,
        validatorResult,
        exerciseContext: {
          title: exerciseTitle || fileName,
          guidelines: exerciseGuidelines,
        },
        attemptCount,
        hintLevel,
      },
      controller.signal
    );

    if (res.aborted) {
      return;
    }
    if (requestSeqRef.current !== seq || activeKeyRef.current !== exerciseKey) {
      return;
    }

    inFlightSignatureRef.current = '';
    setAiLoading(false);

    if (res.ok && res.analysis) {
      const spokenText = [
        res.analysis.explanation,
        res.analysis.hint,
        res.analysis.encouragement,
      ]
        .filter(Boolean)
        .join(' ');
      setAiAnalysis(res.analysis);
      setAiFallback(false);
      setMentorState(res.analysis.characterEmotion || 'hint');
      setMentorBubble({
        loading: false,
        passed: false,
        localHint: validatorResult?.mentorHint || '',
        analysis: res.analysis,
        spokenText,
        fallback: false,
      });
    } else {
      setAiAnalysis(null);
      setAiFallback(true);
      setMentorState('hint');
      setMentorBubble({
        loading: false,
        passed: false,
        localHint: validatorResult?.mentorHint || '',
        analysis: null,
        fallback: true,
      });
    }
  };

  const handleRun = () => {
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
      mockInputs,
      testCases,
      requireSwitch,
    });
    setRunResult(result);

    if (result.passed) {
      requestSeqRef.current += 1;
      abortControllerRef.current?.abort();
      inFlightSignatureRef.current = '';
      setAiLoading(false);
      setAiAnalysis(null);
      setAiFallback(false);

      const nextAttempt = sessionAttempts + 1;
      setMentorState('happy');
      setMonitorStatus('online');
      setMentorBubble({
        loading: false,
        passed: true,
        successText: successMessage.replaceAll('{userName}', displayName),
      });
      if (xpAwarded === 0) {
        const earned = nextAttempt === 1 ? 75 : 50;
        addXp(earned);
        setXpAwarded(earned);
      }
      setActiveTab('tests');
      return;
    }

    recordIdeAttempt(exerciseKey, result.errorType);
    const updatedSession = useGameStore.getState().ideSessions[exerciseKey];
    const nextAttempt = updatedSession?.attempts ?? 1;
    const nextHintLevel = updatedSession?.hintLevel ?? 1;

    setMonitorStatus('error');
    setAiAnalysis(null);
    triggerAiAnalysis({
      submittedCode: code,
      validatorResult: result,
      attemptCount: nextAttempt,
      hintLevel: nextHintLevel,
    });
  };

  const handleRequestNextAiHint = () => {
    if (!runResult || runResult.passed || aiLoading || !aiAnalysis) return;
    const nextLevel = Math.min(3, aiAnalysis.hintLevel + 1);
    if (nextLevel === aiAnalysis.hintLevel) return;

    setIdeHintLevel(exerciseKey, nextLevel);
    triggerAiAnalysis({
      submittedCode: code,
      validatorResult: runResult,
      attemptCount: Math.max(1, sessionAttempts),
      hintLevel: nextLevel,
    });
  };

  const nextHintHandlerRef = useRef(null);

  useEffect(() => {
    nextHintHandlerRef.current = handleRequestNextAiHint;
  });

  useEffect(() => {
    const onNextHint = () => nextHintHandlerRef.current?.();
    window.addEventListener('mentor-next-hint', onNextHint);
    return () => window.removeEventListener('mentor-next-hint', onNextHint);
  }, []);

  const handleClear = () => {
    requestSeqRef.current += 1;
    abortControllerRef.current?.abort();
    inFlightSignatureRef.current = '';
    setCode('');
    setRunResult(null);
    setAiLoading(false);
    setAiAnalysis(null);
    setAiFallback(false);
    setMentorState('idle');
    setMonitorStatus('offline');
    clearMentorBubble();
  };

  const tabs = [
    { id: 'tests', label: 'Test Cases' },
    { id: 'mentor', label: aiLoading ? 'Eng. Mohamed (...)' : 'Eng. Mohamed' },
    { id: 'hints', label: `Hints (${revealedHints}/${hints.length})` },
  ];

  return (
    <div dir="rtl" className="flex h-full min-h-0 min-w-0 flex-col">
      {/* Top Glass IDE Bar */}
      <div
        dir="ltr"
        className="flex shrink-0 items-center justify-between border-b border-white/10 bg-white/[0.03] px-3.5 py-2"
      >
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: palette.pink, boxShadow: '0 0 8px rgba(244, 114, 182, 0.7)' }}
          />
          <span className="font-mono text-xs font-bold sm:text-sm" style={{ color: palette.text }}>
            {fileName}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleClear}
            className="coddy-btn-ghost cursor-pointer px-3 py-1.5 text-xs"
          >
            مسح الكود
          </button>

          <button
            type="button"
            onClick={handleRun}
            className="coddy-btn-success cursor-pointer px-4 py-1.5 font-mono text-xs"
          >
            Run Code
          </button>
        </div>
      </div>

      {/* Monaco Code Editor */}
      <div
        dir="ltr"
        className="min-h-[200px] flex-1 border-l border-[#4E396B]"
        style={{ backgroundColor: '#1A1326' }}
      >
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

      {/* Results Panel with Glass Tabs */}
      <div
        className="flex h-[240px] shrink-0 flex-col border-t border-[#4E396B] bg-[#1E162B]/90"
      >
        {/* Tabs Header */}
        <div className="flex items-center justify-between border-b border-white/15 bg-white/[0.04] px-3 py-1.5">
          <div className="flex items-center gap-1.5">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`cursor-pointer px-3 py-1 text-xs ${
                    isActive ? 'coddy-btn-primary' : 'coddy-btn-ghost'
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
                        backgroundColor: '#3B151B',
                        borderColor: '#EF4444',
                        color: '#FDF2F8',
                      }}
                    >
                      <span className="font-bold" style={{ color: '#EF4444' }}>
                        Differences:{' '}
                      </span>
                      <span className="break-words">{runResult.diffMessage}</span>
                    </div>
                  )}

                  {/* Success Action */}
                  {runResult.passed && (
                    <div
                      className="coddy-glass-card flex flex-wrap items-center justify-between gap-3 p-3"
                      style={{ borderColor: palette.grass }}
                    >
                      <p
                        className="min-w-0 flex-1 break-words text-xs font-bold"
                        style={{ color: palette.grass }}
                      >
                        <CodeAwareText text={successMessage.replaceAll('{userName}', displayName)} />
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          resetIdeSession(exerciseKey);
                          onComplete();
                        }}
                        className="coddy-btn-success shrink-0 cursor-pointer px-4 py-2 text-xs"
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
            <div className="space-y-2.5">
              {runResult === null ? (
                <p className="text-xs leading-relaxed" style={{ color: palette.subtext }}>
                  اكتبي الكود واضغطي Run Code لما تخلصي.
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
                <>
                  {/* Local Validator Fallback / Immediate Guidance */}
                  <div
                    className="mc-slot p-3 text-xs leading-relaxed"
                    style={{
                      borderColor: palette.yellow,
                      color: palette.yellow,
                    }}
                  >
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="font-bold">Validator Feedback</span>
                      {runResult.errorType && (
                        <span
                          dir="ltr"
                          className="mc-badge px-2 py-0.5 font-mono text-[10px]"
                          style={{ backgroundColor: palette.crust, color: palette.subtext }}
                        >
                          {runResult.errorType}
                        </span>
                      )}
                    </div>
                    <p className="break-words">
                      <CodeAwareText text={runResult.mentorHint} />
                    </p>
                  </div>

                  {/* AI Mentor Loading State */}
                  {aiLoading && (
                    <div
                      className="mc-slot p-3 text-xs leading-relaxed"
                      style={{
                        borderColor: palette.sky,
                        color: palette.sky,
                      }}
                    >
                      <span className="font-bold">Eng. Mohamed بيراجع الكود... </span>
                      <span className="mr-1 text-[11px]" style={{ color: palette.subtext }}>
                        تقدري تكملي تعديل عادي.
                      </span>
                    </div>
                  )}

                  {/* AI Mentor Structured Explanation & Progressive Hint */}
                  {!aiLoading && aiAnalysis && (
                    <div
                      className="mc-panel space-y-2 p-3 text-xs leading-relaxed"
                      style={{ borderColor: palette.sky }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold" style={{ color: palette.sky }}>
                          Eng. Mohamed (AI Mentor)
                        </span>
                        <span
                          className="mc-badge px-2 py-0.5 font-mono text-[10px] font-bold"
                          style={{ backgroundColor: palette.crust, color: palette.yellow }}
                        >
                          Hint {aiAnalysis.hintLevel}/3
                        </span>
                      </div>

                      <p className="break-words" style={{ color: palette.text }}>
                        <CodeAwareText text={aiAnalysis.explanation} />
                      </p>

                      <div
                        className="mc-slot p-2.5"
                        style={{ borderColor: palette.yellow, color: palette.yellow }}
                      >
                        <span className="font-bold">تلميح: </span>
                        <span className="break-words">
                          <CodeAwareText text={aiAnalysis.hint} />
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="text-[11px]" style={{ color: palette.green }}>
                          {aiAnalysis.encouragement}
                        </span>

                        {aiAnalysis.hintLevel < 3 && (
                          <button
                            type="button"
                            onClick={handleRequestNextAiHint}
                            className="mc-btn mc-btn-gold cursor-pointer px-3 py-1 text-[11px]"
                          >
                            تلميح أوضح (Level {aiAnalysis.hintLevel + 1}/3)
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Safe Fallback Notice if AI Failed/Timed Out */}
                  {!aiLoading && aiFallback && !aiAnalysis && (
                    <p className="text-[11px]" style={{ color: palette.subtext }}>
                      المساعد الذكي مش متاح دلوقتي — ملاحظة المحقق فوق هتساعدك تحليها.
                    </p>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === 'hints' && (
            <div className="space-y-2.5">
              {revealedHints === 0 ? (
                <p className="text-xs" style={{ color: palette.subtext }}>
                  التلميحات مخفية عشان تجربي الأول. لو احتجتي مساعدة اضغطي الزر تحت.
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
                      <span className="font-bold">Hint {idx + 1}: </span>
                      <span className="break-words">
                        <CodeAwareText text={hint} />
                      </span>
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
                  عرض التلميح التالي ({revealedHints + 1}/{hints.length})
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
