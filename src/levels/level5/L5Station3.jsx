import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import WorkspaceLayout from '../../components/layout/WorkspaceLayout';
import ConceptNotes from '../../components/ui/ConceptNotes';
import VintageBulbGame from '../../components/ui/VintageBulbGame';
import CoddyJavaIDE from '../../components/ui/CoddyJavaIDE';
import { GuidelinesPanel, OutroDialogue } from '../../components/ui/PageChrome';
import KnowledgeCelebrationModal from '../../components/ui/KnowledgeCelebrationModal';
import CodeAwareText from '../../utils/CodeAwareText';

const L5_S3_NOTES = {
  title: 'إضاءة فاترينة التحف: دمج الحالات (Grouped Cases)',
  subtitle:
    'يا بشمهندسة {userName}، نستغل غياب break عمداً لدمج الحالات التي لها نفس العمر الافتراضي (Slides 36–38).',
  referenceFileName: 'BulbLifetime.java',
  referenceCode: `import java.util.Scanner;

public class BulbLifetime {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int bright = input.nextInt();

        switch (bright) {
            case 25:
                System.out.println("Expected lifetime is 2500 hours");
                break;
            case 40:
            case 60:
                System.out.println("Expected lifetime is 1000 hours");
                break;
            case 75:
            case 100:
                System.out.println("Expected lifetime is 750 hours");
                break;
            default:
                System.out.println("Wrong Input");
        }
    }
}`,
  cards: [
    {
      id: 'l5_grouped_cases',
      title: 'دمج الحالات المتشابهة (Slides 36–38)',
      badge: 'case 40: case 60:',
      explanation:
        'عندما تشترك أكثر من case في نفس الناتج، نكتبها فوق بعضها بدون break بينها، ونضع الأمر و break; مرة واحدة فقط في النهاية بدلاً من تكرار الكود!',
    },
  ],
};

const L5_S3_KNOWLEDGE = [
  {
    id: 'l5_k_grouped_cases',
    title: 'دمج الحالات في switch (Grouped Cases)',
    codeTag: 'case 40: case 60: ... break;',
    summary: 'استغلال الـ fall-through عمداً بكتابة الحالات المشتركة فوق بعضها دون break بينها لمنع تكرار الكود.',
  },
];

const L5_S3_OUTRO = [
  {
    speaker: 'mohamed',
    name: 'الخواجة',
    text: 'فاترينة التحف نورت يا بشمهندسة {userName}! كود نضيف من غير تكرار للـ 40 و 60 والـ 75 و 100 وات.',
  },
  {
    speaker: 'judy',
    name: 'بشمهندسة {userName}',
    text: 'والآن لم يتبقَّ إلا المحطة الأخيرة: كاشير المزاد (Menu Calculator) وإغلاق الرحلة!',
  },
];

