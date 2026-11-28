export const scene3Data = {
  ticket: {
    id: '#001-P3',
    clientName: 'مدام هناء',
    budget: '$500',
    title: 'الدرس 3: تنظيف عك المبرمج (قواعد التسمية Identifiers)',
  },
  introDialogues: [
    {
      speaker: 'hana',
      name: 'مدام هناء',
      mentorState: 'idle',
      monitorStatus: 'error',
      text: 'الريسيت بقى تحفة يا بشمهندسة {userName}! بس أول ما فتحت ملفات الكاشير اللي سابها المبرمج الهربان لقيت الدنيا كلها أحمر في أحمر.. مسمّي الحاجات أسماء عجيبة زي 49ers و side-swipe والكمبيوتر مش راضي يقبلها!',
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      mentorState: 'happy',
      monitorStatus: 'offline',
      text: 'ده عادي من مبرمج مش فاهم أساسيات الجافا! بصي يا بشمهندسة {userName}.. أي حاجة بنعملها في البرنامج (زي اسم ملف، كلاس، أو صندوق بيانات) بنسميها Identifier، وجافا حاطة 4 قوانين واضحة جداً للتسمية؛ لو عرفناهم هننضف المشروع كله في دقايق!',
    },
  ],
  notesData: {
    title: 'قواعد التسمية في جافا (Identifiers) — زي أسماء البرطمانات في الكافيه',
    subtitle:
      'عشان تكتبي أي اسم صح في جافا ومفيش غلطة توقف الكود، احفظي الـ 4 قوانين والـ 3 أعراف دول يا بشمهندسة {userName}.',
    referenceFileName: 'NamingRules.java',
    referenceCode: `// PascalCase للكلاس
public class BankAccount {
    // UPPER_SNAKE_CASE للثوابت
    static final int ANSWER_IS_42 = 42;

    public static void main(String[] args) {
        // camelCase للمتغيرات
        int student2Age = 20;
        String _myName = "Hana";
        double $bling$ = 99.5;
    }
}`,
    comparisonTable: [
      { legal: '_myName', illegal: 'me+u', reason: 'الشرطة _ مسموحة، لكن علامة + ممنوعة.' },
      { legal: 'student2Age', illegal: '49ers', reason: 'الرقم مسموح في النص، لكن ممنوع في الأول.' },
      { legal: 'sideSwipe', illegal: 'side-swipe', reason: 'علامة - جافا بتفتكرها علامة طرح!' },
      { legal: 'TheCure', illegal: "Ph.D's", reason: 'النقطة . وعلامة \' ممنوعين في الأسماء.' },
      { legal: 'voidCount', illegal: 'void', reason: 'void كلمة محجوزة ملك لغة جافا.' },
    ],
    cards: [
      {
        id: 'what-is-identifier',
        title: 'يعني إيه Identifier؟',
        badge: 'Identifier',
        explanation:
          'أي اسم بنختاره بإيدنا لأي حاجة جوه البرنامج (زي اسم برطمان السكر في الكافيه: اسم كلاس، أو متغير، أو دالة) عشان الكمبيوتر يعرف يناديها بيه.',
      },
      {
        id: 'rule-1-start',
        title: 'القانون 1 — البداية المسموحة',
        badge: 'a-z, A-Z, _, $',
        explanation:
          'أي اسم لازم يبدأ بحرف إنجليزي (كبير أو صغير) أو شرطة سفلية _ أو علامة الدولار $ (وبعد أول حرف مسموح بالأرقام عادي زي student2Age).',
      },
      {
        id: 'rule-2-digit',
        title: 'القانون 2 — ممنوع يبدأ برقم أبداً',
        badge: '49ers ❌ | ANSWER_IS_42 ✅',
        explanation:
          'اسم زي 49ers يوقف الكود فوراً عشان بدأ برقم، لكن الرقم في النص أو الآخر زي ANSWER_IS_42 مقبول 100%.',
      },
      {
        id: 'rule-3-special',
        title: 'القانون 3 — ممنوع المسافات والرموز الخاصة',
        badge: 'NO + - . \' @ #',
        explanation:
          'ممنوع أي مسافة أو علامات زي + أو - أو . أو \' أو @ أو # (عشان جافا بتفتكر - علامة طرح مثلاً في side-swipe).',
      },
      {
        id: 'rule-4-keywords',
        title: 'القانون 4 — ممنوع الكلمات المحجوزة (Keywords)',
        badge: 'public, void, class, int',
        explanation:
          'في كلمات ملك لغة جافا نفسها زي public و static و void و class و int؛ ممنوع نسرقها ونسمي بيها حاجاتنا!',
      },
      {
        id: 'conventions',
        title: 'أسلوب المحترفين (Conventions)',
        badge: 'PascalCase | camelCase | UPPER_SNAKE',
        explanation:
          'رغم إن اسم زي $bling$ مسموح قانونياً، المبرمجين الشاطرين بيمشوا على 3 أعراف: PascalCase لأسماء الكلاسات (BankAccount)، و camelCase للمتغيرات والدوال (firstName)، و UPPER_SNAKE_CASE للثوابت (ANSWER_IS_42).',
      },
    ],
  },
  stage1Sorter: {
    title: 'المرحلة 1: فرز أسماء المبرمج الهربان',
    instruction:
      'افرزي الـ 10 أسماء دول بسرعة يا بشمهندسة {userName}: مين قانوني ومين ممنوع؟',
    guidelines: [
      'ابدئي بسؤال نفسك: هل بدأ بحرف أو _ أو $؟',
      'هل فيه مسافة أو علامة خاصة زي + أو - أو . أو \'؟',
      'هل هو كلمة محجوزة في جافا زي void أو int؟',
    ],
    items: [
      {
        id: 's1',
        name: '_myName',
        isLegal: true,
        reason: 'قانوني 100%! بدأ بالشرطة السفلية _ وبعدها حروف إنجليزية.',
      },
      {
        id: 's2',
        name: '49ers',
        isLegal: false,
        reason: 'ممنوع! كسر القانون 2 لأنه بدأ برقم (4).',
      },
      {
        id: 's3',
        name: 'TheCure',
        isLegal: true,
        reason: 'قانوني ومكتوب بأسلوب PascalCase الجميل!',
      },
      {
        id: 's4',
        name: 'me+u',
        isLegal: false,
        reason: 'ممنوع! كسر القانون 3 لأنه يحتوي على علامة +.',
      },
      {
        id: 's5',
        name: 'ANSWER_IS_42',
        isLegal: true,
        reason: 'قانوني! الرقم في الآخر مسموح، ومكتوب بأسلوب UPPER_SNAKE_CASE.',
      },
      {
        id: 's6',
        name: 'side-swipe',
        isLegal: false,
        reason: 'ممنوع! علامة - معناها طرح في جافا ومش مسموحة في الأسماء.',
      },
      {
        id: 's7',
        name: '$bling$',
        isLegal: true,
        reason: 'قانوني رسمياً لأن علامة $ مسموحة (بس مش أفضل اختيار في الشغل الحقيقي).',
      },
      {
        id: 's8',
        name: "Ph.D's",
        isLegal: false,
        reason: 'ممنوع! فيه نقطة . وعلامة \' والاتنين ممنوعين في التسمية.',
      },
      {
        id: 's9',
        name: 'student2Age',
        isLegal: true,
        reason: 'قانوني! بدأ بحرف والرقم جه في النص، ومكتوب بـ camelCase.',
      },
      {
        id: 's10',
        name: 'void',
        isLegal: false,
        reason: 'ممنوع! void كلمة محجوزة ملك لغة جافا نفسها.',
      },
    ],
    successMessage: 'عاش يا بشمهندسة {userName}! فرزتي الـ 10 أسماء بدقة 100% (+35 XP)!',
    nextButtonLabel: 'الانتقال للمرحلة 2',
  },
  stage2Ghost: {
    title: 'المرحلة 2: كتابة أسماء احترافية (CafeProfile.java)',
    instruction:
      'تعودي على كتابة _ و $ و camelCase و UPPER_SNAKE_CASE بإيدك يا بشمهندسة {userName}.',
    guidelines: [
      'لاحظي طريقة كتابة _cupsCount و $totalPrice و MAX_ORDER و clientName.',
      'اضغطي Enter في نهاية كل سطر للانتقال تلقائياً.',
    ],
    targetCode: `public class CafeProfile {
    public static void main(String[] args) {
        int _cupsCount = 20;
        double $totalPrice = 99.5;
        final int MAX_ORDER = 42;
        String clientName = "Hana";
    }
}`,
    successMessage: 'إيدك خدت على أعراف التسمية الاحترافية يا {userName} (+35 XP)!',
    nextButtonLabel: 'الانتقال لصيد الأخطاء',
  },
  stage3BugSmash: {
    title: 'المرحلة 3: تنظيف ملف BrokenNames.java',
    instruction:
      'المبرمج الهربان ساب 4 أسماء ممنوعة بتنور بالأحمر.. اضغطي على كل اسم وصلّحيه يا {userName}!',
    guidelines: [
      'بدّلي 49ers بـ order49.',
      'بدّلي side-swipe بـ sideSwipe.',
      'بدّلي me+u بـ meAndU.',
      'بدّلي void (اسم المتغير) بـ voidCount.',
    ],
    lines: [
      { id: 'n1', code: 'public class BrokenNames {' },
      { id: 'n2', code: '    public static void main(String[] args) {' },
      {
        id: 'n3',
        prefix: '        int ',
        wrongText: '49ers',
        correctText: 'order49',
        suffix: ' = 49;',
        hint: 'ممنوع الاسم يبدأ برقم! اكتبـي order49 بدل 49ers.',
      },
      {
        id: 'n4',
        prefix: '        int ',
        wrongText: 'side-swipe',
        correctText: 'sideSwipe',
        suffix: ' = 10;',
        hint: 'شيلي علامة - واكتبيها بـ camelCase: sideSwipe.',
      },
      {
        id: 'n5',
        prefix: '        String ',
        wrongText: 'me+u',
        correctText: 'meAndU',
        suffix: ' = "Team";',
        hint: 'علامة + ممنوعة! اكتبي meAndU.',
      },
      {
        id: 'n6',
        prefix: '        int ',
        wrongText: 'void',
        correctText: 'voidCount',
        suffix: ' = 5;',
        hint: 'void كلمة محجوزة في جافا! اكتبي voidCount.',
      },
      { id: 'n7', code: '    }' },
      { id: 'n8', code: '}' },
    ],
    successMessage: 'نضّفتي الملف من كل العك يا بشمهندسة {userName} (+50 XP)!',
    nextButtonLabel: 'التحدي النهائي (HanaStaff.java)',
  },
  stage4Boss: {
    fileName: 'HanaStaff.java',
    title: 'المرحلة 4 (Boss Fight): كتابة HanaStaff.java من الصفر',
    guidelines: [
      'اكتبي كلاس باسم HanaStaff (بأسلوب PascalCase يطابق اسم الملف HanaStaff.java).',
      'المتغير هو صندوق بيانات له نوع واسم: عرّفي متغير int بأسلوب camelCase (مثلاً: int tablesCount = 10;).',
      'عرّفي متغير String بأسلوب camelCase (مثلاً: String cafeOwner = "Hana";).',
      'اطبعي في النهاية بالظبط: Names are Clean!',
    ],
    expectedClassName: 'HanaStaff',
    expectedOutput: 'Names are Clean!',
    requiredDeclarations: [{ type: 'int' }, { type: 'String' }],
    hints: [
      'ابدئي بـ public class HanaStaff { وجواها public static void main(String[] args) {.',
      'عرّفي الصندوقين جوه main: int tablesCount = 10; و String cafeOwner = "Hana";.',
      'في الآخر اطبعي: System.out.println("Names are Clean!");.',
    ],
    successMessage:
      'عاش يا بشمهندسة {userName}! كود نظيف بأسماء احترافية 100% (+100 XP)!',
    nextButtonLabel: 'تسليم الكود النظيف لمدام هناء',
  },
  outroDialogues: [
    {
      speaker: 'hana',
      name: 'مدام هناء',
      text: 'يا سلام عليكي يا بشمهندسة {userName}! الملفات كلها نضفت وبقت تقرأ زي الكتاب المفتوح من غير ولا خطأ أحمر!',
    },
    {
      speaker: 'hana',
      name: 'مدام هناء',
      text: 'بس عندي طلب صغير قبل ما نمشي: عايزة أكتب ملاحظات بالعربي أو الإنجليزي للموظفين جوه الكود، وكمان عايزة أوقف سطر الخصم مؤقتاً من غير ما أمسحه.. بس خايفة الملاحظات الكتير دي تتقّل الكاشير وتبطّأه! نعمل إيه؟',
    },
  ],
  knowledgeChecklist: [
    {
      id: 'p3_id_def',
      codeTag: 'Identifier',
      title: 'معنى الـ Identifier',
      summary: 'الاسم اللي بنختاره بإيدنا للكلاس أو المتغير أو الدالة.',
    },
    {
      id: 'p3_id_start',
      codeTag: 'a-z, A-Z, _, $',
      title: 'البداية الوحيدة المسموحة',
      summary: 'أي اسم في جافا لازم يبدأ بحرف إنجليزي أو _ أو $.',
    },
    {
      id: 'p3_id_nodigit',
      codeTag: '49ers ❌ | student2Age ✅',
      title: 'ممنوع يبدأ برقم',
      summary: 'الأرقام ممنوعة في أول الاسم، لكن مسموحة في النص أو الآخر.',
    },
    {
      id: 'p3_id_nospecial',
      codeTag: 'NO + - . \'',
      title: 'ممنوع المسافات والرموز',
      summary: 'أي مسافة أو رمز خاص زي + أو - أو . بيعمل خطأ فوراً.',
    },
    {
      id: 'p3_id_nokeyword',
      codeTag: 'class, void, int',
      title: 'ممنوع الكلمات المحجوزة',
      summary: 'الكلمات اللي ملك لغة جافا مينفعش نستخدمها كأسماء لينا.',
    },
    {
      id: 'p3_id_conventions',
      codeTag: 'PascalCase & camelCase',
      title: 'أسلوب المحترفين',
      summary: 'PascalCase للكلاسات و camelCase للمتغيرات عشان الكود يبقى واضح.',
    },
  ],
};
