import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import WorkspaceLayout from '../../components/layout/WorkspaceLayout';
import ConceptNotes from '../../components/ui/ConceptNotes';
import ZainBeyArrestGame from '../../components/ui/ZainBeyArrestGame';
import CoddyJavaIDE from '../../components/ui/CoddyJavaIDE';
import { GuidelinesPanel, OutroDialogue } from '../../components/ui/PageChrome';
import KnowledgeCelebrationModal from '../../components/ui/KnowledgeCelebrationModal';
import CodeAwareText from '../../utils/CodeAwareText';

const L4_S4_NOTES = {
  title: 'لحظة الحقيقة: Nested if وأمر القبض العادل',
  subtitle:
    'يا بشمهندسة {userName}، نطبق مثال Nested if (Slides 20–21) لإصدار أمر القبض العادل دون وسايط.',
  referenceFileName: 'JusticeCheck.java',
  referenceCode: `import java.util.Scanner;

public class JusticeCheck {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int number = input.nextInt();

        if (number > 0) {
            System.out.println("The number is positive");
            if (number % 2 == 0) {
                System.out.println("The number is Even");
            } else {
                System.out.println("The number is odd");
            }
        } else {
            System.out.println("The number is negative");
        }
    }
}`,
  cards: [
    {
      id: 'l4_nested_if',
      title: 'الشروط المتداخلة (Nested if — Slides 20–21)',
      badge: 'if inside if',
      explanation:
        'في Nested if، الشرط الداخلي (number % 2 == 0) لا يتم اختباره أصلاً إلا إذا تحقق الشرط الخارجي (number > 0) أولاً.',
    },
    {
      id: 'l4_outer_else',
      title: 'ارتباط else بالشرط الخارجي',
      badge: 'Outer else -> negative',
      explanation:
        'إذا فشل الشرط الخارجي (مثل -24)، يتخطى البرنامج بلوك if الأول بالكامل بما فيه الـ if الداخلية، وينفذ else الخارجي مباشرة.',
    },
  ],
};

const L4_S4_KNOWLEDGE = [
  {
    id: 'l4_k_nested_if',
    title: 'الشروط المتداخلة (Nested if inside if)',
    codeTag: 'if (number > 0) { if (number % 2 == 0) ... }',
    summary: 'الشرط الداخلي لا يُختبر إلا إذا كان الشرط الخارجي true؛ وإلا ينتقل للـ else الخارجي.',
  },
];

const L4_S4_OUTRO = [
  {
    speaker: 'mohamed',
    name: 'المحقق زين بيه',
    text: 'القانون طبّق العدل يا بشمهندسة {userName}! حتى أخي لم يُستثنَ من الكود... تم إغلاق القضية بنزاهة كاملة.',
  },
  {
    speaker: 'judy',
    name: 'بشمهندسة {userName}',
    text: 'محرك العدالة عمل بدقة 100% على 24 و 25 و -24، وشرفني العمل معك يا سيادة المحقق!',
  },
];