export default function L5Station3() {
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
    } else if (currentStep === 'bulb_game' || currentStep === 'boss_ide') {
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
                  💡 الخواجة — إضاءة فاترينة التحف (Slides 36–38)
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-[#FBBF24]">Level 5 • Station 3</span>
            </div>

            <p className="text-xs leading-relaxed text-[#FFF5FA] sm:text-sm">
              فاترينة التحف يا بشمهندسة {displayName} بتستخدم لمبات كلاسيكية بقدرات مختلفة بالوات: <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-amber-300">25W</code> (2500 ساعة)، <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-amber-300">40W / 60W</code> (1000 ساعة)، <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-amber-300">75W / 100W</code> (750 ساعة)، وأي رقم آخر <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-rose-300">"Wrong Input"</code>.
            </p>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="coddy-glass-card p-3 border border-amber-400/25">
                <div className="text-[11px] font-bold text-[#FBBF24]">
                  الفكرة الذكية: استغلال غياب break عمداً
                </div>
                <p className="mt-1 text-[11px] text-[#DFCFE8] leading-relaxed">
                  <CodeAwareText text="بدلاً من تكرار الكود مرتين لـ 40 و 60، نكتبهما فوق بعضهما بدون break بينهما!" />
                </p>
              </div>

              <div className="coddy-glass-card p-3 border border-emerald-400/25">
                <pre
                  dir="ltr"
                  style={{ unicodeBidi: 'isolate' }}
                  className="font-mono text-[11px] text-emerald-300 leading-snug"
                >{`case 40:
case 60:
  System.out.println("Expected lifetime is 1000 hours");
  break;`}</pre>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setCurrentStep('bulb_game')}
                className="coddy-btn-success cursor-pointer px-5 py-2 text-xs sm:text-sm"
              >
                ابدئي اختبار لمبات الفاترينة →
              </button>
            </div>
          </div>
        </div>
      </WorkspaceLayout>
    );
  }

  if (currentStep === 'bulb_game') {
    return (
      <WorkspaceLayout
        rightPanel={
          <ConceptNotes
            notesData={L5_S3_NOTES}
            onComplete={() => setCurrentStep('boss_ide')}
          />
        }
        leftPanel={
          <VintageBulbGame onComplete={() => setCurrentStep('boss_ide')} />
        }
      />
    );
  }

  if (currentStep === 'boss_ide') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="Boss Challenge • Grouped Cases"
            title="حاسبة لمبات الفاترينة (BulbLifetime.java)"
            guidelines={[
              'اكتبي import java.util.Scanner; وأنشئي Scanner input = new Scanner(System.in);',
              'اقرئي int bright = input.nextInt();',
              'استخدمي switch (bright) مع دمج case 40 / 60 و case 75 / 100:',
              '25 ➔ "Expected lifetime is 2500 hours"',
              '40 أو 60 ➔ "Expected lifetime is 1000 hours" | 75 أو 100 ➔ "Expected lifetime is 750 hours" | default ➔ "Wrong Input"',
            ]}
          />
        }
        leftPanel={
          <CoddyJavaIDE
            fileName="BulbLifetime.java"
            initialCode={`// 1. اكتبي import java.util.Scanner; هنا

public class BulbLifetime {
    public static void main(String[] args) {
        // 2. أنشئي Scanner واقرئي int bright ثم اكتبي switch (bright)
        
    }
}`}
            expectedClassName="BulbLifetime"
            expectedOutput="Expected lifetime is 2500 hours"
            mockInputs={['25']}
            requireSwitch
            testCases={[
              { mockInputs: ['25'], expectedOutput: 'Expected lifetime is 2500 hours' },
              { mockInputs: ['40'], expectedOutput: 'Expected lifetime is 1000 hours' },
              { mockInputs: ['60'], expectedOutput: 'Expected lifetime is 1000 hours' },
              { mockInputs: ['75'], expectedOutput: 'Expected lifetime is 750 hours' },
              { mockInputs: ['100'], expectedOutput: 'Expected lifetime is 750 hours' },
              { mockInputs: ['15'], expectedOutput: 'Wrong Input' },
            ]}
            hints={[
              'اقرئي الوات عبر int bright = input.nextInt(); ثم افتحي switch (bright).',
              'ادمجِي case 40: case 60: فوق بعضهما بدون break بينهما، ونفس الشيء لـ case 75: case 100:.',
            ]}
            successMessage="ممتاز يا بشمهندسة {userName}! نجح دمج الحالات على 25 و 40 و 60 و 75 و 100 و 15!"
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
        dialogues={L5_S3_OUTRO}
        onOpenCelebration={() => setCelebrationOpen(true)}
      />
      <KnowledgeCelebrationModal
        isOpen={celebrationOpen}
        pageId={503}
        pageTitle="المحطة 3: إضاءة فاترينة التحف (Grouped Cases)"
        items={L5_S3_KNOWLEDGE}
        onFinish={() => {
          setCelebrationOpen(false);
          setViewMode('map');
        }}
      />
    </>
  );
}
