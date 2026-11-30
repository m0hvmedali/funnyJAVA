import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import WorkspaceLayout from '../../components/layout/WorkspaceLayout';
import ConceptNotes from '../../components/ui/ConceptNotes';
import ScannerMuscleMemoryDrill from '../../components/ui/ScannerMuscleMemoryDrill';
import HospitalBootAndIdGame from '../../components/ui/HospitalBootAndIdGame';
import CoddyJavaIDE from '../../components/ui/CoddyJavaIDE';
import { GuidelinesPanel, OutroDialogue } from '../../components/ui/PageChrome';
import KnowledgeCelebrationModal from '../../components/ui/KnowledgeCelebrationModal';
import CodeAwareText from '../../utils/CodeAwareText';

const L3_S1_NOTES = {
  title: 'توصيل لوحة المفاتيح وبطاقة الطاقم',
  subtitle:
    'يا بشمهندسة {userName}، الممرضة جورجينا محتاجة السيستم يقرأ بيانات الطاقم والمرضى من لوحة المفاتيح عبر Scanner.',
  referenceFileName: 'StaffCard.java',
  referenceCode: `import java.util.Scanner;

public class StaffCard {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        String first_name = input.next();
        int age = input.nextInt();
        float salary = input.nextFloat();
    }
}`,
  cards: [
    {
      id: 'l3_import',
      title: 'استدعاء المكتبة (import)',
      badge: 'import java.util.Scanner;',
      explanation:
        'java.util هي الـ Package (حزمة الأدوات) و Scanner هو الـ Class. لازم يتكتب فوق الكلاس.',
    },
    {
      id: 'l3_object',
      title: 'إنشاء كائن جديد (Create New Object)',
      badge: 'Scanner input = new Scanner(System.in);',
      explanation:
        'الأوبجكت بيجمع (Data + Methods)، وكلمة new بتبنيه، و System.in يعني الاستقبال من الكيبورد، واسم الأوبجكت اختياري (input / console / sc).',
    },
    {
      id: 'l3_methods',
      title: 'دوال القراءة الخمس',
      badge: 'next() / nextInt() / nextFloat()',
      explanation:
        'next() بتقرأ كلمة واحدة وتقف عند أول مسافة، next().charAt(0) لحرف واحد، nextInt() لرقم صحيح، و nextFloat() لرقم عشري float.',
    },
  ],
};

const L3_S1_KNOWLEDGE = [
  {
    id: 'l3_k_import',
    title: 'استدعاء مكتبة Scanner',
    codeTag: 'import java.util.Scanner;',
    summary: 'نستدعي الكلاس Scanner من حزمة java.util قبل تعريف الكلاس.',
  },
  {
    id: 'l3_k_new_obj',
    title: 'إنشاء أوبجكت Scanner',
    codeTag: 'Scanner input = new Scanner(System.in);',
    summary: 'إنشاء Object متصل بلوحة المفاتيح System.in لاستقبال المدخلات.',
  },
  {
    id: 'l3_k_methods',
    title: 'دوال الإدخال الأساسية',
    codeTag: 'next(), nextInt(), nextFloat(), next().charAt(0)',
    summary: 'كل دالة تقرأ نوعاً محدداً وتنتظر الضغط على Enter.',
  },
];

const L3_S1_OUTRO = [
  {
    speaker: 'mohamed',
    name: 'Eng. Mohamed',
    text: 'عاش يا بشمهندسة {userName}! الممرضة جورجينا مبسوطة جداً؛ السيستم بقى بيستقبل بيانات الطاقم ويحسب الراتب تلقائياً.',
  },
  {
    speaker: 'judy',
    name: 'بشمهندسة {userName}',
    text: 'وكتبت سطر import وسطر new Scanner(System.in) بإيدي لحد ما بقوا سهلين جداً!',
  },
];