export default function L4Station4() {
  const userName = useGameStore((state) => state.userName);
  const currentStep = useGameStore((state) => state.currentStep);
  const setCurrentStep = useGameStore((state) => state.setCurrentStep);
  const setWorkspaceMode = useGameStore((state) => state.setWorkspaceMode);
  const setMonitorStatus = useGameStore((state) => state.setMonitorStatus);
  const openLevel4Finale = useGameStore((state) => state.openLevel4Finale);

  const [celebrationOpen, setCelebrationOpen] = useState(false);

  const displayName = userName.trim() || 'دودو';

  useEffect(() => {
    if (currentStep === 'intro') {
      setWorkspaceMode('wide');
    } else if (currentStep === 'arrest_game' || currentStep === 'boss_ide') {
      setWorkspaceMode('desk');
      setMonitorStatus('online');
    }
  }, [currentStep, setWorkspaceMode, setMonitorStatus]);

  if (currentStep === 'intro') {
    return (
      <WorkspaceLayout>
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex justify-center px-4">
          <div className="coddy-mirror-panel pointer-events-auto w-full max-w-4xl space-y-3 p-5 border border-rose-400/35 max-h-[82vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#FB7185]" />
                <span className="text-sm font-extrabold text-[#FFF5FA]">
                  ⚖️ المحقق زين بيه — لحظة الحقيقة: Nested if (Slides 20–21)
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-[#FB7185]">Level 4 • Station 4</span>
            </div>

            <p className="text-xs leading-relaxed text-[#FFF5FA] sm:text-sm">
              وصل كود الهوية المشفّر للسارق يا بشمهندسة {displayName}! سنطبق قاعدة الفحص المزدوجة (<code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-[#FBBF24]">if داخل if</code>):
            </p>

            {/* Flowchart + Explanation */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="coddy-glass-card p-3 border border-amber-400/25">
                <div className="text-[11px] font-bold text-[#FBBF24]">
                  1. الشرط الخارجي والداخلي
                </div>
                <ul className="mt-1 space-y-1 text-[11px] text-[#DFCFE8]">
                  <li>• أولاً: نفحص <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-emerald-300">number &gt; 0</code> (موجب = من داخل القصر والعائلة).</li>
                  <li>• ثانياً (داخل بلوك <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-sky-300">if</code> الأول فقط): نفحص <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-rose-300">number % 2 == 0</code> (زوجي = جناح أخو زين بيه!).</li>
                </ul>
              </div>

              <div className="coddy-glass-card p-3 border border-rose-400/30">
                <div className="text-[11px] font-bold text-[#FB7185]">
                  2. قاعدة الـ Flowchart
                </div>
                <p className="mt-1 text-[11px] text-[#DFCFE8] leading-relaxed">
                  <CodeAwareText text="الـ if الداخلية لا يتم اختبارها أصلاً إذا كان الشرط الخارجي (number > 0) خطأ؛ بل ينتقل فوراً إلى else الخارجي." />
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setCurrentStep('arrest_game')}
                className="coddy-btn-success cursor-pointer px-5 py-2 text-xs sm:text-sm"
              >
                ابدئي فحص بطاقات الهوية →
              </button>
            </div>
          </div>
        </div>
      </WorkspaceLayout>
    );
  }

  if (currentStep === 'arrest_game') {
    return (
      <WorkspaceLayout
        rightPanel={
          <ConceptNotes
            notesData={L4_S4_NOTES}
            onComplete={() => setCurrentStep('boss_ide')}
          />
        }
        leftPanel={
          <ZainBeyArrestGame onComplete={() => setCurrentStep('boss_ide')} />
        }
      />
    );
  }

  if (currentStep === 'boss_ide') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="Final Boss • Nested if"
            title="أمر القبض العادل (JusticeCheck.java)"
            guidelines={[
              'اكتبي import java.util.Scanner; وأنشئي Scanner input = new Scanner(System.in);',
              'اقرئي int number = input.nextInt();',
              'إذا كان (number > 0): اطبعي "The number is positive".',
              'وبداخل نفس البلوك: إذا كان (number % 2 == 0) اطبعي "The number is Even" وإلا اطبعي "The number is odd".',
              'وإلا (else للشرط الخارجي): اطبعي "The number is negative".',
            ]}
          />
        }
        leftPanel={
          <CoddyJavaIDE
            fileName="JusticeCheck.java"
            initialCode={`// 1. اكتبي import java.util.Scanner; هنا

public class JusticeCheck {
    public static void main(String[] args) {
        // 2. أنشئي Scanner واقرئي number ثم اكتبي Nested if
        
    }
}`}
            expectedClassName="JusticeCheck"
            expectedOutput={`The number is positive\nThe number is Even`}
            mockInputs={['24']}
            testCases={[
              { mockInputs: ['24'], expectedOutput: 'The number is positive\nThe number is Even' },
              { mockInputs: ['25'], expectedOutput: 'The number is positive\nThe number is odd' },
              { mockInputs: ['-24'], expectedOutput: 'The number is negative' },
            ]}
            hints={[
              'اكتبي if (number > 0) { System.out.println("The number is positive"); if (number % 2 == 0) { System.out.println("The number is Even"); } else { System.out.println("The number is odd"); } }',
              'وبعد قوس الإغلاق اكتبي else { System.out.println("The number is negative"); }',
            ]}
            successMessage="تم إصدار أمر القبض العادل يا بشمهندسة {userName}! نجح الكود على 24 و 25 و -24!"
            nextButtonLabel="إغلاق القضية والاحتفال ⚖️"
            onComplete={() => setCurrentStep('outro')}
          />
        }
      />
    );
  }

  return (
    <>
      <OutroDialogue
        dialogues={L4_S4_OUTRO}
        onOpenCelebration={() => setCelebrationOpen(true)}
      />
      <KnowledgeCelebrationModal
        isOpen={celebrationOpen}
        pageId={404}
        pageTitle="المحطة 4: لحظة الحقيقة والقبض على أخو زين بيه (Nested if)"
        items={L4_S4_KNOWLEDGE}
        onFinish={() => {
          setCelebrationOpen(false);
          openLevel4Finale();
        }}
      />
    </>
  );
}
