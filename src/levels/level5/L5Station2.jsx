import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import WorkspaceLayout from '../../components/layout/WorkspaceLayout';
import ConceptNotes from '../../components/ui/ConceptNotes';
import AntiqueGradeBreakGame from '../../components/ui/AntiqueGradeBreakGame';
import CoddyJavaIDE from '../../components/ui/CoddyJavaIDE';
import { GuidelinesPanel, OutroDialogue } from '../../components/ui/PageChrome';
import KnowledgeCelebrationModal from '../../components/ui/KnowledgeCelebrationModal';
import CodeAwareText from '../../utils/CodeAwareText';

const L5_S2_NOTES = {
  title: 'تقييم التحف وفخ غياب break (char switch)',
  subtitle:
    'يا بشمهندسة {userName}، الخواجة يريد تقييم كل تحفة بحرف (A, B, C, F) عبر switch (Slides 31–35).',
  referenceFileName: 'LetterGrade.java',
  referenceCode: `import java.util.Scanner;

public class LetterGrade {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        char Grade = input.next().charAt(0);

        switch (Grade) {
            case 'A':
                System.out.println("Excellent");
                break;
            case 'B':
                System.out.println("Very Good");
                break;
            case 'C':
                System.out.println("Good");
                break;
            case 'F':
                System.out.println("Failed");
                break;
            default:
                System.out.println("Wrong Input");
        }
    }
}`,
  cards: [
    {
      id: 'l5_char_switch',
      title: 'قراءة char واستخدامها في switch (Slides 31–33)',
      badge: "case 'A':  |  charAt(0)",
      explanation:
        "نقرأ الحرف عبر input.next().charAt(0)، وداخل switch نكتب الحروف بين علامتي تنصيص مفردتين 'A' وليس \"A\".",
    },
    {
      id: 'l5_without_break',
      title: 'فخ الامتحان: Program without break (Slides 34–35)',
      badge: 'Fall-through Trap',
      explanation:
        'عند نسيان break; تحت case، يستمر البرنامج في تنفيذ الحالات التالية واحدة تلو الأخرى (Fall-through) حتى يصادف أول break; أو نهاية switch!',
    },
  ],
};

const L5_S2_KNOWLEDGE = [
  {
    id: 'l5_k_char_switch',
    title: 'استخدام switch مع الحروف char',
    codeTag: "char Grade = input.next().charAt(0); case 'A':",
    summary: "الحروف داخل case تُكتب بين علامتي تنصيص مفردتين 'A' وتُقرأ بـ next().charAt(0).",
  },
  {
    id: 'l5_k_fallthrough',
    title: 'فخ غياب break; (Fall-through)',
    codeTag: 'Program without break',
    summary: 'غياب break; يجعل الكود يسقط وينفذ الأوامر التالية حتى يوقفه أول break;.',
  },
];

const L5_S2_OUTRO = [
  {
    speaker: 'mohamed',
    name: 'الخواجة',
    text: 'شطارة ما شاء الله يا بشمهندسة {userName}! نظام تقييم التحف شغّال زي الساعة السويسرية ومن غير أي فخ fall-through.',
  },
  {
    speaker: 'judy',
    name: 'بشمهندسة {userName}',
    text: 'والحمد لله تأكدنا من الحالات الأربع A و C و F و M! جاهزين لإضاءة الفاترينة وكاشير المزاد في الجزء القادم.',
  },
];

