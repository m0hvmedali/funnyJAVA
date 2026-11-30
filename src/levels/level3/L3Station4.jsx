import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import WorkspaceLayout from '../../components/layout/WorkspaceLayout';
import ConceptNotes from '../../components/ui/ConceptNotes';
import HospitalPharmacyCastGame from '../../components/ui/HospitalPharmacyCastGame';
import CoddyJavaIDE from '../../components/ui/CoddyJavaIDE';
import { GuidelinesPanel, OutroDialogue } from '../../components/ui/PageChrome';
import KnowledgeCelebrationModal from '../../components/ui/KnowledgeCelebrationModal';
import CodeAwareText from '../../utils/CodeAwareText';

const L3_S4_NOTES = {
  title: 'صيدلية الجرعات (Type Casting)',
  subtitle: 'يا بشمهندسة {userName}، هنستخدم (double) للترقية العشرية و (int) لحذف الكسور.',
  referenceFileName: 'PharmacyDose.java',
  referenceCode: `import java.util.Scanner;

public class PharmacyDose {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int totalLiters = input.nextInt();
        int machines = input.nextInt();
        double exactDose = (double) totalLiters / machines;
        int wholeLiters = (int) exactDose;
        int capsules = (int) Math.pow(10, 3);
    }
}`,
  cards: [
    {
      id: 'l3_s4_promo',
      title: 'الترقية العشرية (Promotion)',
      badge: '(double) totalLiters / machines',
      explanation: 'وضع (double) قبل البسط بيمنع إهمال الكسور في قسمة الأعداد الصحيحة.',
    },
    {
      id: 'l3_s4_trunc',
      title: 'حذف الكسور (Truncation)',
      badge: '(int) exactDose',
      explanation: '(int) بتقصّ الكسر تماماً بدون تقريب؛ مثلاً (int) 3.8 بتدي 3.',
    },
  ],
};

const L3_S4_KNOWLEDGE = [
  {
    id: 'l3_k_promo',
    title: 'الترقية العشرية (Promotion)',
    codeTag: '(double) a / b',
    summary: 'تحويل أحد طرفي القسمة إلى double للحفاظ على الكسور.',
  },
  {
    id: 'l3_k_trunc',
    title: 'حذف الكسور (Truncation)',
    codeTag: '(int) 3.8 ➔ 3',
    summary: 'التحويل إلى int يقص الكسر العشري دون تقريب.',
  },
];

const L3_S4_OUTRO = [
  {
    speaker: 'mohamed',
    name: 'Eng. Mohamed',
    text: 'مبروك يا بشمهندسة {userName}! خلصتِ المستوى الثالث بالكامل وبنيتِ نظام مستشفى ملايكة الرحمة باحترافية.',
  },
];

export default function L3Station4() {
  const userName = useGameStore((state) => state.userName);
  const currentStep = useGameStore((state) => state.currentStep);
  const setCurrentStep = useGameStore((state) => state.setCurrentStep);
  const setWorkspaceMode = useGameStore((state) => state.setWorkspaceMode);
  const setMonitorStatus = useGameStore((state) => state.setMonitorStatus);
  const openLevel3Finale = useGameStore((state) => state.openLevel3Finale);

  const [celebrationOpen, setCelebrationOpen] = useState(false);
  const displayName = userName.trim() || 'دودو';

  useEffect(() => {
    if (currentStep === 'intro') {
      setWorkspaceMode('wide');
    } else if (currentStep === 'pharmacy_game' || currentStep === 'boss_ide') {
      setWorkspaceMode('desk');
      setMonitorStatus('online');
    } else if (currentStep === 'outro') {
      setWorkspaceMode('wide');
    }
  }, [currentStep, setWorkspaceMode, setMonitorStatus]);

  if (currentStep === 'intro') {
    return (
      <WorkspaceLayout>
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex justify-center px-4">
          <div className="coddy-mirror-panel pointer-events-auto w-full max-w-3xl space-y-3 p-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="text-sm font-extrabold text-[#FFF5FA]">
                👩‍⚕️ الممرضة جورجينا — الصيدلية الداخلية
              </span>
              <span className="font-mono text-xs font-bold text-[#F472B6]">Level 3 • Station 4</span>
            </div>
            <p className="text-xs leading-relaxed text-[#FFF5FA] sm:text-sm">
              <CodeAwareText
                text={`يا بشمهندسة ${displayName}، عندنا 19 لتراً من المحلول الطبي عايزين نوزعهم على 5 أجهزة تقطير، بس النظام القديم بيكتب 19 / 5 وبيطلع 3 لترات بس!`}
              />
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setCurrentStep('pharmacy_game')}
                className="coddy-btn-success cursor-pointer px-5 py-2 text-xs sm:text-sm"
              >
                يلا نصلّح الجرعات →
              </button>
            </div>
          </div>
        </div>
      </WorkspaceLayout>
    );
  }

  if (currentStep === 'boss_ide') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="Final Boss • Level 3"
            title="نظام الصيدلية المتكامل"
            guidelines={[
              'اكتبي import java.util.Scanner; بنفسك فوق الكلاس.',
              'أنشئي Scanner input = new Scanner(System.in); جوه main.',
              'اقرئي int totalLiters = input.nextInt(); و int machines = input.nextInt();',
              'احسبي double exactDose = (double) totalLiters / machines; واطبعيها (3.8).',
              'احسبي int wholeLiters = (int) exactDose; واطبعيها (3)، ثم int capsules = (int) Math.pow(10, 3); واطبعيها (1000).',
            ]}
          />
        }
        leftPanel={
          <CoddyJavaIDE
            fileName="PharmacyDose.java"
            initialCode={`// 1. اكتبي سطر استدعاء Scanner هنا

public class PharmacyDose {
    public static void main(String[] args) {
        // 2. أنشئي كائن Scanner باسم input هنا
        
    }
}`}
            expectedClassName="PharmacyDose"
            expectedOutput={`3.8\n3\n1000`}
            mockInputs={['19', '5']}
            hints={[
              'لا تنسي import java.util.Scanner; و Scanner input = new Scanner(System.in);',
              'استخدمي (double) totalLiters / machines ثم (int) exactDose ثم (int) Math.pow(10, 3).',
            ]}
            successMessage="عبقرية يا بشمهندسة {userName}! أنقذتِ الصيدلية وأنهيتِ المستوى الثالث!"
            nextButtonLabel="إنهاء المستوى الثالث"
            onComplete={() => setCurrentStep('outro')}
          />
        }
      />
    );
  }

  if (currentStep === 'outro') {
    return (
      <>
        <OutroDialogue
          dialogues={L3_S4_OUTRO}
          onOpenCelebration={() => setCelebrationOpen(true)}
        />
        <KnowledgeCelebrationModal
          isOpen={celebrationOpen}
          pageId={304}
          pageTitle="المحطة 4: صيدلية الجرعات"
          items={L3_S4_KNOWLEDGE}
          onFinish={() => {
            setCelebrationOpen(false);
            openLevel3Finale();
          }}
        />
      </>
    );
  }

  return (
    <WorkspaceLayout
      rightPanel={
        <ConceptNotes
          notesData={L3_S4_NOTES}
          onComplete={() => setCurrentStep('boss_ide')}
        />
      }
      leftPanel={
        <HospitalPharmacyCastGame onComplete={() => setCurrentStep('boss_ide')} />
      }
    />
  );
}