export default function L3Station1() {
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
    } else if (
      currentStep === 'muscle_drill' ||
      currentStep === 'boot_game' ||
      currentStep === 'boss_ide'
    ) {
      setWorkspaceMode('desk');
      setMonitorStatus('online');
    }
  }, [currentStep, setWorkspaceMode, setMonitorStatus]);

  if (currentStep === 'intro') {
    return (
      <WorkspaceLayout>
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex justify-center px-4">
          <div className="coddy-mirror-panel pointer-events-auto w-full max-w-3xl space-y-3 p-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#34D399]" />
                <span className="text-sm font-extrabold text-[#FFF5FA]">
                  👩‍⚕️ الممرضة جورجينا — نظام مستشفى ملايكة الرحمة
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-[#F472B6]">Level 3 • Station 1</span>
            </div>

            <p className="text-xs leading-relaxed text-[#FFF5FA] sm:text-sm">
              أهلاً يا بشمهندسة {displayName}! أنا الممرضة جورجينا، ومحتاجينك تبني لنا سيستم ذكي يستقبل بيانات الطاقم والمرضى من لوحة المفاتيح بـ{' '}
              <code dir="ltr" className="font-mono text-[#FBCFE8]">Scanner</code>.
            </p>

            {/* Visual Anatomy */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="coddy-glass-card p-3">
                <div className="text-[11px] font-bold text-[#F472B6]">1. استدعاء المكتبة (import)</div>
                <code dir="ltr" className="mt-1 block font-mono text-xs font-bold text-[#34D399]">
                  import java.util.Scanner;
                </code>
                <p className="mt-1 text-[11px] text-[#DFCFE8]">
                  <CodeAwareText text="java.util هي الـ Package، و Scanner هو الـ Class." />
                </p>
              </div>
              <div className="coddy-glass-card p-3">
                <div className="text-[11px] font-bold text-[#F472B6]">2. إنشاء كائن جديد (Create New Object)</div>
                <code dir="ltr" className="mt-1 block font-mono text-xs font-bold text-[#7DD3FC]">
                  Scanner input = new Scanner(System.in);
                </code>
                <p className="mt-1 text-[11px] text-[#DFCFE8]">
                  <CodeAwareText text="الأوبجكت فيه (Data + Methods)، و new بتبنيه، و System.in يعني الكيبورد." />
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setCurrentStep('muscle_drill')}
                className="coddy-btn-success cursor-pointer px-5 py-2 text-xs sm:text-sm"
              >
                يلا نتدرب على كتابتهم بإيدينا →
              </button>
            </div>
          </div>
        </div>
      </WorkspaceLayout>
    );
  }

  if (currentStep === 'muscle_drill') {
    return (
      <WorkspaceLayout
        rightPanel={
          <ConceptNotes
            notesData={L3_S1_NOTES}
            onComplete={() => setCurrentStep('boot_game')}
          />
        }
        leftPanel={
          <ScannerMuscleMemoryDrill onComplete={() => setCurrentStep('boot_game')} />
        }
      />
    );
  }

  if (currentStep === 'boot_game') {
    return (
      <WorkspaceLayout
        rightPanel={
          <ConceptNotes
            notesData={L3_S1_NOTES}
            onComplete={() => setCurrentStep('boss_ide')}
          />
        }
        leftPanel={
          <HospitalBootAndIdGame onComplete={() => setCurrentStep('boss_ide')} />
        }
      />
    );
  }

  if (currentStep === 'boss_ide') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="Boss Challenge • Scanner"
            title="برمجة نظام بطاقة الطاقم والراتب"
            guidelines={[
              'اكتبي import java.util.Scanner; بنفسك فوق الكلاس.',
              'جوه main أنشئي كائن Scanner باسم input متصل بـ System.in.',
              'اقرئي String first_name = input.next(); و int age = input.nextInt(); و float salary = input.nextFloat();',
              'احسبي int years = 65 - age; و float net_salary = salary - (0.1f * salary);',
              'اطبعي years ثم net_salary كل واحد في سطر بـ System.out.println(...);',
            ]}
          />
        }
        leftPanel={
          <CoddyJavaIDE
            fileName="StaffCard.java"
            initialCode={`// 1. اكتبي سطر استدعاء Scanner هنا

public class StaffCard {
    public static void main(String[] args) {
        // 2. أنشئي كائن Scanner باسم input هنا
        
    }
}`}
            expectedClassName="StaffCard"
            expectedOutput={`36\n4500.0`}
            mockInputs={['Ahmed', '29', '5000']}
            hints={[
              'في السطر الأول اكتبي: import java.util.Scanner;',
              'جوه main اكتبي: Scanner input = new Scanner(System.in); ثم اقرئي المدخلات واحسبي years و net_salary.',
            ]}
            successMessage="برافو يا بشمهندسة {userName}! تم برمجة نظام بطاقة الطاقم بنجاح!"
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
        dialogues={L3_S1_OUTRO}
        onOpenCelebration={() => setCelebrationOpen(true)}
      />
      <KnowledgeCelebrationModal
        isOpen={celebrationOpen}
        pageId={301}
        pageTitle="المحطة 1: توصيل لوحة المفاتيح وبطاقة الطاقم"
        items={L3_S1_KNOWLEDGE}
        onFinish={() => {
          setCelebrationOpen(false);
          setViewMode('map');
        }}
      />
    </>
  );
}
