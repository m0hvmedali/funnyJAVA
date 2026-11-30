export const level2Scene3Data = {
  ticket: {
    id: '#002-P3',
    clientName: 'أستاذ طلعت بن عم طلعت',
    budget: '$1,500',
    title: 'المحطة 3: خزنة الكوباية والجردل (Type Casting)',
  },
  introDialogues: [
    {
      speaker: 'talaat',
      name: 'أستاذ طلعت',
      mentorState: 'thinking',
      monitorStatus: 'error',
      text: 'الحقيني يا بشمهندسة {userName}! حاولت أنقل أرصدة الفوائد (double فيها قروش) جوه درج الفكة (int)، فالسيستم ضرب أحمر ومش راضي يقبل! مع إني لما عملت العكس عدّت عادي!',
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      mentorState: 'happy',
      monitorStatus: 'offline',
      text: 'تخيّل عندك كوباية صغيرة (int) وجردل كبير (double) يا أستاذ طلعت! لو صبّيت من الصغير في الكبير بتعدي أوتوماتيك، لكن من الكبير للصغير لازم تمضي إقرار (int) وتستحمل إن القروش هتتقص! يلا يا بشمهندسة نلعب في خزنة الصبّ وهتشوفي السحر بعينك!',
    },
  ],
  sideNoteCards: [
    {
      id: 'l2p3_card_widening',
      icon: '🫗',
      title: 'التوسيع التلقائي (Widening — من صغير لكبير)',
      summary:
        'زي ما تصبّي من كوباية int في جردل double ← بيحصل أوتوماتيك بدون كود إضافي وبدون خسارة.',
      codeLines: [
        { code: 'int i = 7; double d = i;', note: 'الناتج = 7.0 أوتوماتيك' },
        { code: 'byte → short/char → int → long → float → double', note: 'السلم الآمن' },
      ],
    },
    {
      id: 'l2p3_card_narrowing',
      icon: '✂️',
      title: 'التضييق الإجباري (Narrowing — من كبير لصغير)',
      summary:
        'من double لـ int لازم تكتبي (int) بإيدك قبل الرقم وإلا السيستم يدي Error فوراً!',
      codeLines: [
        { code: 'int x = (int) 9.99;', note: 'إقرار المقص الإجباري' },
      ],
    },
    {
      id: 'l2p3_card_truncation',
      icon: '✂️',
      title: 'مقص القروش (Truncation — قص مش تقريب!)',
      summary:
        '(int) بيقص الكسر ويرميه باتجاه الصفر، مش بيقرّب لأقرب رقم صحيح!',
      codeLines: [
        { code: '(int) 9.99', note: 'تبقى 9 (مش 10!)' },
        { code: '(int) -4.9', note: 'تبقى -4 (اتجاه الصفر)' },
      ],
    },
    {
      id: 'l2p3_card_precedence',
      icon: '⚡',
      title: 'فخ الأولوية (لازق في رقم ولا في قوس؟)',
      summary:
        'خلي عينك على مكان (double): لو لازق في 5 بيحوّلها الأول، لو قبل قوس (5 / 2) القوس بيتحسب الأول!',
      codeLines: [
        { code: '(double) 5 / 2', note: '5.0 / 2 = 2.5' },
        { code: '(double) (5 / 2)', note: '(2) ثم تحويل = 2.0' },
      ],
    },
    {
      id: 'l2p3_card_autocast',
      icon: '✨',
      title: 'سحر += التلقائي (Auto-Cast)',
      summary:
        'اختصارات += بتقص الكسر لوحدها أوتوماتيك، لكن = العادية من غير (int) بتضرب Error!',
      codeLines: [
        { code: 'int x = 5; x += 2.5;', note: 'شغالة! x = 7' },
        { code: 'x = x + 2.5;', note: 'Compile Error!' },
      ],
    },
  ],
  bossTask: {
    fileName: 'VaultConverter.java',
    title: 'تحدي خزنة الذهب: VaultConverter.java',
    guidelines: [
      'قصّي الكسر من vaultBalance واحفظيه في متغير صحيح whole:\nint whole = (int) vaultBalance;',
      'احسبي قسمة a على 2 بدقة عشرية باستخدام (double):\ndouble half = (double) a / 2;',
      'اطبعي whole ثم half في سطرين بالترتيب (9 ثم 2.5):\nSystem.out.println(whole);\nSystem.out.println(half);',
    ],
    initialCode: `public class VaultConverter {
    public static void main(String[] args) {
        double vaultBalance = 9.99;
        int a = 5;
        // اكتبي الـ 3 سطور المطلوبة هنا

    }
}`,
    expectedClassName: 'VaultConverter',
    expectedOutput: '9\n2.5',
    requiredOperators: ['(int)', '(double)'],
    hints: [
      'أول سطرين بالترتيب:\nint whole = (int) vaultBalance;\ndouble half = (double) a / 2;',
      'وبعدها اطبعي المتغيرين في سطرين:\nSystem.out.println(whole);\nSystem.out.println(half);',
    ],
    successMessage:
      'عاش يا بشمهندسة {userName}! الكسر اتقص لـ 9 والقسمة طلعت 2.5 بدقة (+100 XP).',
    nextButtonLabel: 'تسليم خزنة الذهب',
  },
  outroDialogues: [
    {
      speaker: 'talaat',
      name: 'أستاذ طلعت',
      text: "يا سلام عليكي يا بشمهندسة {userName}! الخزنة والقروش اتظبطوا 100%! بس في مصيبة أخيرة.. باب الخزنة الرئيسي قفل وطالب شفرة حروف 'A' و 'a'، ولوحة المفاتيح مش بتكتب غير أرقام 65 و 97!",
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      text: 'ده سر برج الـ ASCII يا أستاذ طلعت! في المحطة الجاية هنركب أسانسير الحروف ونفك الشفرة في ثواني!',
    },
  ],
  knowledgeChecklist: [
    {
      id: 'l2p3_widening',
      codeTag: 'int → double',
      title: 'Widening (توسيع تلقائي)',
      summary: 'من نوع صغير لكبير (int ← double) بيحصل أوتوماتيك بدون خسارة.',
    },
    {
      id: 'l2p3_narrowing',
      codeTag: '(int) doubleVal',
      title: 'Narrowing (تضييق إجباري)',
      summary: 'من كبير لصغير (double ← int) لازم نكتب (int) بإيدنا.',
    },
    {
      id: 'l2p3_truncation',
      codeTag: '(int) 9.99 = 9',
      title: 'Truncation (قص مش تقريب)',
      summary: '(int) 9.99 تبقى 9، و (int) -4.9 تبقى -4.',
    },
    {
      id: 'l2p3_precedence',
      codeTag: '(double) 5 / 2',
      title: 'أولوية الـ Cast',
      summary: '(double) 5 / 2 تطلع 2.5، لكن (double) (5 / 2) تطلع 2.0.',
    },
  ],
};
