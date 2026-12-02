import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import WorkspaceLayout from '../../components/layout/WorkspaceLayout';
import ConceptNotes from '../../components/ui/ConceptNotes';
import InterrogationLogicGame from '../../components/ui/InterrogationLogicGame';
import CoddyJavaIDE from '../../components/ui/CoddyJavaIDE';
import { GuidelinesPanel, OutroDialogue } from '../../components/ui/PageChrome';
import KnowledgeCelebrationModal from '../../components/ui/KnowledgeCelebrationModal';
import CodeAwareText from '../../utils/CodeAwareText';

const L4_S3_NOTES = {
  title: 'غرفة الاستجواب: المعاملات المنطقية وفحص النطاق',
  subtitle:
    'يا بشمهندسة {userName}، المحقق زين بيه يريد التحقق من وقوع توقيت الجريمة بين 0 و 100 باستخدام &&.',
  referenceFileName: 'RangeCheck.java',
  referenceCode: `import java.util.Scanner;

public class RangeCheck {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int number = input.nextInt();

        if (number >= 0 && number <= 100) {
            System.out.println("The number is between 0 and 100");
        } else {
            System.out.println("The number is out of range");
        }
    }
}`,
  cards: [
    {
      id: 'l4_logical_ops',
      title: 'المعاملات المنطقية الثلاثة (&&, ||, !)',
      badge: 'AND  |  OR  |  NOT',
      explanation:
        'مع c = 5, d = 2: ((c==5) && (d>5)) تعطي false، و ((c==5) || (d>5)) تعطي true، و !(c==5) تعطي false.',
    },
    {
      id: 'l4_no_chaining',
      title: 'تحذير الامتحان: منع سلسلة المقارنات (No Chaining)',
      badge: '2 <= x <= 10 ❌',
      explanation:
        'ممنوع في جافا ربط المقارنات مثل الجبر! الصحيح دمجها بـ && أو || مثل x >= 2 && x <= 10 (عند x = 15 تصبح true && false ➔ false).',
    },
    {
      id: 'l4_range_check',
      title: 'دمج أكثر من شرط في فحص النطاق (Slides 27–28)',
      badge: 'number >= 0 && number <= 100',
      explanation:
        'للتأكد أن الرقم بين 0 و 100 شاملة الطرفين نستخدم && بين الشرطين.',
    },
  ],
};

const L4_S3_KNOWLEDGE = [
  {
    id: 'l4_k_logical_ops',
    title: 'المعاملات المنطقية && و || و !',
    codeTag: '&& (AND) | || (OR) | ! (NOT)',
    summary: '&& تُرجع true فقط إذا تحقق الشرطان؛ || إذا تحقق أحدهما على الأقل؛ و ! تعكس القيمة.',
  },
  {
    id: 'l4_k_no_chaining',
    title: 'منع سلسلة المقارنات (No Chaining)',
    codeTag: 'x >= 0 && x <= 100',
    summary: 'لا نكتب 0 <= x <= 100 في جافا أبداً؛ بل نفصلها بشرطين يربطهما &&.',
  },
];

const L4_S3_OUTRO = [
  {
    speaker: 'mohamed',
    name: 'المحقق زين بيه',
    text: 'ممتاز يا بشمهندسة {userName}! الآن تأكدنا أن توقيت سرقة الماسة يقع ضمن النطاق المشبوه بين 0 و 100.',
  },
  {
    speaker: 'judy',
    name: 'بشمهندسة {userName}',
    text: 'والأهم أننا منعنا فخ الـ Chaining تماماً، والآن وصل كود الهوية المشفّر إلى المحطة الرابعة والأخيرة!',
  },
];

