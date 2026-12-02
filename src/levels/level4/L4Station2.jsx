import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import WorkspaceLayout from '../../components/layout/WorkspaceLayout';
import ConceptNotes from '../../components/ui/ConceptNotes';
import SuspectRankLadderGame from '../../components/ui/SuspectRankLadderGame';
import CoddyJavaIDE from '../../components/ui/CoddyJavaIDE';
import { GuidelinesPanel, OutroDialogue } from '../../components/ui/PageChrome';
import KnowledgeCelebrationModal from '../../components/ui/KnowledgeCelebrationModal';

const L4_S2_NOTES = {
  title: 'فرز المشتبهين: سلم if - else if - else وهياكل المسارات',
  subtitle:
    'يا بشمهندسة {userName}، نحتاج فرز درجة تطابق كل مشتبه بسلم التقديرات الخماسي (Slides 15–28).',
  referenceFileName: 'SuspectGrade.java',
  referenceCode: `import java.util.Scanner;

public class SuspectGrade {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int mark = input.nextInt();

        if (mark >= 90) {
            System.out.println("Your Grade is Excellent");
        } else if (mark >= 80) {
            System.out.println("Your Grade is Very Good");
        } else if (mark >= 70) {
            System.out.println("Your Grade is Good");
        } else if (mark >= 60) {
            System.out.println("Your Grade is Pass");
        } else {
            System.out.println("Your Grade is Fail");
        }
    }
}`,
  cards: [
    {
      id: 'l4_syntax_c',
      title: 'بنية Syntax (c) if - else if - else',
      badge: 'Positive / Negative / Zero',
      explanation:
        'مثال المحاضرة: if (x > 0) تطبع Positive، ثم else if (x < 0) تطبع Negative، ثم else تطبع Zero.',
    },
    {
      id: 'l4_path_structures',
      title: 'كم مسار سيتنفذ؟ (Slide 17)',
      badge: '1 path | 0 or 1 | 0, 1, or many',
      explanation:
        '1) if/else if/else: مسار واحد بالضبط (exactly 1 path). 2) if/else if/else if بدون else: صفر أو مسار واحد (0 or 1 path). 3) ثلاث جمل if منفصلة: صفر أو مسار أو عدة مسارات (independent tests).',
    },
    {
      id: 'l4_grading_ladder',
      title: 'سلم التقديرات الخماسي (Slides 24–26)',
      badge: '90 / 80 / 70 / 60 / else',
      explanation:
        'نبدأ بالشرط الأعلى (>= 90) ثم (>= 80) ثم (>= 70) ثم (>= 60) وأخيراً else لـ Fail حتى لا يلتقط شرط أوسع الدرجات الأعلى.',
    },
  ],
};

const L4_S2_KNOWLEDGE = [
  {
    id: 'l4_k_path_structures',
    title: 'هياكل المسارات الثلاثة (Path Structures)',
    codeTag: 'exactly 1 | 0 or 1 | 0, 1, or many',
    summary: 'وجود else يضمن تنفيذ مسار واحد بالضبط؛ غياب else قد ينفذ 0 أو 1؛ وتعدد if المستقلة قد ينفذ عدة مسارات.',
  },
  {
    id: 'l4_k_grading_ladder',
    title: 'سلم التقديرات الخماسي (if - else if - else)',
    codeTag: '>= 90 -> >= 80 -> >= 70 -> >= 60 -> else',
    summary: 'ترتيب الشروط من الأعلى للأقل يضمن تصنيفاً واحداً دقيقاً لكل درجة.',
  },
];

const L4_S2_OUTRO = [
  {
    speaker: 'mohamed',
    name: 'المحقق زين بيه',
    text: 'ملف مشتبه حصل على درجة تطابق 95 (Excellent)! ننتقل لغرفة الاستجواب لدمج الأدلة بالمعاملات المنطقية.',
  },
  {
    speaker: 'judy',
    name: 'بشمهندسة {userName}',
    text: 'تم اختبار سلم التقديرات الخماسي بنجاح على كل الدرجات (95 و 80 و 73 و 60 و 45)!',
  },
];

