import { useEffect, useState } from 'react';
import WorkspaceLayout from '../../../components/layout/WorkspaceLayout';
import DialogueBox from '../../../components/ui/DialogueBox';
import ConceptNotes from '../../../components/ui/ConceptNotes';
import CompilerXRayLab from '../../../components/ui/CompilerXRayLab';
import CoddyJavaIDE from '../../../components/ui/CoddyJavaIDE';
import KnowledgeCelebrationModal from '../../../components/ui/KnowledgeCelebrationModal';
import { GuidelinesPanel, OutroDialogue } from '../../../components/ui/PageChrome';
import { useGameStore } from '../../../store/useGameStore';
import { scene4Data } from '../../../data/level1_scene4';

export default function Page04_Comments() {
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

  const validP4Steps = ['intro', 'xray_lab', 'boss_ide', 'outro'];
  const normalizedStep = validP4Steps.includes(currentStep) ? currentStep : 'xray_lab';

  useEffect(() => {
    if (normalizedStep === 'intro' || normalizedStep === 'outro') {
      setWorkspaceMode('wide');
    } else {
      setWorkspaceMode('desk');
    }
  }, [normalizedStep, setWorkspaceMode]);

  if (normalizedStep === 'intro') {
    return (
      <WorkspaceLayout>
        <DialogueBox
          dialogues={scene4Data.introDialogues}
          onComplete={() => setCurrentStep('xray_lab')}
        />
      </WorkspaceLayout>
    );
  }

  if (normalizedStep === 'xray_lab') {
    const goToBossIde = () => {
      addXp(40);
      setMasteryProgress(50);
      setMentorState('idle');
      setMonitorStatus('offline');
      resetCombo();
      resetMistakes();
      setCurrentStep('boss_ide');
    };

    return (
      <WorkspaceLayout
        rightPanel={
          <div className="flex h-full min-h-0 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto">
              <ConceptNotes notesData={scene4Data.notesData} onComplete={goToBossIde} />
            </div>
          </div>
        }
        leftPanel={<CompilerXRayLab onComplete={goToBossIde} />}
      />
    );
  }

  if (normalizedStep === 'boss_ide') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="التحدي العملي — Boss Fight"
            title={scene4Data.bossTask.title}
            guidelines={scene4Data.bossTask.guidelines}
          />
        }
        leftPanel={
          <CoddyJavaIDE
            key="p4_boss_ide"
            fileName={scene4Data.bossTask.fileName}
            exerciseTitle={scene4Data.bossTask.title}
            exerciseGuidelines={scene4Data.bossTask.guidelines}
            initialCode={scene4Data.bossTask.initialCode}
            expectedClassName={scene4Data.bossTask.expectedClassName}
            expectedOutput={scene4Data.bossTask.expectedOutput}
            mustKeepCodeText={scene4Data.bossTask.mustKeepCodeText}
            requireSingleLineComment={scene4Data.bossTask.requireSingleLineComment}
            requireMultiLineComment={scene4Data.bossTask.requireMultiLineComment}
            requireJavadoc={scene4Data.bossTask.requireJavadoc}
            hints={scene4Data.bossTask.hints}
            successMessage={scene4Data.bossTask.successMessage}
            nextButtonLabel={scene4Data.bossTask.nextButtonLabel}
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
        dialogues={scene4Data.outroDialogues}
        onOpenCelebration={() => setIsCelebrationOpen(true)}
      />
      <KnowledgeCelebrationModal
        isOpen={showCelebration}
        pageId={4}
        pageTitle="نظارة المترجم وكتم العروض (Comments)"
        items={scene4Data.knowledgeChecklist}
        onFinish={() => {
          setIsCelebrationOpen(false);
          setDevForceCelebration(false);
          setViewMode('map');
        }}
      />
    </WorkspaceLayout>
  );
}
