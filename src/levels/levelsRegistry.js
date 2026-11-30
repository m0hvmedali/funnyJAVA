export const LEVELS_REGISTRY = [
  {
    id: 1,
    title: 'كافيه طنط هناء',
    shortName: 'Java Basics',
    topic: 'Java Basics',
    modelUrl: '/models/lvl1.glb',
    status: 'completed',
    unlocked: true,
    biome: 'cafe',
    story:
      '«طنط هناء محتاسة في حسابات الكافيه والمينيو! ساعديها ترتّب الطلبات والأسعار بأساسيات الجافا والمتغيرات.»',
    subtitle: 'Hana Cafe System ($500)',
    pages: [
      {
        id: 1,
        title: 'Lesson 1: Main.java & Hello World',
        description: 'تعالي نشغل أول برنامج Java من الصفر ونطبع رسالة على الشاشة.',
        implemented: true,
      },
      {
        id: 2,
        title: 'Lesson 2: print & Escape Sequences',
        description: 'نتحكم في السطور والمسافات وننسق الفواتير برموز الهروب.',
        implemented: true,
      },
      {
        id: 3,
        title: 'Lesson 3: Identifiers & Naming Rules',
        description: 'قواعد تسمية الكلاسات والمتغيرات في Java وأسلوب الكتابة الصح.',
        implemented: true,
      },
      {
        id: 4,
        title: 'Lesson 4: Comments',
        description: 'إزاي نكتب ملاحظات في الكود أو نعطّل سطور مؤقتاً من غير ما نمسحها.',
        implemented: true,
      },
      {
        id: 5,
        title: 'Lesson 5: Variables & Data Types',
        description: 'حفظ البيانات في متغيرات بأنواع مختلفة وتعديل قيمتها وطباعتها.',
        implemented: true,
      },
      {
        id: 6,
        title: 'Lesson 6: Basic Math Operators',
        description: 'العمليات الحسابية الأربع (+ و - و * و /) في Java.',
        implemented: true,
      },
      {
        id: 8,
        title: 'Lesson 7: String Concatenation',
        description: 'دمج النصوص والمتغيرات بعلامة + وإضافة مسافة " " بينهم.',
        implemented: true,
      },
    ],
  },
  {
    id: 2,
    title: 'بنك طلعت بن عم طلعت',
    shortName: 'Bank Logic',
    topic: 'Shortcuts, Casting & ASCII',
    modelUrl: '/models/lvl2.glb',
    status: 'inProgress',
    unlocked: true,
    biome: 'bank',
    story:
      '«الساعة 2 الفجر ولجنة التفتيش جاية الصبح! انقذي أستاذ طلعت باختصارات الكود وخزنة القروش وبرج الـ ASCII.»',
    subtitle: 'Bank Elevator, ++/-- & +=',
    pages: [
      {
        id: 201,
        title: 'المحطة 1: أسانسير البنك ومحفظة طلعت (++/-- و +=)',
        description:
          'اختصارات الزيادة والنقصان ++/-- ومحفظة += -= *= /= %= وسر الأقواس على اليمين.',
        implemented: true,
      },
      {
        id: 202,
        title: 'المحطة 2: خناقة شباك التذاكر (++x مقابل x++)',
        description:
          'الفرق بين Pre و Post (++x و x++ و --x و x--) ومن اللي بيتنفذ الأول على الشباك.',
        implemented: true,
      },
      {
        id: 203,
        title: 'المحطة 3: خزنة الكوباية والجردل (Type Casting)',
        description:
          'التوسيع التلقائي Widening والتضييق الإجباري Narrowing ومقص القروش وأولوية الـ Cast.',
        implemented: true,
      },
      {
        id: 204,
        title: 'المحطة 4: أسانسير برج الـ ASCII السري (char & ASCII)',
        description:
          'التعامل مع الحروف char وأرقام الـ ASCII وكارت التحويل (char) وحيل ±32 و - \'0\'.',
        implemented: true,
      },
    ],
  },
  {
    id: 3,
    title: 'ملايكة الرحمة',
    shortName: 'Scanner & Math',
    topic: 'Scanner & Math Class',
    modelUrl: '/models/lvl3.glb',
    status: 'inProgress',
    unlocked: true,
    biome: 'hospital',
    story:
      '«شيفت طوارئ في المستشفى! الممرضات محتاجين سيستم ذكي يستقبل بيانات المرضى ويحسب الجرعات بدقة بالـ Scanner والـ Math.»',
    subtitle: 'Smart Hospital Simulator (Scanner & Math)',
    pages: [
      {
        id: 301,
        title: 'المحطة 1: توصيل لوحة المفاتيح وبطاقة الطاقم (import, new Object & Scanner)',
        description:
          'استدعاء مكتبة Scanner، إنشاء أوبجكت جديد، وقراءة الاسم والحرف والعمر والراتب.',
        implemented: true,
      },
      {
        id: 302,
        title: 'المحطة 2: تجهيز الأقسام ومنحدر الإسعاف (nextInt, nextDouble & Hypotenuse)',
        description:
          'قراءة الأرقام الصحيحة والعشرية وحساب وتر مهبط الإسعاف بدوال Math.sqrt و Math.pow.',
        implemented: true,
      },
      {
        id: 303,
        title: 'المحطة 3: مختبر الأجهزة الحيوية (Math Class)',
        description:
          'معايرة شاشة العناية المركزة بدوال abs, ceil, floor, round, min, max, pow, sqrt.',
        implemented: true,
      },
      {
        id: 304,
        title: 'المحطة 4: صيدلية الجرعات (Type Casting)',
        description:
          'ضبط الجرعات الدقيقة بـ (double) وحذف الكسور بـ (int) وتكامل Scanner و Math.',
        implemented: true,
      },
    ],
  },
  {
    id: 4,
    title: 'زين بيه قبض على أخوه.. زين بيه طبّق العدل',
    shortName: 'If Statements',
    topic: 'If Statements',
    modelUrl: '/models/lvl4.glb',
    status: 'locked',
    unlocked: false,
    biome: 'justice',
    story:
      '«قضية غامضة ومفيش واسطة! البسي بدلة المحقق مع زين بيه وطبّقي القانون والقرارات الحاسمة بالـ If Conditions.»',
    subtitle: 'If Conditions & Decisions',
    pages: [],
  },
  {
    id: 5,
    title: 'الخواجة',
    shortName: 'Switch',
    topic: 'Switch Statement',
    modelUrl: '/models/lvl5.glb',
    status: 'locked',
    unlocked: false,
    biome: 'antiques',
    story:
      '«الخواجة فاتح ورشة الأنتيكات والتحف النادرة، والاختيارات كتير ومتشعبة! رتّبي له كل حاجة بشياكة الـ Switch.»',
    subtitle: 'Switch Statement',
    pages: [],
  },
];
