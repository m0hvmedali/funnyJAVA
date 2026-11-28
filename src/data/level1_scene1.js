export const scene1Data = {
  ticket: {
    id: '#001',
    clientName: 'مدام هناء',
    clientRole: 'صاحبة مكتبة وكافيه هناء',
    budget: '$500',
    title: 'المشهد 1: تشغيل الموتور (Main.java)',
  },
  introDialogues: [
    {
      speaker: 'hana',
      name: 'مدام هناء',
      mentorState: 'idle',
      monitorStatus: 'offline',
      text: 'مساء الخير يا بشمهندس محمد.. أهلاً يا بشمهندسة {userName}! بصراحة أنا في ورطة؛ المكان بتاعي ضارب ترند والزباين هتهاجمني بكرة، والمبرمج اللي كان شغال معايا خد العربون ومشي وسابلي الكاشير ميت ومش بينطق!',
    },
    {
      speaker: 'hana',
      name: 'مدام هناء',
      mentorState: 'idle',
      monitorStatus: 'offline',
      text: 'العقد 500 دولار كاش، بس عايزة سيستم فواتير يشرّفني قدام الزباين وما فيهوش غلطة، ويشتغل على الويندوز والماك واللينكس.',
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      mentorState: 'happy',
      monitorStatus: 'offline',
      text: 'ما تشيليش هم يا مدام هناء، العقد ده بتاعنا.. صح يا بشمهندسة {userName}؟ هنمسك الكاشير ده سوا من الصفر، وأول حاجة هنعملها دلوقتي إننا ندّور الموتور ونخلّي الشاشة دي تنطق وتقولك أهلاً بيكي.',
    },
  ],
  notesData: {
    title: 'ملاحظات تشغيل أول برنامج جافا — من تحت الصفر',
    subtitle:
      'اقرئي البطاقات دي بهدوء يا بشمهندسة {userName} قبل ما نبدأ سُلّم التدريب الممتع.',
    referenceFileName: 'Main.java',
    referenceCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello World");
    }
}`,
    cards: [
      {
        id: 'what-is-code',
        title: 'يعني إيه كود؟',
        badge: 'Java',
        explanation:
          'الكود عبارة عن خطوات مكتوبة بالحرف للكمبيوتر زي وصفة الأكل بالظبط؛ الكمبيوتر بينفذ اللي مكتوب بالحرف، وإحنا بنكتب الوصفة دي بلغة Java.',
      },
      {
        id: 'public',
        title: 'كلمة public',
        badge: 'public',
        explanation:
          'زي يافطة "مفتوح" على المحل؛ معناها إن الباب مفتوح عشان الكمبيوتر (الـ JVM) يقدر يدخل ويشغل الكود من بره.',
      },
      {
        id: 'class-main',
        title: 'كلمة class Main',
        badge: 'class Main',
        explanation:
          'دي العلبة الكبيرة اللي شايلة الكود كله، ولازم اسم الكلاس Main يطابق اسم الملف Main.java بالحرف.',
      },
      {
        id: 'braces',
        title: 'الأقواس المعقوفة { }',
        badge: '{ }',
        explanation:
          'باب العلبة؛ القوس المفتوح { معناه بداية البلوك، والقوس المقفول } معناه نهاية البلوك.',
      },
      {
        id: 'static',
        title: 'كلمة static',
        badge: 'static',
        explanation:
          'بتخلي الكمبيوتر يشغّل الدالة فوراً من غير تجهيز إضافي أو ما يعمل نسخة (Object) من العلبة الأول.',
      },
      {
        id: 'void',
        title: 'كلمة void',
        badge: 'void',
        explanation:
          'معناها نفّذ الأوامر وخلاص ومش بترجع أي قيمة بعد ما تخلص.',
      },
      {
        id: 'main-method',
        title: 'دالة main(String[] args)',
        badge: 'main(String[] args)',
        explanation:
          'ده زرار البداية اللي الكمبيوتر بيدور عليه أول ما يشتغل، و String[] args لاستقبال بيانات من سطر الأوامر.',
      },
      {
        id: 'println',
        title: 'أمر الطباعة System.out.println',
        badge: 'System.out.println(...)',
        explanation:
          'أمر الطباعة على الشاشة؛ بيطبع الكلام اللي جوه علامتي التنصيص "..."، وبعد ما يطبع بينزل سطر جديد لوحده.',
      },
      {
        id: 'semicolon',
        title: 'الفاصلة المنقوطة ;',
        badge: ';',
        explanation:
          'زي النقطة في آخر الجملة؛ بتقول للكمبيوتر إن الأمر خلص هنا، ونسيانها يوقف الكود بـ Syntax Error فوراً.',
      },
      {
        id: 'case-sensitive',
        title: 'القاعدة الذهبية (Case Sensitive)',
        badge: 'System ≠ system',
        explanation:
          'جافا بتفرق جداً بين الحرف الكابيتال والحرف السمول؛ يعني System غير system، و Main غير main.',
      },
    ],
  },
  stage1Ghost: {
    title: 'المرحلة 1: الكتابة الشبحية (Main.java)',
    instruction:
      'امشي فوق الخط الشفاف يا بشمهندسة {userName} عشان إيدك تاخد على كتابة هيكل جافا بسرعة ومتعة!',
    guidelines: [
      'اكتبي الحروف الظاهرة قدامك بالترتيب — كل حرف صح هيطلع شرارة ونغمة.',
      'لما توصلي لآخر السطر اضغطي Enter وهننط المسافات البادئة لوحدنا.',
    ],
    targetCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello World");
    }
}`,
    successMessage: 'عاش يا بشمهندسة {userName}! إيدك بقت سريعة في كتابة Main.java (+30 XP)!',
    nextButtonLabel: 'الانتقال للمرحلة 2',
  },
  stage2Fill: {
    title: 'المرحلة 2: إكمال الكلمات السحرية',
    instruction:
      'كمّلي الـ 3 فراغات المضيئة في الكود بإيدك يا بشمهندسة {userName}.',
    guidelines: [
      'الفراغ الأول: أمر الطباعة println',
      'الفراغ الثاني: النص "Hello World" بين علامتي تنصيص',
      'الفراغ الثالث: الفاصلة المنقوطة ; في آخر السطر',
    ],
    segments: [
      { type: 'code', text: 'public class Main {\n    public static void main(String[] args) {\n        System.out.' },
      {
        type: 'blank',
        id: 'b1',
        answer: 'println',
        hint: 'أمر الطباعة اللي بينزل سطر جديد هو println (كلها حروف صغيرة).',
      },
      { type: 'code', text: '(' },
      {
        type: 'blank',
        id: 'b2',
        answer: '"Hello World"',
        hint: 'لازم علامتي التنصيص "..." حوالين Hello World.',
      },
      { type: 'code', text: ')' },
      {
        type: 'blank',
        id: 'b3',
        answer: ';',
        hint: 'الفاصلة المنقوطة ; بتقفل الأمر البرمجي.',
      },
      { type: 'code', text: '\n    }\n}' },
    ],
    successMessage: 'برافو يا {userName}! كملتي كل الكلمات السحرية بنجاح (+40 XP)!',
    nextButtonLabel: 'الانتقال لصيد الأخطاء',
  },
  stage3BugSmash: {
    title: 'المرحلة 3: صيد أخطاء المبرمج القديم (Cafe.java)',
    instruction:
      'المبرمج القديم ساب 3 غلطات بتنور بالأحمر في Cafe.java.. اضغطي على كل غلطة وصلّحيها بإيدك يا {userName}!',
    guidelines: [
      'راجعي تطابق اسم الكلاس مع اسم الملف Cafe.java.',
      'افتكري القاعدة الذهبية Case Sensitive في System.',
      'تأكدي من وجود الفاصلة المنقوطة ; في نهاية أمر الطباعة.',
    ],
    lines: [
      {
        id: 'l1',
        prefix: 'public class ',
        wrongText: 'cafe',
        correctText: 'Cafe',
        suffix: ' {',
        hint: 'اسم الملف Cafe.java، يبقى لازم أول حرف في Cafe يكون كبير!',
      },
      {
        id: 'l2',
        code: '    public static void main(String[] args) {',
      },
      {
        id: 'l3',
        prefix: '        ',
        wrongText: 'system',
        correctText: 'System',
        suffix: '.out.println("Hana Cafe Open!");',
        hint: 'جافا Case Sensitive: كلمة System لازم تبدأ بحرف S كبير.',
      },
      {
        id: 'l4',
        prefix: '        System.out.println("Ready")',
        wrongText: ' ',
        correctText: ';',
        suffix: '',
        hint: 'نسينا الفاصلة المنقوطة ; في آخر سطر الطباعة!',
      },
      {
        id: 'l5',
        code: '    }',
      },
      {
        id: 'l6',
        code: '}',
      },
    ],
    successMessage: 'ممتازة يا بشمهندسة {userName}! فجّرتي الـ 3 غلطات والكود بقى سليم (+50 XP)!',
    nextButtonLabel: 'التحدي النهائي (Boss Fight)',
  },
  stage4Boss: {
    fileName: 'Welcome.java',
    title: 'المرحلة 4 (Boss Fight): تسليم مدام هناء من الصفر',
    guidelines: [
      'المحرّر فاضي تماماً المرة دي — اكتبي برنامج Welcome.java كامل بإيدك!',
      'خلي اسم الكلاس Welcome يطابق اسم الملف Welcome.java.',
      'اطبعي الرسالة بالظبط: Welcome to Hana Cafe!',
    ],
    expectedClassName: 'Welcome',
    expectedOutput: 'Welcome to Hana Cafe!',
    hints: [
      'ابدئي بـ public class Welcome { وفي الآخر }.',
      'اكتبي دالة البداية: public static void main(String[] args) { ... }.',
      'جوه main اكتبي: System.out.println("Welcome to Hana Cafe!");.',
    ],
    successMessage:
      'بطلة يا بشمهندسة {userName}! كتبتي برنامج كامل من الصفر وشغّلتي كاشير مدام هناء (+100 XP)!',
    nextButtonLabel: 'تسليم الكاشير لمدام هناء',
  },
  outroDialogues: [
    {
      speaker: 'hana',
      name: 'مدام هناء',
      text: 'الله ينور عليكي يا بشمهندسة {userName}! الشاشة نورت وكتبت Welcome to Hana Cafe! كده الموتور دار 100%.',
    },
    {
      speaker: 'hana',
      name: 'مدام هناء',
      text: 'استني ثانية يا بشمهندسة.. أنا جربت أطبع أول ريسيت دلوقتي بس اتفاجئت إن اسم المحل والسعر والضريبة طلعوا كلهم لازقين في بعض في سطر واحد! الحقيني في الدرس التاني بسرعة عشان الزباين!',
    },
  ],
  knowledgeChecklist: [
    {
      id: 'p1_class',
      codeTag: 'public class Main',
      title: 'العلبة الكبيرة واسم الملف',
      summary: 'أي كود جافا لازم يتحط جوه class، واسمه لازم يطابق اسم الملف بالحرف.',
    },
    {
      id: 'p1_main',
      codeTag: 'public static void main(String[] args)',
      title: 'زرار البداية (Entry Point)',
      summary: 'أول مكان جافا بتدور عليه عشان تبدأ تشغّل أوامرك فوراً.',
    },
    {
      id: 'p1_braces',
      codeTag: '{ ... }',
      title: 'باب البلوك (الأقواس المعقوفة)',
      summary: 'بتحدد بداية ونهاية الكلاس والدالة، وأي قوس يتفتح لازم يتقفل.',
    },
    {
      id: 'p1_println',
      codeTag: 'System.out.println("...")',
      title: 'أمر الطباعة للشاشة',
      summary: 'بيطبع الكلام اللي بين علامتين التنصيص على الشاشة وينزل سطر جديد.',
    },
    {
      id: 'p1_semicolon',
      codeTag: ';',
      title: 'الفاصلة المنقوطة',
      summary: 'زي النقطة في آخر الجملة؛ بتقول لجافا إن الأمر خلص هنا.',
    },
    {
      id: 'p1_case',
      codeTag: 'Case Sensitive',
      title: 'فرق الكابيتال والسمول',
      summary: 'جافا دقيقة جداً في الحروف؛ System الكبيرة غير system الصغيرة خالص.',
    },
  ],
};
