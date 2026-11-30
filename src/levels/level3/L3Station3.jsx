import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import WorkspaceLayout from '../../components/layout/WorkspaceLayout';
import ConceptNotes from '../../components/ui/ConceptNotes';
import HospitalMathLabGame from '../../components/ui/HospitalMathLabGame';
import CoddyJavaIDE from '../../components/ui/CoddyJavaIDE';
import { GuidelinesPanel, OutroDialogue } from '../../components/ui/PageChrome';
import KnowledgeCelebrationModal from '../../components/ui/KnowledgeCelebrationModal';
import CodeAwareText from '../../utils/CodeAwareText';

const L3_S3_NOTES = {
  title: 'مختبر الأجهزة الحيوية (Math Class)',
  subtitle: 'يا بشمهندسة {userName}، دوال Math جاهزة في الجافا من غير import وبتستقبل Parameters وترجع Return Value.',
  referenceFileName: 'MathLabReport.java',
  referenceCode: `public class MathLabReport {
    public static void main(String[] args) {
        System.out.println(Math.abs(-1.23));
        System.out.println(Math.ceil(6.022) + Math.floor(15.9994));
        System.out.println(Math.round(Math.PI) + Math.round(Math.E));
        System.out.println(Math.abs(Math.min(-3, -5)));
    }
}`,
  cards: [
    {
      id: 'l3_s3_flow',
      title: 'Parameters ➔ Return Value',
      badge: 'Math.abs(-42) ➔ 42',
      explanation:
        'دوال Math مش بتطبع حاجة لوحدها! لازم نخزن ناتجها في متغير أو نحطها جوه System.out.println(...).',
    },
    {
      id: 'l3_s3_types',
      title: 'الفرق بين double و int',
      badge: 'ceil / floor / pow / sqrt vs round',
      explanation:
        'ceil و floor و pow و sqrt بيرجعوا double (بـ .0)، أما Math.round فبترجع عدد صحيح بدون .0.',
    },
  ],
};

const L3_S3_KNOWLEDGE = [
  {
    id: 'l3_k_math_methods',
    title: 'دوال Math الأساسية',
    codeTag: 'abs, ceil, floor, round, min, max, pow, sqrt',
    summary: 'دوال رياضية جاهزة في الجافا ترجع قيمة رقمية ولا تطبع تلقائياً.',
  },
  {
    id: 'l3_k_math_constants',
    title: 'ثوابت Math',
    codeTag: 'Math.PI & Math.E',
    summary: 'ثوابت رياضية دقيقة جاهزة للاستخدام المباشر.',
  },
];

const L3_S3_OUTRO = [
  {
    speaker: 'mohamed',
    name: 'Eng. Mohamed',
    text: 'شغل عالي يا بشمهندسة {userName}! شاشة العناية المركزة والمختبر بقوا شغالين بدقة 100% والممرضة جورجينا بتشكرك جداً.',
  },
];

export default function L3Station3() {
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
    } else if (currentStep === 'lab_game' || currentStep === 'boss_ide') {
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
                👩‍⚕️ الممرضة جورجينا — مختبر الأجهزة الحيوية
              </span>
              <span className="font-mono text-xs font-bold text-[#F472B6]">Level 3 • Station 3</span>
            </div>

            <p className="text-xs leading-relaxed text-[#FFF5FA] sm:text-sm">
              يا بشمهندسة {displayName}، أجهزة العناية المركزة بتبعت معادلات خام، ومحتاجين نعايرها بدوال{' '}
              <code dir="ltr" className="font-mono text-[#FBCFE8]">Math</code>.
            </p>

            {/* Parameters -> Return Value Visual Flow */}
            <div className="coddy-glass-card space-y-2 p-3.5">
              <div className="text-xs font-extrabold text-[#F472B6]">
                كيف تعمل دوال Math؟ (Parameters ➔ Return Value)
              </div>
              <div dir="ltr" className="space-y-1.5 font-mono text-xs">
                <div className="flex flex-wrap items-center gap-2 rounded-lg bg-[#1E162B] px-3 py-1.5">
                  <span className="text-[#7DD3FC]">main</span>
                  <span className="text-[#F472B6]">➔ يرسل -42 إلى</span>
                  <span className="text-[#FFF5FA]">Math.abs(-42)</span>
                  <span className="text-[#34D399]">➔ يرجع 42</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 rounded-lg bg-[#1E162B] px-3 py-1.5">
                  <span className="text-[#7DD3FC]">main</span>
                  <span className="text-[#F472B6]">➔ يرسل 2.71 إلى</span>
                  <span className="text-[#FFF5FA]">Math.round(2.71)</span>
                  <span className="text-[#34D399]">➔ يرجع 3</span>
                </div>
              </div>
              <p className="text-[11px] text-[#FBBF24]">
                <CodeAwareText text="تنبيه: دوال Math لا تطبع شيئاً بنفسها؛ لازم نستخدمها جوه متغير أو System.out.println(...)." />
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setCurrentStep('lab_game')}
                className="coddy-btn-success cursor-pointer px-5 py-2 text-xs sm:text-sm"
              >
                يلا نعاير أجهزة المختبر →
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
            badge="Boss Challenge • Math Class"
            title="تقرير معايرة المختبر"
            guidelines={[
              'اطبعي ناتج Math.abs(-1.23) في السطر الأول (1.23).',
              'اطبعي ناتج Math.ceil(6.022) + Math.floor(15.9994) في السطر الثاني (22.0).',
              'اطبعي ناتج Math.round(Math.PI) + Math.round(Math.E) في السطر الثالث (6).',
              'اطبعي ناتج Math.abs(Math.min(-3, -5)) في السطر الرابع (5).',
            ]}
          />
        }
        leftPanel={
          <CoddyJavaIDE
            fileName="MathLabReport.java"
            initialCode={`public class MathLabReport {
    public static void main(String[] args) {
        
    }
}`}
            expectedClassName="MathLabReport"
            expectedOutput={`1.23\n22.0\n6\n5`}
            hints={[
              'استخدمي 4 أوامر System.out.println(...) متتالية.',
              'مثال لأول سطر: System.out.println(Math.abs(-1.23));',
            ]}
            successMessage="عاش يا بشمهندسة {userName}! تقرير معايرة المختبر مضبوط 100%!"
            nextButtonLabel="إنهاء المحطة 3"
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
          dialogues={L3_S3_OUTRO}
          onOpenCelebration={() => setCelebrationOpen(true)}
        />
        <KnowledgeCelebrationModal
          isOpen={celebrationOpen}
          pageId={303}
          pageTitle="المحطة 3: مختبر الأجهزة الحيوية"
          items={L3_S3_KNOWLEDGE}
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
          notesData={L3_S3_NOTES}
          onComplete={() => setCurrentStep('boss_ide')}
        />
      }
      leftPanel={
        <HospitalMathLabGame onComplete={() => setCurrentStep('boss_ide')} />
      }
    />
  );
}
