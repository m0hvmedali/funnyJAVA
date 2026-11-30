export const level2Scene2Data = {
  ticket: {
    id: '#002-P2',
    clientName: 'أستاذ طلعت بن عم طلعت',
    budget: '$1,500',
    title: 'المحطة 2: خناقة شباك التذاكر (++x مقابل x++)',
  },
  introDialogues: [
    {
      speaker: 'talaat',
      name: 'أستاذ طلعت',
      mentorState: 'thinking',
      monitorStatus: 'error',
      text: 'الحقيني يا بشمهندسة {userName}!! ركّبت ++ على ماكينة أرقام العملاء، فجأة الطابور اتخانق! مرة الماكينة بتدي العميل الرقم الجديد 6، ومرة تديله الرقم القديم 5! هي الماكينة اتلبست ولا إيه؟!',
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      mentorState: 'happy',
      monitorStatus: 'offline',
      text: 'لا اتلبست ولا حاجة يا أستاذ طلعت! السر كله في مين جه الأول: الـ ++ قبل الاسم (++x) ولا بعد الاسم (x++)؟ اقعدي مكان الموظف على شباك التذاكر يا بشمهندسة {userName} وجرّبي تشغّلي الماكينة بإيدك.. هتفهميها في ثانية!',
    },
  ],
  sideNoteCards: [
    {
      id: 'l2p2_card_rule',
      icon: '⚡',
      title: 'القاعدة السحرية (اقريها من الشمال لليمين!)',
      summary:
        'شوفي مين جه الأول في الكود: لو العلامة (++ / --) جت الأول يبقى غيّري الأول؛ لو اسم المتغير (x) جه الأول يبقى استخدمي القديم الأول!',
      examples: [
        { code: '++x / --x', meaning: 'العلامة الأول ← غيّر الأول' },
        { code: 'x++ / x--', meaning: 'الاسم الأول ← استخدم القديم الأول' },
      ],
    },
    {
      id: 'l2p2_card_pre',
      icon: '🏃‍♂️',
      title: 'PRE (قبل المتغير: ++x / --x) — غيّر ثم استخدم',
      summary:
        'الخطوة 1: غيّر قيمة x فوراً (+1 أو -1). الخطوة 2: ادّي القيمة الجديدة للعميل.',
      examples: [
        { code: 'int x = 5; int y = ++x;', meaning: 'x تبقى 6 و y تاخد 6' },
      ],
    },
    {
      id: 'l2p2_card_post',
      icon: '🎟️',
      title: 'POST (بعد المتغير: x++ / x--) — استخدم ثم غيّر',
      summary:
        'الخطوة 1: ادّي القيمة القديمة للعميل الأول. الخطوة 2: بعدها غيّر قيمة x.',
      examples: [
        { code: 'int x = 5; int y = x++;', meaning: 'y تاخد 5 القديمة، وبعدين x تبقى 6' },
      ],
    },
    {
      id: 'l2p2_card_table',
      icon: '📊',
      title: 'جدول الـ 4 حالات السريع (لما int x = 5;)',
      summary: 'احفظي الفكرة في لمحة واحدة:',
      examples: [
        { code: 'int y = ++x;', meaning: 'y = 6 ، x = 6' },
        { code: 'int y = x++;', meaning: 'y = 5 ، x = 6' },
        { code: 'int y = --x;', meaning: 'y = 4 ، x = 4' },
        { code: 'int y = x--;', meaning: 'y = 5 ، x = 4' },
      ],
    },
    {
      id: 'l2p2_card_standalone',
      icon: '😌',
      title: 'راحة بال (السطر لوحده)',
      summary:
        'لو x++; أو ++x; واقفة لوحدها في سطر (مفيش عميل ولا = ولا println) مفيش أي فرق بينهم خالص؛ الاتنين بيزوّدوا x وخلاص!',
      examples: [
        { code: 'x++;  ===  ++x;', meaning: 'في سطر لوحدها النتيجة واحدة' },
      ],
    },
  ],
  bossTask: {
    fileName: 'TicketMachine.java',
    title: 'تحدي الماكينة: TicketMachine.java',
    guidelines: [
      'زوّدي a الأول واطبعيها (Pre): System.out.println(++a); (تطبع 6).',
      'اطبعي a الأول وبعدين زوّديها (Post): System.out.println(a++); (تطبع 6 وتخلي a بـ 7).',
      'اطبعي قيمة a النهائية: System.out.println(a); (تطبع 7).',
    ],
    initialCode: `public class TicketMachine {
    public static void main(String[] args) {
        int a = 5;
        // اطبعي الـ 3 سطور المطلوبة هنا

    }
}`,
    expectedClassName: 'TicketMachine',
    expectedOutput: '6\n6\n7',
    requiredOperators: ['++a', 'a++'],
    hints: [
      'أول سطرين بالترتيب:\nSystem.out.println(++a);\nSystem.out.println(a++);',
      'السطر التالت يطبع a بعد ما زادت:\nSystem.out.println(a);',
    ],
    successMessage:
      'عاش يا بشمهندسة {userName}! الماكينة طبعت 6 ثم 6 ثم 7 والطابور كله بقى تمام (+100 XP).',
    nextButtonLabel: 'تسليم ماكينة التذاكر',
  },
  outroDialogues: [
    {
      speaker: 'talaat',
      name: 'أستاذ طلعت',
      text: 'عاش يا بشمهندسة {userName}! طابور البنك كله ماشي زي الساعة! استني بس أصب أرصدة الفوائد (double) جوه درج الفكة (int)... يا لهوي! السيستم ضرب أحمر ومش راضي يقبل!',
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      text: 'عشان بتحاول تفضي جردل كبير جوه كوباية صغيرة يا أستاذ طلعت! المحطة الجاية هنتعلم التحويل بين الأنواع (Type Casting)!',
    },
  ],
  knowledgeChecklist: [
    {
      id: 'l2p2_pre',
      codeTag: '++x / --x (Pre)',
      title: 'Pre: العلامة جت الأول',
      summary: 'العلامة جت الأول ← غيّر الرقم الأول وبعدين استخدم القيمة الجديدة.',
    },
    {
      id: 'l2p2_post',
      codeTag: 'x++ / x-- (Post)',
      title: 'Post: الاسم جه الأول',
      summary: 'الاسم جه الأول ← استخدم القيمة القديمة الأول وبعدين غيّر الرقم.',
    },
    {
      id: 'l2p2_standalone',
      codeTag: 'x++; === ++x;',
      title: 'في سطر لوحدها',
      summary: 'لو x++; أو ++x; واقفة لوحدها مفيش أي فرق بينهم.',
    },
    {
      id: 'l2p2_trace',
      codeTag: 'println(++a) / println(a++)',
      title: 'تتبع الطباعة',
      summary: 'لو a = 5، فـ println(++a) تطبع 6، و println(a++) تطبع 6 برضه بس تخلي a بعدها 7.',
    },
  ],
};
