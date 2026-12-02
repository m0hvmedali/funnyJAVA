import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import WorkspaceLayout from '../../components/layout/WorkspaceLayout';
import ConceptNotes from '../../components/ui/ConceptNotes';
import KhawagaMenuCalcGame from '../../components/ui/KhawagaMenuCalcGame';
import CoddyJavaIDE from '../../components/ui/CoddyJavaIDE';
import { GuidelinesPanel, OutroDialogue } from '../../components/ui/PageChrome';
import KnowledgeCelebrationModal from '../../components/ui/KnowledgeCelebrationModal';
import CodeAwareText from '../../utils/CodeAwareText';

const L5_S4_NOTES = {
  title: 'كاشير المزاد: بناء قائمة اختيارات حسابية (Menu Calculator)',
  subtitle:
    'يا بشمهندسة {userName}، نختتم الورشة ببناء ماكينة الكاشير القائمة على switch (Slides 39–41).',
  referenceFileName: 'MenuCalculator.java',
  referenceCode: `import java.util.Scanner;

public class MenuCalculator {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int choice = input.nextInt();
        int number1 = input.nextInt();
        int number2 = input.nextInt();

        switch (choice) {
            case 1:
                System.out.println("The addition of the two numbers is " + (number1 + number2));
                break;
            case 2:
                System.out.println("The subtraction of the two numbers is " + (number1 - number2));
                break;
            case 3:
                System.out.println("The Multiplication of the two numbers is " + (number1 * number2));
                break;
            default:
                System.out.println("Wrong choice");
        }
    }
}`,
  cards: [
    {
      id: 'l5_menu_pattern',
      title: 'نمط القوائم الحسابية (Menu-driven Program)',
      badge: 'choice -> number1, number2',
      explanation:
        'نقرأ رقم الاختيار (choice) ثم الرقمين (number1 و number2)، ثم نوجه التنفيذ عبر switch (choice) إلى العملية المطلوبة مع default لـ "Wrong choice".',
    },
    {
      id: 'l5_parens_concat',
      title: 'أقواس الجمع مع الطباعة (number1 + number2)',
      badge: '(number1 + number2)',
      explanation:
        'لازم نضع (number1 + number2) داخل قوسين عند دمجها مع النص بـ + حتى يتم الجمع الحسابي أولاً ولا تُلصق الأرقام كنص!',
    },
  ],
};

const L5_S4_KNOWLEDGE = [
  {
    id: 'l5_k_menu_calc',
    title: 'بناء القوائم التفاعلية بـ switch (Menu Pattern)',
    codeTag: 'switch (choice) { case 1: ... case 2: ... case 3: ... default: ... }',
    summary: 'استخدام switch لتوجيه اختيارات المستخدم الحسابية بوضوح وتنظيم.',
  },
  {
    id: 'l5_k_parens_print',
    title: 'أقواس العمليات الحسابية داخل الطباعة',
    codeTag: '"... is " + (number1 + number2)',
    summary: 'وضع العملية الحسابية بين قوسين يضمن حسابها أولاً قبل دمجها مع النص.',
  },
];

const L5_S4_OUTRO = [
  {
    speaker: 'mohamed',
    name: 'الخواجة',
    text: 'ألف مبروك يا بشمهندسة {userName}! ورشة الأنتيكات كلها بقت شغالة بنظام Java شيك ومنظم من أول الميداليات لحد كاشير المزاد!',
  },
  {
    speaker: 'judy',
    name: 'بشمهندسة {userName}',
    text: 'شكراً يا خواجة! وبكده نكون خلّصنا كل الجزر الخمس بنجاح!',
  },
];

