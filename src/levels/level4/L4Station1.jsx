import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import WorkspaceLayout from '../../components/layout/WorkspaceLayout';
import ConceptNotes from '../../components/ui/ConceptNotes';
import CrimeSceneOperatorsGame from '../../components/ui/CrimeSceneOperatorsGame';
import CoddyJavaIDE from '../../components/ui/CoddyJavaIDE';
import { GuidelinesPanel, OutroDialogue } from '../../components/ui/PageChrome';
import KnowledgeCelebrationModal from '../../components/ui/KnowledgeCelebrationModal';
import CodeAwareText from '../../utils/CodeAwareText';

const L4_S1_NOTES = {
  title: 'بوابة الأدلة: معاملات المقارنة و if / if-else',
  subtitle:
    'يا بشمهندسة {userName}، المحقق زين بيه يريد فحص أرقام غرف المشتبهين (زوجي أم فردي) بدقة المنهج.',
  referenceFileName: 'EvenOddGate.java',
  referenceCode: `import java.util.Scanner;

public class EvenOddGate {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int number = input.nextInt();

        if (number % 2 == 0) {
            System.out.println("The number is Even");
        } else {
            System.out.println("The number is odd");
        }
    }
}`,
  cards: [
    {
      id: 'l4_control_flow',
      title: 'خريطة جمل التحكم (Control Statements)',
      badge: 'Decision vs Loop',
      explanation:
        'جمل التحكم في تدفق البرنامج تنقسم إلى نوعين: Decision (if, if-else, switch) و Loop (for, while, do...while).',
    },
    {
      id: 'l4_rel_ops',
      title: 'معاملات المقارنة الستة والفرق بين = و ==',
      badge: '==  !=  <  <=  >  >=',
      explanation:
        'أمثلة السلايد: 2==2 (true) و 2==3 (false) و 3!=2 (true) و 2<2 (false) و 2<=2 (true) و 13>2 (true) و 2>=3 (false). وتذكري: a = b تضع قيمة b داخل a، أما للمقارنة فنستخدم ==.',
    },
    {
      id: 'l4_single_stmt_braces',
      title: 'ملاحظة الأقواس {} للسطر الواحد',
      badge: 'Single Statement Rule',
      explanation:
        'في جملة if أو else: إذا كان عدد الأوامر داخل البلوك أمراً واحداً فقط، يمكن حذف الأقواس المعقوفة {}، أما مع أكثر من أمر فالأقواس إلزامية.',
    },
  ],
};

const L4_S1_KNOWLEDGE = [
  {
    id: 'l4_k_control_map',
    title: 'جمل التحكم: القرار والتكرار',
    codeTag: 'Decision (if, if-else, switch) | Loop (for, while, do...while)',
    summary: 'التحكم في مسار تنفيذ البرنامج يتم عبر جمل القرار وجمل التكرار.',
  },
  {
    id: 'l4_k_relational',
    title: 'معاملات المقارنة الستة و == مقابل =',
    codeTag: '==, !=, <, <=, >, >=',
    summary: 'كل مقارنة تُرجع true أو false؛ علامة = للتعيين بينما == للمقارنة.',
  },
  {
    id: 'l4_k_evenodd',
    title: 'جملة if و if-else ومسألة Even/Odd',
    codeTag: 'if (number % 2 == 0) ... else ...',
    summary: 'باقي القسمة على 2 يحدد الزوجي من الفردي؛ ويمكن حذف {} عند وجود أمر واحد فقط.',
  },
];

const L4_S1_OUTRO = [
  {
    speaker: 'mohamed',
    name: 'المحقق زين بيه',
    text: 'ممتاز يا بشمهندسة {userName}! بوابة الأدلة الآن تميز أرقام الغرف الزوجية والفردية بلا أي خطأ.',
  },
  {
    speaker: 'judy',
    name: 'بشمهندسة {userName}',
    text: 'تم اختبار الحالتين 4 و 9 بنجاح، والآن نحن جاهزون لفرز ملفات المشتبهين في المحطة الثانية!',
  },
];

