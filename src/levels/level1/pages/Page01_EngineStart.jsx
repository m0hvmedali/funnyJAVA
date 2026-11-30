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
import { scene1Data } from '../../../data/level1_scene1';
import { palette } from '../../../theme/palette';

function defineReadOnlyTheme(monaco) {
  monaco.editor.defineTheme('minecraft-craft', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: '', foreground: 'FDF2F8', background: '16111C' },
      { token: 'keyword', foreground: 'F472B6', fontStyle: 'bold' },
      { token: 'type', foreground: 'F472B6', fontStyle: 'bold' },
      { token: 'string', foreground: '34D399' },
      { token: 'comment', foreground: '9A85A8', fontStyle: 'italic' },
      { token: 'number', foreground: 'FBBF24' },
      { token: 'identifier', foreground: 'FDF2F8' },
    ],
    colors: {
      'editor.background': '#16111C',
      'editor.foreground': '#FDF2F8',
      'editorGutter.background': '#21192B',
      'editorLineNumber.foreground': '#9A85A8',
      'editor.lineHighlightBackground': '#21192B',
    },
  });
}

export default function Page01_EngineStart() {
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
        <DialogueBox />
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

    return (
      <WorkspaceLayout
        rightPanel={
          <ConceptNotes notesData={scene1Data.notesData} onComplete={startStage1} />
        }
        leftPanel={
          <div dir="rtl" className="flex h-full min-h-0 flex-col">
            <div
              dir="ltr"
              className="mc-panel-wood flex items-center justify-between px-4 py-2"
            >
              <span className="font-mono text-xs font-bold" style={{ color: palette.text }}>
                {scene1Data.notesData.referenceFileName} (Read-Only Reference)
              </span>
              <span className="text-xs" style={{ color: palette.subtext }}>
                مرجع الكود الكامل
              </span>
            </div>

            <div dir="ltr" className="min-h-[240px] flex-1" style={{ backgroundColor: palette.crust }}>
              <Editor
                height="100%"
                defaultLanguage="java"
                theme="minecraft-craft"
                beforeMount={defineReadOnlyTheme}
                value={scene1Data.notesData.referenceCode}
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontSize: 15,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  padding: { top: 16, bottom: 16 },
                }}
              />
            </div>

            <div
              className="flex flex-wrap items-center justify-between gap-3 border-t-4 p-4"
              style={{
                backgroundColor: palette.base,
                borderColor: palette.crust,
              }}
            >
              <p className="text-xs" style={{ color: palette.subtext }}>
                اقرئي البطاقات على اليمين وتابعي شكل الكود هنا، ولما تجهزي ابدئي الكتابة الممتعة.
              </p>
              <button
                type="button"
                onClick={startStage1}
                className="mc-btn mc-btn-grass shrink-0 cursor-pointer px-5 py-2.5 text-xs sm:text-sm"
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
            badge="Stage 1/4 — Typing"
            title={scene1Data.stage1Ghost.title}
            guidelines={scene1Data.stage1Ghost.guidelines}
          />
        }
        leftPanel={
          <JuiceTypingArena
            key="stage1_ghost"
            mode="ghost"
            config={scene1Data.stage1Ghost}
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
            badge="Stage 2/4 — Fill Blanks"
            title={scene1Data.stage2Fill.title}
            guidelines={scene1Data.stage2Fill.guidelines}
          />
        }
        leftPanel={
          <JuiceTypingArena
            key="stage2_fill"
            mode="fill"
            config={scene1Data.stage2Fill}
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
            badge="Stage 3/4 — Bug Fix"
            title={scene1Data.stage3BugSmash.title}
            guidelines={scene1Data.stage3BugSmash.guidelines}
          />
        }
        leftPanel={
          <JuiceTypingArena
            key="stage3_bugsmash"
            mode="bugsmash"
            config={scene1Data.stage3BugSmash}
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
            badge="Stage 4/4 — Boss Challenge"
            title={scene1Data.stage4Boss.title}
            guidelines={scene1Data.stage4Boss.guidelines}
          />
        }
        leftPanel={
          <CoddyJavaIDE
            key="stage4_boss"
            fileName={scene1Data.stage4Boss.fileName}
            exerciseTitle={scene1Data.stage4Boss.title}
            exerciseGuidelines={scene1Data.stage4Boss.guidelines}
            expectedClassName={scene1Data.stage4Boss.expectedClassName}
            expectedOutput={scene1Data.stage4Boss.expectedOutput}
            hints={scene1Data.stage4Boss.hints}
            successMessage={scene1Data.stage4Boss.successMessage}
            nextButtonLabel={scene1Data.stage4Boss.nextButtonLabel}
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
        dialogues={scene1Data.outroDialogues}
        onOpenCelebration={() => setIsCelebrationOpen(true)}
      />
      <KnowledgeCelebrationModal
        isOpen={showCelebration}
        pageId={1}
        pageTitle="تشغيل الموتور (Main.java)"
        items={scene1Data.knowledgeChecklist}
        onFinish={() => {
          setIsCelebrationOpen(false);
          setDevForceCelebration(false);
          setViewMode('map');
        }}
      />
    </WorkspaceLayout>
  );
}
