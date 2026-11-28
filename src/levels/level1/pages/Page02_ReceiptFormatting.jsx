import { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import WorkspaceLayout from '../../../components/layout/WorkspaceLayout';
import DialogueBox from '../../../components/ui/DialogueBox';
import ConceptNotes from '../../../components/ui/ConceptNotes';
import JuiceTypingArena from '../../../components/ui/JuiceTypingArena';
import CoddyJavaIDE from '../../../components/ui/CoddyJavaIDE';
import KnowledgeCelebrationModal from '../../../components/ui/KnowledgeCelebrationModal';
import { GuidelinesPanel, OutroDialogue } from '../../../components/ui/PageChrome';
import { useGameStore } from '../../../store/useGameStore';
import { scene2Data } from '../../../data/level1_scene2';
import { palette } from '../../../theme/palette';

function defineReadOnlyTheme(monaco) {
  monaco.editor.defineTheme('minecraft-craft', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: '', foreground: palette.text.slice(1), background: palette.crust.slice(1) },
      { token: 'keyword', foreground: palette.yellow.slice(1), fontStyle: 'bold' },
      { token: 'type', foreground: palette.sky.slice(1) },
      { token: 'string', foreground: palette.green.slice(1) },
      { token: 'comment', foreground: palette.stone.slice(1), fontStyle: 'italic' },
      { token: 'identifier', foreground: palette.text.slice(1) },
    ],
    colors: {
      'editor.background': palette.crust,
      'editor.foreground': palette.text,
      'editorLineNumber.foreground': palette.stone,
      'editor.lineHighlightBackground': palette.mantle,
    },
  });
}