export default function L4Station1() {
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
    } else if (currentStep === 'gate_game' || currentStep === 'boss_ide') {
      setWorkspaceMode('desk');
      setMonitorStatus('online');
    }
  }, [currentStep, setWorkspaceMode, setMonitorStatus]);

  if (currentStep === 'intro') {
    return (
      <WorkspaceLayout>
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex justify-center px-4">
          <div className="coddy-mirror-panel pointer-events-auto w-full max-w-4xl space-y-3 p-5 border border-amber-400/25 max-h-[82vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#FBBF24]" />
                <span className="text-sm font-extrabold text-[#FFF5FA]">
                  ⚖️ المحقق زين بيه — قضية سرقة ماسة القصر الملكي (Slides 1–14)
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-[#FBBF24]">Level 4 • Station 1</span>
            </div>

            <p className="text-xs leading-relaxed text-[#FFF5FA] sm:text-sm">
              أهلاً يا بشمهندسة {displayName}. أنا المحقق زين بيه ولا أعترف بالوسايط. نريد بناء «محرك العدالة المحايد» في جافا بناءً على قواعد التحكم في مسار البرنامج (Controlling Program Flow).
            </p>

            {/* Slide Cards Grid */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              {/* Card 1: Control Statements Map */}
              <div className="coddy-glass-card p-3 border border-pink-400/25">
                <div className="text-[11px] font-bold text-[#F472B6]">
                  1. خريطة جمل التحكم (Control Statements)
                </div>
                <div className="mt-1.5 space-y-1 text-[11px] text-[#DFCFE8]">
                  <div>
                    <span className="text-amber-300 font-bold">Decision:</span>{' '}
                    <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-emerald-300">
                      if, if-else, switch
                    </code>
                  </div>
                  <div>
                    <span className="text-sky-300 font-bold">Loop:</span>{' '}
                    <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-sky-300">
                      for, while, do...while
                    </code>
                  </div>
                </div>
              </div>

              {/* Card 2: Relational Operators Table + = vs == */}
              <div className="coddy-glass-card p-3 border border-amber-400/25">
                <div className="text-[11px] font-bold text-[#FBBF24]">
                  2. معاملات المقارنة الستة (Relational Operators)
                </div>
                <div
                  dir="ltr"
                  style={{ unicodeBidi: 'isolate' }}
                  className="mt-1 grid grid-cols-2 gap-x-2 gap-y-0.5 font-mono text-[10px] text-[#DFCFE8]"
                >
                  <span>2 == 2 ➔ true | 2 == 3 ➔ false</span>
                  <span>3 != 2 ➔ true | 2 != 2 ➔ false</span>
                  <span>2 &lt; 13 ➔ true | 2 &lt; 2 ➔ false</span>
                  <span>2 &lt;= 2 ➔ true | 3 &lt;= 2 ➔ false</span>
                  <span>13 &gt; 2 ➔ true</span>
                  <span>2 &gt;= 3 ➔ false</span>
                </div>
                <p className="mt-1 text-[10px] text-rose-300">
                  <CodeAwareText text="تنبيه: a = b تضع قيمة b داخل a، أما للمقارنة نستخدم ==." />
                </p>
              </div>

              {/* Card 3: Flowchart Syntax (a) if & Syntax (b) if-else */}
              <div className="coddy-glass-card p-3 border border-emerald-400/25">
                <div className="text-[11px] font-bold text-[#34D399]">
                  3. مخطط Syntax (a) if و Syntax (b) if-else
                </div>
                <div className="mt-1 text-[11px] text-[#DFCFE8] space-y-1">
                  <div>
                    • <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-sky-300">if (mark &gt;= 50)</code> تطبع{' '}
                    <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-emerald-300">"you succeed"</code> (ولو أدخلنا 40 لا تطبع شيئاً).
                  </div>
                  <div>
                    • <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-sky-300">if (gpa &gt;= 2.0)</code> تطبع{' '}
                    <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-emerald-300">"Application accepted"</code>{' '}
                    و <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-pink-300">else</code> تطبع{' '}
                    <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-rose-300">"Application denied"</code>.
                  </div>
                </div>
              </div>

              {/* Card 4: Single-statement braces note */}
              <div className="coddy-glass-card p-3 border border-sky-400/25">
                <div className="text-[11px] font-bold text-[#7DD3FC]">
                  4. ملاحظة حذف الأقواس {'{}'} للسطر الواحد
                </div>
                <p className="mt-1 text-[11px] text-[#DFCFE8] leading-relaxed">
                  <CodeAwareText text="إذا كان داخل if أو else أمر واحد فقط (1 statement)، يمكن إزالة الأقواس المعقوفة {}، أما في أكثر من أمر فوجود {} إجباري." />
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setCurrentStep('gate_game')}
                className="coddy-btn-success cursor-pointer px-5 py-2 text-xs sm:text-sm"
              >
                ابدئي فحص مسرح الجريمة →
              </button>
            </div>
          </div>
        </div>
      </WorkspaceLayout>
    );
  }

  if (currentStep === 'gate_game') {
    return (
      <WorkspaceLayout
        rightPanel={
          <ConceptNotes
            notesData={L4_S1_NOTES}
            onComplete={() => setCurrentStep('boss_ide')}
          />
        }
        leftPanel={
          <CrimeSceneOperatorsGame onComplete={() => setCurrentStep('boss_ide')} />
        }
      />
    );
  }

  if (currentStep === 'boss_ide') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="Boss Challenge • Even / Odd"
            title="فحص كود البوابة (EvenOddGate.java)"
            guidelines={[
              'اكتبي import java.util.Scanner; بنفسك فوق الكلاس.',
              'أنشئي Scanner input = new Scanner(System.in); داخل main.',
              'اقرئي العدد الصحيح: int number = input.nextInt();',
              'اكتبي if (number % 2 == 0) لطباعة "The number is Even".',
              'واكتبي else لطباعة "The number is odd".',
            ]}
          />
        }
        leftPanel={
          <CoddyJavaIDE
            fileName="EvenOddGate.java"
            initialCode={`// 1. اكتبي سطر استدعاء Scanner هنا

public class EvenOddGate {
    public static void main(String[] args) {
        // 2. أنشئي Scanner واقرئي number ثم افحصي الزوجي والفردي
        
    }
}`}
            expectedClassName="EvenOddGate"
            expectedOutput="The number is Even"
            mockInputs={['4']}
            testCases={[
              { mockInputs: ['4'], expectedOutput: 'The number is Even' },
              { mockInputs: ['9'], expectedOutput: 'The number is odd' },
            ]}
            hints={[
              'تأكدي من كتابة import java.util.Scanner; ثم Scanner input = new Scanner(System.in); و int number = input.nextInt();',
              'استخدمي if (number % 2 == 0) { System.out.println("The number is Even"); } else { System.out.println("The number is odd"); }',
            ]}
            successMessage="برافو يا بشمهندسة {userName}! نجح البرنامج مع الرقم 4 (Even) والرقم 9 (odd) بدقة تامة!"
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
        dialogues={L4_S1_OUTRO}
        onOpenCelebration={() => setCelebrationOpen(true)}
      />
      <KnowledgeCelebrationModal
        isOpen={celebrationOpen}
        pageId={401}
        pageTitle="المحطة 1: بوابة الأدلة (Relational Operators, if, if-else & Even/Odd)"
        items={L4_S1_KNOWLEDGE}
        onFinish={() => {
          setCelebrationOpen(false);
          setViewMode('map');
        }}
      />
    </>
  );
}
