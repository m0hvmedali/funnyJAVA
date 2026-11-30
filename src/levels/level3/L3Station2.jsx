import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import WorkspaceLayout from '../../components/layout/WorkspaceLayout';
import ConceptNotes from '../../components/ui/ConceptNotes';
import HospitalWingAndRampGame from '../../components/ui/HospitalWingAndRampGame';
import CoddyJavaIDE from '../../components/ui/CoddyJavaIDE';
import { GuidelinesPanel, OutroDialogue } from '../../components/ui/PageChrome';
import KnowledgeCelebrationModal from '../../components/ui/KnowledgeCelebrationModal';

const L3_S2_NOTES = {
  title: 'تجهيز الأقسام ومنحدر الإسعاف (Math)',
  subtitle:
    'يا بشمهندسة {userName}، الممرضة جورجينا محتاجة وحدة حساب مساحة غرفة العمليات ومنحدر الإسعاف الطائر.',
  referenceFileName: 'HospitalRamp.java',
  referenceCode: `import java.util.Scanner;

public class HospitalRamp {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        double side1 = input.nextDouble();
        double side2 = input.nextDouble();
        double hypotenuse = Math.sqrt(Math.pow(side1, 2) + Math.pow(side2, 2));
        System.out.println(hypotenuse);
    }
}`,
  cards: [
    {
      id: 'l3_s2_nextdouble',
      title: 'قراءة الأرقام العشرية (nextDouble)',
      badge: 'input.nextDouble()',
      explanation:
        'بتقرأ أرقام عشرية بدقة عالية زي 23.5 أو 3.0، والناتج دايماً بيظهر بـ .0.',
    },
    {
      id: 'l3_s2_math',
      title: 'دوال Math (Parameters ➔ Return)',
      badge: 'Math.sqrt(...) & Math.pow(...)',
      explanation:
        'Math.pow(side1, 2) بتربع الرقم، و Math.sqrt(...) بتجيب الجذر التربيعي وترجع قيمة (Return Value) لازم نخزنها أو نطبعها.',
    },
  ],
};

const L3_S2_KNOWLEDGE = [
  {
    id: 'l3_k_nextdouble',
    title: 'قراءة double عبر Scanner',
    codeTag: 'double x = input.nextDouble();',
    summary: 'دالة nextDouble() لقراءة الأرقام العشرية بدقة.',
  },
  {
    id: 'l3_k_math_return',
    title: 'قاعدة Math و Parameters/Return',
    codeTag: 'Math.sqrt(Math.pow(a, 2) + Math.pow(b, 2))',
    summary: 'دوال Math تستقبل Parameters وتُرجع Return Value ولا تطبع تلقائياً.',
  },
];

const L3_S2_OUTRO = [
  {
    speaker: 'mohamed',
    name: 'Eng. Mohamed',
    text: 'ممتازة يا بشمهندسة {userName}! الممرضة جورجينا مبسوطة جداً؛ جهّزتِ الأسرّة وغرفة العمليات ومنحدر الإسعاف بدقة 100%.',
  },
];

export default function L3Station2() {
  const currentStep = useGameStore((state) => state.currentStep);
  const setCurrentStep = useGameStore((state) => state.setCurrentStep);
  const setWorkspaceMode = useGameStore((state) => state.setWorkspaceMode);
  const setMonitorStatus = useGameStore((state) => state.setMonitorStatus);
  const setViewMode = useGameStore((state) => state.setViewMode);

  const [celebrationOpen, setCelebrationOpen] = useState(false);

  useEffect(() => {
    if (currentStep === 'intro') {
      setCurrentStep('boot_game');
    } else if (currentStep === 'boot_game' || currentStep === 'boss_ide') {
      setWorkspaceMode('desk');
      setMonitorStatus('online');
    } else if (currentStep === 'outro') {
      setWorkspaceMode('wide');
    }
  }, [currentStep, setCurrentStep, setWorkspaceMode, setMonitorStatus]);

  if (currentStep === 'boss_ide') {
    return (
      <WorkspaceLayout
        rightPanel={
          <GuidelinesPanel
            badge="Boss Challenge • Hypotenuse"
            title="حساب طول منحدر الإسعاف الطبي"
            guidelines={[
              'اكتبي import java.util.Scanner; فوق الكلاس.',
              'أنشئي Scanner input = new Scanner(System.in); جوه main.',
              'اقرئي double side1 = input.nextDouble(); و double side2 = input.nextDouble();',
              'احسبي double hypotenuse = Math.sqrt(Math.pow(side1, 2) + Math.pow(side2, 2));',
              'اطبعي hypotenuse بـ System.out.println(hypotenuse);',
            ]}
          />
        }
        leftPanel={
          <CoddyJavaIDE
            fileName="HospitalRamp.java"
            initialCode={`// 1. اكتبي سطر استدعاء Scanner هنا

public class HospitalRamp {
    public static void main(String[] args) {
        // 2. أنشئي كائن Scanner باسم input هنا
        
    }
}`}
            expectedClassName="HospitalRamp"
            expectedOutput="5.0"
            mockInputs={['3', '4']}
            hints={[
              'اكتبي import java.util.Scanner; فوق الكلاس و Scanner input = new Scanner(System.in); جوه main.',
              'اقرئي side1 و side2 بـ input.nextDouble() ثم احسبي Math.sqrt(Math.pow(side1, 2) + Math.pow(side2, 2));',
            ]}
            successMessage="عاش يا بشمهندسة {userName}! مهبط الإسعاف جاهز لاستقبال الحالات الطارئة!"
            nextButtonLabel="إنهاء المحطة 2"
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
          dialogues={L3_S2_OUTRO}
          onOpenCelebration={() => setCelebrationOpen(true)}
        />
        <KnowledgeCelebrationModal
          isOpen={celebrationOpen}
          pageId={302}
          pageTitle="المحطة 2: تجهيز الأقسام ومنحدر الإسعاف"
          items={L3_S2_KNOWLEDGE}
          onFinish={() => {
            setCelebrationOpen(false);
            setViewMode('map');
          }}
        />
      </>
    );
  }

  return (
    <WorkspaceLayout
      rightPanel={
        <ConceptNotes
          notesData={L3_S2_NOTES}
          onComplete={() => setCurrentStep('boss_ide')}
        />
      }
      leftPanel={
        <HospitalWingAndRampGame onComplete={() => setCurrentStep('boss_ide')} />
      }
    />
  );
}
