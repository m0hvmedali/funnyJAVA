import { useEffect, useState } from 'react';
import WorkspaceLayout from '../../../components/layout/WorkspaceLayout';
import DialogueBox from '../../../components/ui/DialogueBox';
import MakeupBoxGame from '../../../components/ui/MakeupBoxGame';
import CoddyJavaIDE from '../../../components/ui/CoddyJavaIDE';
import KnowledgeCelebrationModal from '../../../components/ui/KnowledgeCelebrationModal';
import { GuidelinesPanel, OutroDialogue } from '../../../components/ui/PageChrome';
import { useGameStore } from '../../../store/useGameStore';
import { scene5Data } from '../../../data/level1_scene5';

export default function Page05_VariablesAndTypes() {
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

  const validP5Steps = ['intro', 'makeup_box', 'boss_ide', 'outro'];
  const normalizedStep = validP5Steps.includes(currentStep) ? currentStep : 'makeup_box';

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
          dialogues={scene5Data.introDialogues}
          onComplete={() => setCurrentStep('makeup_box')}
        />
      </WorkspaceLayout>
    );
  }

  if (normalizedStep === 'makeup_box') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="لعبة بوكس الميكب"
            title="المتغيرات وأنواع البيانات في دقيقة"
            guidelines={[
              'كل خانة في البوكس ليها نوع: String للكلام، int للعدد الصحيح، double للكسور.',
              "char لحرف واحد بين ' '، و boolean لـ true أو false بدون تنصيص.",
              'لتبديل القيمة بنكتب الاسم = القيمة الجديدة من غير إعادة النوع!',
            ]}
          />
        }
        leftPanel={
          <MakeupBoxGame
            onComplete={() => {
              addXp(70);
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
            title={scene5Data.bossTask.title}
            guidelines={scene5Data.bossTask.guidelines}
          />
        }
        leftPanel={
          <CoddyJavaIDE
            key="p5_boss_ide"
            fileName={scene5Data.bossTask.fileName}
            exerciseTitle={scene5Data.bossTask.title}
            exerciseGuidelines={scene5Data.bossTask.guidelines}
            initialCode={scene5Data.bossTask.initialCode}
            expectedClassName={scene5Data.bossTask.expectedClassName}
            expectedOutput={scene5Data.bossTask.expectedOutput}
            requiredVariableTypes={scene5Data.bossTask.requiredVariableTypes}
            requireReassignment={scene5Data.bossTask.requireReassignment}
            hints={scene5Data.bossTask.hints}
            successMessage={scene5Data.bossTask.successMessage}
            nextButtonLabel={scene5Data.bossTask.nextButtonLabel}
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
        dialogues={scene5Data.outroDialogues}
        onOpenCelebration={() => setIsCelebrationOpen(true)}
      />
      <KnowledgeCelebrationModal
        isOpen={showCelebration}
        pageId={5}
        pageTitle="بوكس الميكب (Variables & Data Types)"
        items={scene5Data.knowledgeChecklist}
        onFinish={() => {
          setIsCelebrationOpen(false);
          setDevForceCelebration(false);
          setViewMode('map');
        }}
      />
    </WorkspaceLayout>
  );
}
