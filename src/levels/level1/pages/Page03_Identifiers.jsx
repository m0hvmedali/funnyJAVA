import { useEffect, useState } from 'react';
import WorkspaceLayout from '../../../components/layout/WorkspaceLayout';
import DialogueBox from '../../../components/ui/DialogueBox';
import ConceptNotes from '../../../components/ui/ConceptNotes';
import IdentifierSorterGame from '../../../components/ui/IdentifierSorterGame';
import JuiceTypingArena from '../../../components/ui/JuiceTypingArena';
import CoddyJavaIDE from '../../../components/ui/CoddyJavaIDE';
import KnowledgeCelebrationModal from '../../../components/ui/KnowledgeCelebrationModal';
import { GuidelinesPanel, OutroDialogue } from '../../../components/ui/PageChrome';
import { useGameStore } from '../../../store/useGameStore';
import { scene3Data } from '../../../data/level1_scene3';
import { palette } from '../../../theme/palette';

export default function Page03_Identifiers() {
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
        <DialogueBox dialogues={scene3Data.introDialogues} />
      </WorkspaceLayout>
    );
  }

  if (currentStep === 'notes') {
    const startStage1 = () => {
      setMentorState('idle');
      setMonitorStatus('offline');
      resetCombo();
      resetMistakes();
      setCurrentStep('stage1_sorter');
    };

    return (
      <WorkspaceLayout
        rightPanel={
          <ConceptNotes notesData={scene3Data.notesData} onComplete={startStage1} />
        }
        leftPanel={
          <div dir="rtl" className="flex h-full min-h-0 flex-col justify-between p-4 sm:p-5">
            <div className="space-y-4 overflow-y-auto">
              <div>
                <h3 className="text-base font-bold sm:text-lg" style={{ color: palette.text }}>
                  جدول المقارنة السريع: Legal ✅ مقابل Illegal ❌
                </h3>
                <p className="mt-1 text-xs" style={{ color: palette.subtext }}>
                  شوفي الفرق بين الأسماء القانونية والأسماء الممنوعة في جافا.
                </p>
              </div>

              <div className="mc-slot overflow-x-auto">
                <table className="w-full text-right text-xs sm:text-sm">
                  <thead>
                    <tr
                      className="border-b-2"
                      style={{
                        backgroundColor: palette.base,
                        borderColor: palette.crust,
                        color: palette.subtext,
                      }}
                    >
                      <th className="px-3 py-2.5">مسموح ✅ (Legal)</th>
                      <th className="px-3 py-2.5">ممنوع ❌ (Illegal)</th>
                      <th className="px-3 py-2.5">السبب</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scene3Data.notesData.comparisonTable.map((row) => (
                      <tr
                        key={row.legal}
                        className="border-b last:border-b-0"
                        style={{ borderColor: palette.crust }}
                      >
                        <td
                          dir="ltr"
                          className="px-3 py-2.5 text-left font-mono font-bold"
                          style={{ color: palette.grass }}
                        >
                          {row.legal}
                        </td>
                        <td
                          dir="ltr"
                          className="px-3 py-2.5 text-left font-mono font-bold"
                          style={{ color: palette.red }}
                        >
                          {row.illegal}
                        </td>
                        <td className="px-3 py-2.5" style={{ color: palette.text }}>
                          {row.reason}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div
              className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t-4 pt-4"
              style={{ borderColor: palette.crust }}
            >
              <p className="text-xs" style={{ color: palette.subtext }}>
                فهمتي الـ 4 قوانين؟ يلا نفرز أسماء المبرمج الهربان!
              </p>
              <button
                type="button"
                onClick={startStage1}
                className="mc-btn mc-btn-grass cursor-pointer px-5 py-2.5 text-xs sm:text-sm"
              >
                فهمت القوانين.. ابدئي الفرز السريع ▶
              </button>
            </div>
          </div>
        }
      />
    );
  }

  if (currentStep === 'stage1_sorter') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="المرحلة 1 من 4 — لعبة الفرز"
            title={scene3Data.stage1Sorter.title}
            guidelines={scene3Data.stage1Sorter.guidelines}
          />
        }
        leftPanel={
          <IdentifierSorterGame
            config={scene3Data.stage1Sorter}
            onComplete={() => {
              addXp(35);
              setMasteryProgress(25);
              setMentorState('idle');
              resetMistakes();
              setCurrentStep('stage2_ghost');
            }}
          />
        }
      />
    );
  }

  if (currentStep === 'stage2_ghost') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="المرحلة 2 من 4 — كتابة شبحية"
            title={scene3Data.stage2Ghost.title}
            guidelines={scene3Data.stage2Ghost.guidelines}
          />
        }
        leftPanel={
          <JuiceTypingArena
            key="p3_stage2_ghost"
            mode="ghost"
            config={scene3Data.stage2Ghost}
            onComplete={() => {
              addXp(35);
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
            title={scene3Data.stage3BugSmash.title}
            guidelines={scene3Data.stage3BugSmash.guidelines}
          />
        }
        leftPanel={
          <JuiceTypingArena
            key="p3_stage3_bugsmash"
            mode="bugsmash"
            config={scene3Data.stage3BugSmash}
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
            title={scene3Data.stage4Boss.title}
            guidelines={scene3Data.stage4Boss.guidelines}
          />
        }
        leftPanel={
          <CoddyJavaIDE
            key="p3_stage4_boss"
            fileName={scene3Data.stage4Boss.fileName}
            exerciseTitle={scene3Data.stage4Boss.title}
            exerciseGuidelines={scene3Data.stage4Boss.guidelines}
            expectedClassName={scene3Data.stage4Boss.expectedClassName}
            expectedOutput={scene3Data.stage4Boss.expectedOutput}
            requiredDeclarations={scene3Data.stage4Boss.requiredDeclarations}
            hints={scene3Data.stage4Boss.hints}
            successMessage={scene3Data.stage4Boss.successMessage}
            nextButtonLabel={scene3Data.stage4Boss.nextButtonLabel}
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
        dialogues={scene3Data.outroDialogues}
        onOpenCelebration={() => setIsCelebrationOpen(true)}
      />
      <KnowledgeCelebrationModal
        isOpen={showCelebration}
        pageId={3}
        pageTitle="تنظيف عك المبرمج (Identifiers وقواعد التسمية)"
        items={scene3Data.knowledgeChecklist}
        onFinish={() => {
          setIsCelebrationOpen(false);
          setDevForceCelebration(false);
          setViewMode('map');
        }}
      />
    </WorkspaceLayout>
  );
}
