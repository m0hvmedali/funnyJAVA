import { useEffect, useState } from 'react';
import WorkspaceLayout from '../../../components/layout/WorkspaceLayout';
import DialogueBox from '../../../components/ui/DialogueBox';
import StringTrainGame from '../../../components/ui/StringTrainGame';
import CoddyJavaIDE from '../../../components/ui/CoddyJavaIDE';
import KnowledgeCelebrationModal from '../../../components/ui/KnowledgeCelebrationModal';
import { GuidelinesPanel, OutroDialogue } from '../../../components/ui/PageChrome';
import { useGameStore } from '../../../store/useGameStore';
import { scene8Data } from '../../../data/level1_scene8';

export default function Page08_StringConcatenation() {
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

  const validP8Steps = ['intro', 'string_train', 'boss_ide', 'outro'];
  const normalizedStep = validP8Steps.includes(currentStep) ? currentStep : 'string_train';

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
          dialogues={scene8Data.introDialogues}
          onComplete={() => setCurrentStep('string_train')}
        />
      </WorkspaceLayout>
    );
  }

  if (normalizedStep === 'string_train') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="قطار المكعبات السحري"
            title="دمج النصوص في جافا (String +)"
            guidelines={[
              'علامة + مع النصوص بتضم الكلمات ورا بعضها زي عربات القطار.',
              'الكمبيوتر مش بيسيب مسافة لوحده؛ لازم نضيف " " في النص.',
              'دمج نص مع رقم ("Java" + 11) بيحول الرقم لنص ويلزقه.',
            ]}
          />
        }
        leftPanel={
          <StringTrainGame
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
            title={scene8Data.bossTask.title}
            guidelines={scene8Data.bossTask.guidelines}
          />
        }
        leftPanel={
          <CoddyJavaIDE
            key="p8_boss_ide"
            fileName={scene8Data.bossTask.fileName}
            exerciseTitle={scene8Data.bossTask.title}
            exerciseGuidelines={scene8Data.bossTask.guidelines}
            initialCode={scene8Data.bossTask.initialCode}
            expectedClassName={scene8Data.bossTask.expectedClassName}
            expectedOutput={scene8Data.bossTask.expectedOutput}
            requiredTokens={scene8Data.bossTask.requiredTokens}
            hints={scene8Data.bossTask.hints}
            successMessage={scene8Data.bossTask.successMessage}
            nextButtonLabel={scene8Data.bossTask.nextButtonLabel}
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
        dialogues={scene8Data.outroDialogues}
        onOpenCelebration={() => setIsCelebrationOpen(true)}
      />
      <KnowledgeCelebrationModal
        isOpen={showCelebration}
        pageId={8}
        pageTitle="قطار دمج النصوص (String Concatenation)"
        items={scene8Data.knowledgeChecklist}
        onFinish={() => {
          setIsCelebrationOpen(false);
          setDevForceCelebration(false);
          setViewMode('map');
        }}
      />
    </WorkspaceLayout>
  );
}