export default function Page02_ReceiptFormatting() {
  const currentStep = useGameStore((state) => state.currentStep);
  const setCurrentStep = useGameStore((state) => state.setCurrentStep);
  const setMasteryProgress = useGameStore((state) => state.setMasteryProgress);
  const setMentorState = useGameStore((state) => state.setMentorState);
  const setMonitorStatus = useGameStore((state) => state.setMonitorStatus);
  const setWorkspaceMode = useGameStore((state) => state.setWorkspaceMode);
  const setViewMode = useGameStore((state) => state.setViewMode);
  const addXp = useGameStore((state) => state.addXp);
  const resetCombo = useGameStore((state) => state.resetCombo);
  const resetMistakes = useGameStore((state) => state.resetMistakes);
  const devForceCelebration = useGameStore((state) => state.devForceCelebration);
  const setDevForceCelebration = useGameStore((state) => state.setDevForceCelebration);

  const [isCelebrationOpen, setIsCelebrationOpen] = useState(false);
  const [selectedPreviewIdx, setSelectedPreviewIdx] = useState(0);
  const showCelebration = isCelebrationOpen || devForceCelebration;

  useEffect(() => {
    if (currentStep === 'intro' || currentStep === 'outro') {
      setWorkspaceMode('wide');
    } else {
      setWorkspaceMode('desk');
    }
  }, [currentStep, setWorkspaceMode]);

  if (currentStep === 'intro') {
    return (
      <WorkspaceLayout>
        <DialogueBox dialogues={scene2Data.introDialogues} />
      </WorkspaceLayout>
    );
  }

  if (currentStep === 'notes') {
    const startStage1 = () => {
      setMentorState('idle');
      setMonitorStatus('offline');
      resetCombo();
      resetMistakes();
      setCurrentStep('stage1_ghost');
    };

    const previews = scene2Data.notesData.livePreviews;
    const activePreview = previews[selectedPreviewIdx] || previews[0];

    return (
      <WorkspaceLayout
        rightPanel={
          <ConceptNotes notesData={scene2Data.notesData} onComplete={startStage1} />
        }
        leftPanel={
          <div dir="rtl" className="flex h-full min-h-0 flex-col">
            <div
              dir="ltr"
              className="mc-panel-wood flex items-center justify-between px-4 py-2"
            >
              <span className="font-mono text-xs font-bold" style={{ color: palette.text }}>
                {scene2Data.notesData.referenceFileName} (Read-Only Examples)
              </span>
              <span className="text-xs" style={{ color: palette.subtext }}>
                أمثلة الطباعة ورموز الهروب
              </span>
            </div>

            <div dir="ltr" className="min-h-[190px] flex-1" style={{ backgroundColor: palette.crust }}>
              <Editor
                height="100%"
                defaultLanguage="java"
                theme="minecraft-craft"
                beforeMount={defineReadOnlyTheme}
                value={scene2Data.notesData.referenceCode}
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  padding: { top: 12, bottom: 12 },
                }}
              />
            </div>

            {/* Live Receipt Output & Cursor '|' Preview */}
            <div
              className="space-y-2.5 border-t-4 p-3.5"
              style={{
                backgroundColor: palette.mantle,
                borderColor: palette.crust,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold" style={{ color: palette.yellow }}>
                  معاينة مخرجات الريسيت ومؤشر القلم |
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {previews.map((p, idx) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setSelectedPreviewIdx(idx)}
                      className={`mc-btn cursor-pointer px-2.5 py-1 text-[11px] ${
                        selectedPreviewIdx === idx ? 'mc-btn-water' : 'mc-btn-stone'
                      }`}
                    >
                      مثال {idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div
                dir="ltr"
                className="mc-slot p-3 font-mono text-xs"
                style={{ color: palette.grass }}
              >
                <div className="mb-1 text-[11px]" style={{ color: palette.subtext }}>
                  {activePreview.label}
                </div>
                <pre className="whitespace-pre-wrap">{activePreview.output}</pre>
              </div>

              <p className="text-xs" style={{ color: palette.text }}>
                {activePreview.note}
              </p>
            </div>

            <div
              className="flex flex-wrap items-center justify-between gap-3 border-t-4 p-3.5"
              style={{
                backgroundColor: palette.base,
                borderColor: palette.crust,
              }}
            >
              <p className="text-xs" style={{ color: palette.subtext }}>
                جربي الأمثلة فوق، ولما تجهزي ابدئي المرحلة 1.
              </p>
              <button
                type="button"
                onClick={startStage1}
                className="mc-btn mc-btn-grass shrink-0 cursor-pointer px-5 py-2 text-xs sm:text-sm"
              >
                فهمت كل كلمة.. ابدئي المرحلة 1 ▶
              </button>
            </div>
          </div>
        }
      />
    );
  }

  if (currentStep === 'stage1_ghost') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="المرحلة 1 من 4 — كتابة شبحية"
            title={scene2Data.stage1Ghost.title}
            guidelines={scene2Data.stage1Ghost.guidelines}
          />
        }
        leftPanel={
          <JuiceTypingArena
            key="p2_stage1_ghost"
            mode="ghost"
            config={scene2Data.stage1Ghost}
            onComplete={() => {
              addXp(30);
              setMasteryProgress(25);
              setMentorState('idle');
              setMonitorStatus('offline');
              resetMistakes();
              setCurrentStep('stage2_fill');
            }}
          />
        }
      />
    );
  }

  if (currentStep === 'stage2_fill') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="المرحلة 2 من 4 — إكمال الكلمات"
            title={scene2Data.stage2Fill.title}
            guidelines={scene2Data.stage2Fill.guidelines}
          />
        }
        leftPanel={
          <JuiceTypingArena
            key="p2_stage2_fill"
            mode="fill"
            config={scene2Data.stage2Fill}
            onComplete={() => {
              addXp(40);
              setMasteryProgress(50);
              setMentorState('idle');
              setMonitorStatus('offline');
              resetMistakes();
              setCurrentStep('stage3_bugsmash');
            }}
          />
        }
      />
    );
  }

  if (currentStep === 'stage3_bugsmash') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="المرحلة 3 من 4 — صيد الأخطاء"
            title={scene2Data.stage3BugSmash.title}
            guidelines={scene2Data.stage3BugSmash.guidelines}
          />
        }
        leftPanel={
          <JuiceTypingArena
            key="p2_stage3_bugsmash"
            mode="bugsmash"
            config={scene2Data.stage3BugSmash}
            onComplete={() => {
              addXp(50);
              setMasteryProgress(75);
              setMentorState('idle');
              setMonitorStatus('offline');
              resetMistakes();
              setCurrentStep('stage4_boss');
            }}
          />
        }
      />
    );
  }

  if (currentStep === 'stage4_boss') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="المرحلة 4 من 4 — Boss Fight"
            title={scene2Data.stage4Boss.title}
            guidelines={scene2Data.stage4Boss.guidelines}
          />
        }
        leftPanel={
          <CoddyJavaIDE
            key="p2_stage4_boss"
            fileName={scene2Data.stage4Boss.fileName}
            exerciseTitle={scene2Data.stage4Boss.title}
            exerciseGuidelines={scene2Data.stage4Boss.guidelines}
            expectedClassName={scene2Data.stage4Boss.expectedClassName}
            expectedOutput={scene2Data.stage4Boss.expectedOutput}
            requiredTokens={scene2Data.stage4Boss.requiredTokens}
            hints={scene2Data.stage4Boss.hints}
            successMessage={scene2Data.stage4Boss.successMessage}
            nextButtonLabel={scene2Data.stage4Boss.nextButtonLabel}
            onComplete={() => {
              addXp(100);
              setMasteryProgress(100);
              setMentorState('happy');
              setMonitorStatus('online');
              setCurrentStep('outro');
            }}
          />
        }
      />
    );
  }

  return (
    <WorkspaceLayout>
      <OutroDialogue
        dialogues={scene2Data.outroDialogues}
        onOpenCelebration={() => setIsCelebrationOpen(true)}
      />
      <KnowledgeCelebrationModal
        isOpen={showCelebration}
        pageId={2}
        pageTitle="الريسيت المخبّط (print & Escape Sequences)"
        items={scene2Data.knowledgeChecklist}
        onFinish={() => {
          setIsCelebrationOpen(false);
          setDevForceCelebration(false);
          setViewMode('map');
        }}
      />
    </WorkspaceLayout>
  );
}
