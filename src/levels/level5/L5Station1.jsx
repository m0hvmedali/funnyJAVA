import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import WorkspaceLayout from '../../components/layout/WorkspaceLayout';
import ConceptNotes from '../../components/ui/ConceptNotes';
import KhawagaMedalsGame from '../../components/ui/KhawagaMedalsGame';
import CoddyJavaIDE from '../../components/ui/CoddyJavaIDE';
import { GuidelinesPanel, OutroDialogue } from '../../components/ui/PageChrome';
import KnowledgeCelebrationModal from '../../components/ui/KnowledgeCelebrationModal';
import CodeAwareText from '../../utils/CodeAwareText';

const L5_S1_NOTES = {
  title: 'ركن الميداليات التاريخية: تركيب switch',
  subtitle:
    'يا بشمهندسة {userName}، الخواجة يريد تنظيم ميداليات السباق التاريخية بشياكة جملة switch (Slides 29–30).',
  referenceFileName: 'RaceMedals.java',
  referenceCode: `import java.util.Scanner;

public class RaceMedals {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int place = input.nextInt();

        switch (place) {
            case 1:
                System.out.println("You won the gold medal!!!");
                break;
            case 2:
                System.out.println("You earned a silver medal!");
                break;
            case 3:
                System.out.println("You got a bronze medal.");
                break;
            default:
                System.out.println("You did not win a medal. Sorry.");
        }
    }
}`,
  cards: [
    {
      id: 'l5_switch_syntax',
      title: 'تركيب جملة switch (Slides 29–30)',
      badge: 'switch (int / char)',
      explanation:
        'جملة switch بديل أنيق لـ if/else عند الاختيارات المتعددة، وتعمل في منهجنا مع القيم الصحيحة (integral types مثل int و char).',
    },
    {
      id: 'l5_break_default',
      title: 'دور break و default',
      badge: 'break;  |  default:',
      explanation:
        'كلمة break; تخرج فوراً من جملة switch وتكمل باقي البرنامج، أما default: فتُنفذ إذا لم تطابق القيمة أي case من الأعلى.',
    },
  ],
};

const L5_S1_KNOWLEDGE = [
  {
    id: 'l5_k_switch_syntax',
    title: 'بنية switch مع القيم الصحيحة',
    codeTag: 'switch (expr) { case 1: ... break; default: ... }',
    summary: 'بديل منظم لـ if/else للاختيارات المتعددة ويعمل مع القيم الصحيحة (int و char).',
  },
  {
    id: 'l5_k_break_default',
    title: 'دور break; و default:',
    codeTag: 'break; | default:',
    summary: 'break; تخرج من جملة switch فوراً، و default: تُنفذ عند عدم تطابق أي case.',
  },
];

const L5_S1_OUTRO = [
  {
    speaker: 'mohamed',
    name: 'الخواجة',
    text: 'تسلم إيدك يا بشمهندسة {userName}! نظام الميداليات بقى منظّم وبيلمع زي الذهب الأصلي في الورشة.',
  },
  {
    speaker: 'judy',
    name: 'بشمهندسة {userName}',
    text: 'وجرّبنا المراكز 1 و 2 و 3 و 4 بشياكة switch من غير زحمة if/else!',
  },
];