export default function L5Station4() {
  const userName = useGameStore((state) => state.userName);
  const currentStep = useGameStore((state) => state.currentStep);
  const setCurrentStep = useGameStore((state) => state.setCurrentStep);
  const setWorkspaceMode = useGameStore((state) => state.setWorkspaceMode);
  const setMonitorStatus = useGameStore((state) => state.setMonitorStatus);
  const openLevel5Finale = useGameStore((state) => state.openLevel5Finale);

  const [celebrationOpen, setCelebrationOpen] = useState(false);

  const displayName = userName.trim() || 'دودو';

  useEffect(() => {
    if (currentStep === 'intro') {
      setWorkspaceMode('wide');
    } else if (currentStep === 'menu_game' || currentStep === 'boss_ide') {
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
                  🧮 الخواجة — كاشير المزاد النهائي (Slides 39–41)
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-[#FBBF24]">Level 5 • Station 4</span>
            </div>

            <p className="text-xs leading-relaxed text-[#FFF5FA] sm:text-sm">
              وصلنا للمحطة الأخيرة يا بشمهندسة {displayName}! عايزين نبني ماكينة الكاشير النهائية للمزاد: تقرأ <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-[#FBBF24]">choice</code> ثم <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-[#FBBF24]">number1</code> و <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-[#FBBF24]">number2</code> وتنفذ العملية عبر <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-[#FBBF24]">switch</code>.
            </p>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="coddy-glass-card p-3 border border-amber-400/25">
                <div className="text-[11px] font-bold text-[#FBBF24]">
                  1. اختيارات القائمة (Menu Pattern)
                </div>
                <ul dir="ltr" style={{ unicodeBidi: 'isolate' }} className="mt-1 space-y-0.5 font-mono text-[11px] text-[#DFCFE8]">
                  <li>1. Add the two numbers</li>
                  <li>2. Subtract the two numbers</li>
                  <li>3. Multiply the two numbers</li>
                  <li>else ➔ "Wrong choice"</li>
                </ul>
              </div>

              <div className="coddy-glass-card p-3 border border-rose-400/30">
                <div className="text-[11px] font-bold text-[#FB7185]">
                  2. تنبيه الأقواس في الطباعة
                </div>
                <p className="mt-1 text-[11px] text-[#DFCFE8] leading-relaxed">
                  <CodeAwareText text={'يجب كتابة (number1 + number2) بين قوسين مع النص: "The addition of the two numbers is " + (number1 + number2) حتى تُجمع حسابياً ولا تُلصق كنص!'} />
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setCurrentStep('menu_game')}
                className="coddy-btn-success cursor-pointer px-5 py-2 text-xs sm:text-sm"
              >
                ابدئي تجربة كاشير المزاد →
              </button>
            </div>
          </div>
        </div>
      </WorkspaceLayout>
    );
  }

  if (currentStep === 'menu_game') {
    return (
      <WorkspaceLayout
        rightPanel={
          <ConceptNotes
            notesData={L5_S4_NOTES}
            onComplete={() => setCurrentStep('boss_ide')}
          />
        }
        leftPanel={
          <KhawagaMenuCalcGame onComplete={() => setCurrentStep('boss_ide')} />
        }
      />
    );
  }

  if (currentStep === 'boss_ide') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="Final Boss • Menu Calculator"
            title="كاشير ورشة الخواجة (MenuCalculator.java)"
            guidelines={[
              'اكتبي import java.util.Scanner; وأنشئي Scanner input = new Scanner(System.in);',
              'اقرئي بالترتيب: int choice = input.nextInt(); ثم int number1 = input.nextInt(); ثم int number2 = input.nextInt();',
              'استخدمي switch (choice):',
              'case 1 ➔ "The addition of the two numbers is " + (number1 + number2)',
              'case 2 ➔ "The subtraction of the two numbers is " + (number1 - number2)',
              'case 3 ➔ "The Multiplication of the two numbers is " + (number1 * number2) | default ➔ "Wrong choice"',
            ]}
          />
        }
        leftPanel={
          <CoddyJavaIDE
            fileName="MenuCalculator.java"
            initialCode={`// 1. اكتبي import java.util.Scanner; هنا

public class MenuCalculator {
    public static void main(String[] args) {
        // 2. أنشئي Scanner واقرئي choice و number1 و number2 ثم اكتبي switch (choice)
        
    }
}`}
            expectedClassName="MenuCalculator"
            expectedOutput="The addition of the two numbers is 50"
            mockInputs={['1', '30', '20']}
            requireSwitch
            testCases={[
              { mockInputs: ['1', '30', '20'], expectedOutput: 'The addition of the two numbers is 50' },
              { mockInputs: ['2', '30', '20'], expectedOutput: 'The subtraction of the two numbers is 10' },
              { mockInputs: ['3', '30', '20'], expectedOutput: 'The Multiplication of the two numbers is 600' },
              { mockInputs: ['5', '30', '20'], expectedOutput: 'Wrong choice' },
            ]}
            hints={[
              'اقرئي الثلاث قيم بالترتيب: choice ثم number1 ثم number2 عبر input.nextInt().',
              'تأكدي من وضع (number1 + number2) و (number1 - number2) و (number1 * number2) بين قوسين مع الانتباه لحرف M الكبير في Multiplication.',
            ]}
            successMessage="مبروك التخرج يا بشمهندسة {userName}! كاشير ورشة الخواجة نجح في العمليات الأربع بدقة!"
            nextButtonLabel="إغلاق الورشة والتخرج النهائي 🎓"
            onComplete={() => setCurrentStep('outro')}
          />
        }
      />
    );
  }

  return (
    <>
      <OutroDialogue
        dialogues={L5_S4_OUTRO}
        onOpenCelebration={() => setCelebrationOpen(true)}
      />
      <KnowledgeCelebrationModal
        isOpen={celebrationOpen}
        pageId={504}
        pageTitle="المحطة 4: كاشير المزاد (Menu Calculator & Final Graduation)"
        items={L5_S4_KNOWLEDGE}
        onFinish={() => {
          setCelebrationOpen(false);
          openLevel5Finale();
        }}
      />
    </>
  );
}
