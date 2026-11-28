import { useEffect, useState } from 'react';
import WorkspaceLayout from '../../../components/layout/WorkspaceLayout';
import DialogueBox from '../../../components/ui/DialogueBox';
import CandyMathGame from '../../../components/ui/CandyMathGame';
import CoddyJavaIDE from '../../../components/ui/CoddyJavaIDE';
import KnowledgeCelebrationModal from '../../../components/ui/KnowledgeCelebrationModal';
import { GuidelinesPanel, OutroDialogue } from '../../../components/ui/PageChrome';
import { useGameStore } from '../../../store/useGameStore';
import { scene6Data } from '../../../data/level1_scene6';

export default function Page06_Operators() {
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

  const validP6Steps = ['intro', 'candy_math', 'boss_ide', 'outro'];
  const normalizedStep = validP6Steps.includes(currentStep) ? currentStep : 'candy_math';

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
          dialogues={scene6Data.introDialogues}
          onComplete={() => setCurrentStep('candy_math')}
        />
      </WorkspaceLayout>
    );
  }

  if (normalizedStep === 'candy_math') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="لعبة الكاندي السحرية"
            title="الحساب البسيط في جافا"
            guidelines={[
              'الجمع + والطرح - زي الحساب العادي بالظبط.',
              'الضرب في الكمبيوتر بيتكتب نجمة * بدل ×.',
              'القسمة في الكمبيوتر بتتكتب شرطة / بدل ÷.',
            ]}
          />
        }
        leftPanel={
          <CandyMathGame
            onComplete={() => {
              addXp(60);
              setMasteryProgress(60);
              setMentorState('idle');
              setMonitorStatus('offline');
              resetCombo();
              resetMistakes();
              setCurrentStep('boss_ide');
            }}
          />
        }
      />
    );
  }

  if (normalizedStep === 'boss_ide') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="التحدي العملي — Boss Fight"
            title={scene6Data.bossTask.title}
            guidelines={scene6Data.bossTask.guidelines}
          />
        }
        leftPanel={
          <CoddyJavaIDE
            key="p6_boss_ide"
            fileName={scene6Data.bossTask.fileName}
            exerciseTitle={scene6Data.bossTask.title}
            exerciseGuidelines={scene6Data.bossTask.guidelines}
            initialCode={scene6Data.bossTask.initialCode}
            expectedClassName={scene6Data.bossTask.expectedClassName}
            expectedOutput={scene6Data.bossTask.expectedOutput}
            requiredOperators={scene6Data.bossTask.requiredOperators}
            hints={scene6Data.bossTask.hints}
            successMessage={scene6Data.bossTask.successMessage}
            nextButtonLabel={scene6Data.bossTask.nextButtonLabel}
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
        dialogues={scene6Data.outroDialogues}
        onOpenCelebration={() => setIsCelebrationOpen(true)}
      />
      <KnowledgeCelebrationModal
        isOpen={showCelebration}
        pageId={6}
        pageTitle="لعبة الكاندي (الحساب البسيط)"
        items={scene6Data.knowledgeChecklist}
        onFinish={() => {
          setIsCelebrationOpen(false);
          setDevForceCelebration(false);
          setViewMode('map');
        }}
      />
    </WorkspaceLayout>
  );
}
