import { useEffect, useState } from 'react';
import WorkspaceLayout from '../../../components/layout/WorkspaceLayout';
import DialogueBox from '../../../components/ui/DialogueBox';
import VaultPourGame from '../../../components/ui/VaultPourGame';
import CoddyJavaIDE from '../../../components/ui/CoddyJavaIDE';
import KnowledgeCelebrationModal from '../../../components/ui/KnowledgeCelebrationModal';
import { GuidelinesPanel, OutroDialogue } from '../../../components/ui/PageChrome';
import { useGameStore } from '../../../store/useGameStore';
import { level2Scene3Data } from '../../../data/level2_scene3';
import { palette } from '../../../theme/palette';

function TalaatStation3Banner() {
  const { ticket } = level2Scene3Data;
  return (
    <div className="mc-panel-wood p-3.5" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          dir="ltr"
          className="mc-badge px-2.5 py-0.5 font-mono text-[11px] font-bold"
          style={{ backgroundColor: palette.yellow, color: palette.crust }}
        >
          {ticket.id} • {ticket.budget}
        </span>
        <span className="text-xs font-bold" style={{ color: palette.sand }}>
          العميل: {ticket.clientName}
        </span>
      </div>
      <p className="mt-1.5 text-xs font-bold sm:text-sm" style={{ color: palette.text }}>
        {ticket.title}
      </p>
    </div>
  );
}

function VaultCastingSideNotes() {
  return (
    <div dir="rtl" className="min-w-0 space-y-2.5">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-xs font-bold sm:text-sm" style={{ color: palette.yellow }}>
          بطاقات الشرح السريعة (5 بطاقات)
        </h3>
        <span className="text-[11px] font-semibold" style={{ color: palette.subtext }}>
          Type Casting
        </span>
      </div>

      {level2Scene3Data.sideNoteCards.map((card, index) => (
        <article key={card.id} className="mc-panel min-w-0 space-y-2 p-3">
          <div className="flex items-start gap-2">
            <span className="text-base leading-none">{card.icon}</span>
            <div className="min-w-0 flex-1">
              <h4
                className="break-words text-xs font-bold sm:text-sm"
                style={{ color: palette.yellow }}
              >
                {index + 1}. {card.title}
              </h4>
              <p
                className="mt-1 break-words text-xs leading-relaxed"
                style={{ color: palette.text }}
              >
                {card.summary}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            {card.codeLines.map((item, idx) => (
              <div
                key={idx}
                className="mc-slot flex flex-wrap items-center justify-between gap-1.5 overflow-x-auto px-2.5 py-1.5 text-[11px]"
              >
                <code
                  dir="ltr"
                  className="whitespace-nowrap font-mono font-bold"
                  style={{ color: palette.sky }}
                >
                  {item.code}
                </code>
                <span className="font-semibold" style={{ color: palette.green }}>
                  {item.note}
                </span>
              </div>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

export default function Page03_VaultCasting() {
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

  const validSteps = ['intro', 'vault_game', 'boss_ide', 'outro'];
  const mappedStep = currentStep === 'stage4_boss' ? 'boss_ide' : currentStep;
  const normalizedStep = validSteps.includes(mappedStep) ? mappedStep : 'vault_game';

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
          dialogues={level2Scene3Data.introDialogues}
          onComplete={() => setCurrentStep('vault_game')}
        />
      </WorkspaceLayout>
    );
  }

  if (normalizedStep === 'vault_game') {
    return (
      <WorkspaceLayout
        rightPanel={
          <div className="space-y-3">
            <TalaatStation3Banner />
            <VaultCastingSideNotes />
          </div>
        }
        leftPanel={
          <VaultPourGame
            onComplete={() => {
              addXp(90);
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
          <div className="space-y-3">
            <TalaatStation3Banner />
            <GuidelinesPanel
              badge="Boss Challenge"
              title={level2Scene3Data.bossTask.title}
              guidelines={level2Scene3Data.bossTask.guidelines}
            />
            <VaultCastingSideNotes />
          </div>
        }
        leftPanel={
          <CoddyJavaIDE
            key="l2_p3_boss_ide"
            fileName={level2Scene3Data.bossTask.fileName}
            exerciseTitle={level2Scene3Data.bossTask.title}
            exerciseGuidelines={level2Scene3Data.bossTask.guidelines}
            initialCode={level2Scene3Data.bossTask.initialCode}
            expectedClassName={level2Scene3Data.bossTask.expectedClassName}
            expectedOutput={level2Scene3Data.bossTask.expectedOutput}
            requiredOperators={level2Scene3Data.bossTask.requiredOperators}
            hints={level2Scene3Data.bossTask.hints}
            successMessage={level2Scene3Data.bossTask.successMessage}
            nextButtonLabel={level2Scene3Data.bossTask.nextButtonLabel}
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
        dialogues={level2Scene3Data.outroDialogues}
        onOpenCelebration={() => setIsCelebrationOpen(true)}
      />
      <KnowledgeCelebrationModal
        isOpen={showCelebration}
        pageId={203}
        pageTitle="خزنة الكوباية والجردل (Type Casting)"
        items={level2Scene3Data.knowledgeChecklist}
        onFinish={() => {
          setIsCelebrationOpen(false);
          setDevForceCelebration(false);
          setViewMode('map');
        }}
      />
    </WorkspaceLayout>
  );
}