export default function L4Station3() {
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
    } else if (currentStep === 'logic_game' || currentStep === 'boss_ide') {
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
                  🕵️ المحقق زين بيه — غرفة الاستجواب (Slides 4–8 &amp; 27–28)
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-[#FBBF24]">Level 4 • Station 3</span>
            </div>

            <p className="text-xs leading-relaxed text-[#FFF5FA] sm:text-sm">
              أهلاً يا بشمهندسة {displayName} في غرفة الاستجواب! نحتاج الآن دمج عدة شروط معاً باستخدام المعاملات المنطقية (<code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-[#FBBF24]">&amp;&amp;, ||, !</code>).
            </p>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {/* Card 1: Logical Operators Table */}
              <div className="coddy-glass-card p-3 border border-amber-400/25">
                <div className="text-[11px] font-bold text-[#FBBF24]">
                  1. المعاملات المنطقية (c = 5, d = 2)
                </div>
                <div
                  dir="ltr"
                  style={{ unicodeBidi: 'isolate' }}
                  className="mt-1.5 space-y-1 font-mono text-[11px] text-[#DFCFE8]"
                >
                  <div><span className="text-emerald-300 font-bold">&amp;&amp; (AND):</span> ((c == 5) &amp;&amp; (d &gt; 5)) ➔ false</div>
                  <div><span className="text-sky-300 font-bold">|| (OR):</span> ((c == 5) || (d &gt; 5)) ➔ true</div>
                  <div><span className="text-pink-300 font-bold">! (NOT):</span> !(c == 5) ➔ false</div>
                </div>
              </div>

              {/* Card 2: No Chaining Warning */}
              <div className="coddy-glass-card p-3 border border-rose-400/30">
                <div className="text-[11px] font-bold text-[#FB7185]">
                  2. تحذير الامتحان: ممنوع الـ Chaining (Slide 7)
                </div>
                <div className="mt-1.5 space-y-1 text-[11px] text-[#DFCFE8]">
                  <div>
                    ❌ خطأ في جافا:{' '}
                    <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-rose-300">2 &lt;= x &lt;= 10</code>
                  </div>
                  <div>
                    ✅ الصحيح:{' '}
                    <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-emerald-300">x &gt;= 2 &amp;&amp; x &lt;= 10</code>
                  </div>
                  <p className="text-[10px] text-amber-200/90">
                    <CodeAwareText text="عند x = 15 تصبح true && false ➔ false." />
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setCurrentStep('logic_game')}
                className="coddy-btn-success cursor-pointer px-5 py-2 text-xs sm:text-sm"
              >
                ابدئي تشغيل جهاز كشف الكذب →
              </button>
            </div>
          </div>
        </div>
      </WorkspaceLayout>
    );
  }

  if (currentStep === 'logic_game') {
    return (
      <WorkspaceLayout
        rightPanel={
          <ConceptNotes
            notesData={L4_S3_NOTES}
            onComplete={() => setCurrentStep('boss_ide')}
          />
        }
        leftPanel={
          <InterrogationLogicGame onComplete={() => setCurrentStep('boss_ide')} />
        }
      />
    );
  }

  if (currentStep === 'boss_ide') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="Boss Challenge • Range Check"
            title="فحص نطاق التوقيت (RangeCheck.java)"
            guidelines={[
              'اكتبي import java.util.Scanner; بنفسك فوق الكلاس.',
              'أنشئي Scanner input = new Scanner(System.in); داخل main.',
              'اقرئي int number = input.nextInt();',
              'اكتبي if (number >= 0 && number <= 100) لطباعة "The number is between 0 and 100".',
              'واكتبي else لطباعة "The number is out of range".',
            ]}
          />
        }
        leftPanel={
          <CoddyJavaIDE
            fileName="RangeCheck.java"
            initialCode={`// 1. اكتبي import java.util.Scanner; هنا

public class RangeCheck {
    public static void main(String[] args) {
        // 2. أنشئي Scanner واقرئي number ثم افحصي النطاق بين 0 و 100 بـ &&
        
    }
}`}
            expectedClassName="RangeCheck"
            expectedOutput="The number is between 0 and 100"
            mockInputs={['50']}
            testCases={[
              { mockInputs: ['50'], expectedOutput: 'The number is between 0 and 100' },
              { mockInputs: ['120'], expectedOutput: 'The number is out of range' },
              { mockInputs: ['0'], expectedOutput: 'The number is between 0 and 100' },
              { mockInputs: ['100'], expectedOutput: 'The number is between 0 and 100' },
            ]}
            hints={[
              'تأكدي من كتابة import java.util.Scanner; ثم Scanner input = new Scanner(System.in); و int number = input.nextInt();',
              'استخدمي if (number >= 0 && number <= 100) { System.out.println("The number is between 0 and 100"); } else { System.out.println("The number is out of range"); }',
            ]}
            successMessage="رائع يا بشمهندسة {userName}! نجح فحص النطاق على 50 و 120 والحدود 0 و 100!"
            nextButtonLabel="إنهاء المحطة 3"
            onComplete={() => setCurrentStep('outro')}
          />
        }
      />
    );
  }

  return (
    <>
      <OutroDialogue
        dialogues={L4_S3_OUTRO}
        onOpenCelebration={() => setCelebrationOpen(true)}
      />
      <KnowledgeCelebrationModal
        isOpen={celebrationOpen}
        pageId={403}
        pageTitle="المحطة 3: غرفة الاستجواب (Logical Operators &&, ||, ! & Range Check)"
        items={L4_S3_KNOWLEDGE}
        onFinish={() => {
          setCelebrationOpen(false);
          setViewMode('map');
        }}
      />
    </>
  );
}