export default function L5Station2() {
  const userName = useGameStore((state) => state.userName);
  const currentStep = useGameStore((state) => state.currentStep);
  const setCurrentStep = useGameStore((state) => state.setCurrentStep);
  const setWorkspaceMode = useGameStore((state) => state.setWorkspaceMode);
  const setMonitorStatus = useGameStore((state) => state.setMonitorStatus);
  const setViewMode = useGameStore((state) => state.setViewMode);

  const [celebrationOpen, setCelebrationOpen] = useState(false);

  const displayName = userName.trim() || 'دودو';

  useEffect(() => {
    if (currentStep === 'intro') {
      setWorkspaceMode('wide');
    } else if (currentStep === 'grade_game' || currentStep === 'boss_ide') {
      setWorkspaceMode('desk');
      setMonitorStatus('online');
    }
  }, [currentStep, setWorkspaceMode, setMonitorStatus]);

  if (currentStep === 'intro') {
    return (
      <WorkspaceLayout>
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex justify-center px-4">
          <div className="coddy-mirror-panel pointer-events-auto w-full max-w-4xl space-y-3 p-5 border border-amber-400/30 max-h-[82vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#FBBF24]" />
                <span className="text-sm font-extrabold text-[#FFF5FA]">
                  🏺 الخواجة — تقييم التحف وفخ غياب break (Slides 31–35)
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-[#FBBF24]">Level 5 • Station 2</span>
            </div>

            <p className="text-xs leading-relaxed text-[#FFF5FA] sm:text-sm">
              كل تحفة في الورشة يا بشمهندسة {displayName} ليها حرف تقييم (<code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-[#FBBF24]">Grade</code>): <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-emerald-300">'A'</code> ممتاز، <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-sky-300">'B'</code> جيد جداً، <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-amber-300">'C'</code> جيد، <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-rose-300">'F'</code> تالفة، وأي حرف آخر <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">"Wrong Input"</code>.
            </p>

            {/* Clear Note on char & next().charAt(0) */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="coddy-glass-card p-3 border border-amber-400/25">
                <div className="text-[11px] font-bold text-[#FBBF24]">
                  1. قاعدة الحروف مع switch
                </div>
                <p className="mt-1 text-[11px] text-[#DFCFE8] leading-relaxed">
                  <CodeAwareText text={'الحروف داخل case تُكتب بين علامتي تنصيص مفردتين \'A\' وليس "A"، وتُقرأ من Scanner عبر:'} />
                </p>
                <code
                  dir="ltr"
                  style={{ unicodeBidi: 'isolate' }}
                  className="mt-1.5 block rounded-lg bg-[#120B1C] px-2.5 py-1.5 font-mono text-[11px] text-emerald-300"
                >
                  char Grade = input.next().charAt(0);
                </code>
              </div>

              <div className="coddy-glass-card p-3 border border-rose-400/30">
                <div className="text-[11px] font-bold text-[#FB7185]">
                  2. فخ الامتحان: Program without break
                </div>
                <p className="mt-1 text-[11px] text-[#DFCFE8] leading-relaxed">
                  <CodeAwareText text="إذا حُذفت break; من تحت case 'A' و case 'B'، يستمر البرنامج في السقوط (Fall-through) ويطبع النتائج المتتالية حتى يوقفه أول break;!" />
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setCurrentStep('grade_game')}
                className="coddy-btn-success cursor-pointer px-5 py-2 text-xs sm:text-sm"
              >
                ابدئي معمل تقييم التحف →
              </button>
            </div>
          </div>
        </div>
      </WorkspaceLayout>
    );
  }

  if (currentStep === 'grade_game') {
    return (
      <WorkspaceLayout
        rightPanel={
          <ConceptNotes
            notesData={L5_S2_NOTES}
            onComplete={() => setCurrentStep('boss_ide')}
          />
        }
        leftPanel={
          <AntiqueGradeBreakGame onComplete={() => setCurrentStep('boss_ide')} />
        }
      />
    );
  }

  if (currentStep === 'boss_ide') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="Boss Challenge • char switch"
            title="تقييم التحف السليم (LetterGrade.java)"
            guidelines={[
              'اكتبي import java.util.Scanner; وأنشئي Scanner input = new Scanner(System.in);',
              'اقرئي الحرف: char Grade = input.next().charAt(0);',
              "استخدمي switch (Grade) مع break; سليمة في كل حالة (ممنوع if/else):",
              "'A' ➔ \"Excellent\" | 'B' ➔ \"Very Good\" | 'C' ➔ \"Good\" | 'F' ➔ \"Failed\"",
              'default ➔ "Wrong Input"',
            ]}
          />
        }
        leftPanel={
          <CoddyJavaIDE
            fileName="LetterGrade.java"
            initialCode={`// 1. اكتبي import java.util.Scanner; هنا

public class LetterGrade {
    public static void main(String[] args) {
        // 2. أنشئي Scanner واقرئي char Grade ثم اكتبي switch (Grade)
        
    }
}`}
            expectedClassName="LetterGrade"
            expectedOutput="Excellent"
            mockInputs={['A']}
            requireSwitch
            testCases={[
              { mockInputs: ['A'], expectedOutput: 'Excellent' },
              { mockInputs: ['C'], expectedOutput: 'Good' },
              { mockInputs: ['F'], expectedOutput: 'Failed' },
              { mockInputs: ['M'], expectedOutput: 'Wrong Input' },
            ]}
            hints={[
              'اقرئي الحرف هكذا: char Grade = input.next().charAt(0);',
              "اكتبي switch (Grade) { case 'A': System.out.println(\"Excellent\"); break; case 'B': ... case 'C': ... case 'F': ... default: System.out.println(\"Wrong Input\"); }",
            ]}
            successMessage="برافو يا بشمهندسة {userName}! نجح نظام تقييم التحف مع الحروف 'A' و 'C' و 'F' و 'M'!"
            nextButtonLabel="إنهاء المحطة 2"
            onComplete={() => setCurrentStep('outro')}
          />
        }
      />
    );
  }

  return (
    <>
      <OutroDialogue
        dialogues={L5_S2_OUTRO}
        onOpenCelebration={() => setCelebrationOpen(true)}
      />
      <KnowledgeCelebrationModal
        isOpen={celebrationOpen}
        pageId={502}
        pageTitle="المحطة 2: تقييم التحف وفخ غياب break"
        items={L5_S2_KNOWLEDGE}
        onFinish={() => {
          setCelebrationOpen(false);
          setViewMode('map');
        }}
      />
    </>
  );
}