export default function L5Station1() {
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
    } else if (currentStep === 'medals_game' || currentStep === 'boss_ide') {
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
                  🏺 الخواجة — ورشة الأنتيكات والتحف النادرة (Slides 29–30)
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-[#FBBF24]">Level 5 • Station 1</span>
            </div>

            <p className="text-xs leading-relaxed text-[#FFF5FA] sm:text-sm">
              أهلاً وسهلاً يا بشمهندسة {displayName} في ورشة الخواجة! عندنا مجموعة ميداليات تاريخية (ذهب، فضة، برونز) وعايزين نظام يطبع رسالة الميدالية حسب المركز <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-[#FBBF24]">place</code> باستخدام{' '}
              <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-[#FBBF24]">switch</code>.
            </p>

            {/* Colored Visual Anatomy of switch */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="coddy-glass-card p-3 border border-amber-400/25">
                <div className="text-[11px] font-bold text-[#FBBF24]">
                  تشريح جملة switch (Slides 29–30)
                </div>
                <pre
                  dir="ltr"
                  style={{ unicodeBidi: 'isolate' }}
                  className="mt-1.5 font-mono text-[11px] leading-relaxed text-[#DFCFE8]"
                >{`switch (integer expression) {
  case value:
    // statements
    break;
  default:
    // fallback statements
}`}</pre>
              </div>

              <div className="coddy-glass-card p-3 border border-pink-400/25 space-y-1.5 text-[11px] text-[#DFCFE8]">
                <div className="font-bold text-[#F472B6]">قواعد المنهج الأساسية:</div>
                <div>• <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-amber-300">switch (expr)</code> تعمل مع القيم الصحيحة (<code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">int</code> و <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">char</code>).</div>
                <div>• <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-emerald-300">case value:</code> تطابق القيمة وتنفذ الأوامر.</div>
                <div>• <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-sky-300">break;</code> تخرج فوراً من <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">switch</code> وتكمل البرنامج.</div>
                <div>• <CodeAwareText text="default: تتنفذ إذا لم تطابق القيمة أي case." /></div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setCurrentStep('medals_game')}
                className="coddy-btn-success cursor-pointer px-5 py-2 text-xs sm:text-sm"
              >
                ابدئي فحص ميداليات المزاد →
              </button>
            </div>
          </div>
        </div>
      </WorkspaceLayout>
    );
  }

  if (currentStep === 'medals_game') {
    return (
      <WorkspaceLayout
        rightPanel={
          <ConceptNotes
            notesData={L5_S1_NOTES}
            onComplete={() => setCurrentStep('boss_ide')}
          />
        }
        leftPanel={
          <KhawagaMedalsGame onComplete={() => setCurrentStep('boss_ide')} />
        }
      />
    );
  }

  if (currentStep === 'boss_ide') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="Boss Challenge • Switch (int)"
            title="نظام الميداليات (RaceMedals.java)"
            guidelines={[
              'اكتبي import java.util.Scanner; وأنشئي Scanner input = new Scanner(System.in);',
              'اقرئي int place = input.nextInt();',
              'استخدمي switch (place) — ممنوع استخدام if/else هنا!',
              'case 1: "You won the gold medal!!!" | case 2: "You earned a silver medal!" | case 3: "You got a bronze medal."',
              'default: "You did not win a medal. Sorry." ولا تنسي break; في الحالات.',
            ]}
          />
        }
        leftPanel={
          <CoddyJavaIDE
            fileName="RaceMedals.java"
            initialCode={`// 1. اكتبي import java.util.Scanner; هنا

public class RaceMedals {
    public static void main(String[] args) {
        // 2. أنشئي Scanner واقرئي int place ثم اكتبي switch (place)
        
    }
}`}
            expectedClassName="RaceMedals"
            expectedOutput="You won the gold medal!!!"
            mockInputs={['1']}
            requireSwitch
            testCases={[
              { mockInputs: ['1'], expectedOutput: 'You won the gold medal!!!' },
              { mockInputs: ['2'], expectedOutput: 'You earned a silver medal!' },
              { mockInputs: ['3'], expectedOutput: 'You got a bronze medal.' },
              { mockInputs: ['4'], expectedOutput: 'You did not win a medal. Sorry.' },
            ]}
            hints={[
              'تأكدي من كتابة import java.util.Scanner; ثم Scanner input = new Scanner(System.in); و int place = input.nextInt();',
              'اكتبي switch (place) { case 1: System.out.println("You won the gold medal!!!"); break; ... default: System.out.println("You did not win a medal. Sorry."); }',
            ]}
            successMessage="عظمة يا بشمهندسة {userName}! الخواجة سعيد جداً بنظام الميداليات ونجاح الحالات الأربع!"
            nextButtonLabel="إنهاء المحطة 1"
            onComplete={() => setCurrentStep('outro')}
          />
        }
      />
    );
  }

  return (
    <>
      <OutroDialogue
        dialogues={L5_S1_OUTRO}
        onOpenCelebration={() => setCelebrationOpen(true)}
      />
      <KnowledgeCelebrationModal
        isOpen={celebrationOpen}
        pageId={501}
        pageTitle="المحطة 1: ركن الميداليات التاريخية (switch Syntax)"
        items={L5_S1_KNOWLEDGE}
        onFinish={() => {
          setCelebrationOpen(false);
          setViewMode('map');
        }}
      />
    </>
  );
}