export default function L4Station2() {
  const userName = useGameStore((state) => state.userName);
  const currentStep = useGameStore((state) => state.currentStep);
  const setCurrentStep = useGameStore((state) => state.setCurrentStep);
  const setWorkspaceMode = useGameStore((state) => state.setWorkspaceMode);
  const setMonitorStatus = useGameStore((state) => state.setMonitorStatus);
  const setViewMode = useGameStore((state) => state.setViewMode);

  const [celebrationOpen, setCelebrationOpen] = useState(false);
  const [teaserAlertShown, setTeaserAlertShown] = useState(false);

  const displayName = userName.trim() || 'دودو';

  useEffect(() => {
    if (currentStep === 'intro') {
      setWorkspaceMode('wide');
    } else if (currentStep === 'classifier_game' || currentStep === 'boss_ide') {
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
                  ⚖️ المحقق زين بيه — مكتب فرز المشتبهين (Slides 15–28)
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-[#FBBF24]">Level 4 • Station 2</span>
            </div>

            <p className="text-xs leading-relaxed text-[#FFF5FA] sm:text-sm">
              ممتاز يا بشمهندسة {displayName}. الآن سنفرز المشتبهين باستخدام{' '}
              <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-[#FBBF24]">
                if - else if - else
              </code>{' '}
              لفحص القيم المتعددة دون تضارب.
            </p>

            {/* Visual Slide Cards */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              {/* Syntax (c): Positive / Negative / Zero */}
              <div className="coddy-glass-card p-3 border border-emerald-400/25">
                <div className="text-[11px] font-bold text-[#34D399]">
                  1. Syntax (c): مثال Positive / Negative / Zero
                </div>
                <pre
                  dir="ltr"
                  style={{ unicodeBidi: 'isolate' }}
                  className="mt-1 font-mono text-[11px] text-[#DFCFE8] leading-snug"
                >{`if (x > 0)      ➔ "Positive"
else if (x < 0) ➔ "Negative"
else            ➔ "Zero"`}</pre>
              </div>

              {/* Slide 17: Path Structures */}
              <div className="coddy-glass-card p-3 border border-amber-400/25">
                <div className="text-[11px] font-bold text-[#FBBF24]">
                  2. كم مسار سيتنفذ؟ (Slide 17)
                </div>
                <ul className="mt-1 space-y-1 text-[11px] text-[#DFCFE8]">
                  <li>
                    • <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-emerald-300">if / else if / else</code> ➔{' '}
                    <span className="text-emerald-300 font-bold">exactly 1 path</span>
                  </li>
                  <li>
                    • <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-sky-300">if / else if / else if</code> (بدون else) ➔{' '}
                    <span className="text-sky-300 font-bold">0 or 1 path</span>
                  </li>
                  <li>
                    • 3 جمل <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-rose-300">if</code> منفصلة ➔{' '}
                    <span className="text-rose-300 font-bold">0, 1, or many paths</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setCurrentStep('classifier_game')}
                className="coddy-btn-success cursor-pointer px-5 py-2 text-xs sm:text-sm"
              >
                ابدئي مهام مكتب فرز الأدلة →
              </button>
            </div>
          </div>
        </div>
      </WorkspaceLayout>
    );
  }

  if (currentStep === 'classifier_game') {
    return (
      <WorkspaceLayout
        rightPanel={
          <ConceptNotes
            notesData={L4_S2_NOTES}
            onComplete={() => setCurrentStep('boss_ide')}
          />
        }
        leftPanel={
          <SuspectRankLadderGame onComplete={() => setCurrentStep('boss_ide')} />
        }
      />
    );
  }

  if (currentStep === 'boss_ide') {
    return (
      <WorkspaceLayout
        rightPanel={
          <div className="space-y-3">
            <GuidelinesPanel
              badge="Boss Challenge • Grading Ladder"
              title="تقييم خطورة المشتبهين (SuspectGrade.java)"
              guidelines={[
                'اقرئي المتغير int mark = input.nextInt(); باستخدام Scanner.',
                'mark >= 90 ➔ اطبعي "Your Grade is Excellent"',
                'else if (mark >= 80) ➔ اطبعي "Your Grade is Very Good"',
                'else if (mark >= 70) ➔ اطبعي "Your Grade is Good"',
                'else if (mark >= 60) ➔ اطبعي "Your Grade is Pass"',
                'else ➔ اطبعي "Your Grade is Fail"',
              ]}
            />

            {teaserAlertShown && (
              <div className="coddy-mirror-panel p-4 rounded-2xl border border-amber-400/50 bg-amber-950/25 space-y-2">
                <div className="flex items-center gap-2 text-amber-300 font-extrabold text-xs">
                  <span className="animate-pulse">🚨</span>
                  <span>بلاغ عاجل من المحقق زين بيه</span>
                </div>
                <p className="text-xs text-white/90 leading-relaxed">
                  ملف مشتبه حصل على درجة تطابق <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-amber-300">95 (Excellent)</span>! ننتقل لغرفة الاستجواب لدمج الأدلة بالمعاملات المنطقية.
                </p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setCurrentStep('outro')}
                    className="coddy-btn-success px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    متابعة التقرير ←
                  </button>
                </div>
              </div>
            )}
          </div>
        }
        leftPanel={
          <CoddyJavaIDE
            fileName="SuspectGrade.java"
            initialCode={`import java.util.Scanner;

public class SuspectGrade {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int mark = input.nextInt();
        // اكتبي سلم التقديرات الخماسي (90 / 80 / 70 / 60 / else) هنا
        
    }
}`}
            expectedClassName="SuspectGrade"
            expectedOutput="Your Grade is Excellent"
            mockInputs={['95']}
            testCases={[
              { mockInputs: ['95'], expectedOutput: 'Your Grade is Excellent' },
              { mockInputs: ['80'], expectedOutput: 'Your Grade is Very Good' },
              { mockInputs: ['73'], expectedOutput: 'Your Grade is Good' },
              { mockInputs: ['60'], expectedOutput: 'Your Grade is Pass' },
              { mockInputs: ['45'], expectedOutput: 'Your Grade is Fail' },
            ]}
            hints={[
              'ابدئي بالشرط الأكبر: if (mark >= 90) { System.out.println("Your Grade is Excellent"); }',
              'أكملي بـ else if (mark >= 80) لـ Very Good، و >= 70 لـ Good، و >= 60 لـ Pass، و else لـ Fail.',
            ]}
            successMessage="عاش يا بشمهندسة {userName}! نجح سلم التقديرات في كل الحالات (95, 80, 73, 60, 45)!"
            nextButtonLabel="تسجيل نتيجة الفرز"
            onComplete={() => setTeaserAlertShown(true)}
          />
        }
      />
    );
  }

  return (
    <>
      <OutroDialogue
        dialogues={L4_S2_OUTRO}
        onOpenCelebration={() => setCelebrationOpen(true)}
      />
      <KnowledgeCelebrationModal
        isOpen={celebrationOpen}
        pageId={402}
        pageTitle="المحطة 2: فرز المشتبهين (if - else if - else, Path Structures & Grading Ladder)"
        items={L4_S2_KNOWLEDGE}
        onFinish={() => {
          setCelebrationOpen(false);
          setViewMode('map');
        }}
      />
    </>
  );
}
