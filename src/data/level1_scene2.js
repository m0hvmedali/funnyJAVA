export const scene2Data = {
  ticket: {
    id: '#001-P2',
    clientName: 'مدام هناء',
    budget: '$500',
    title: 'الدرس 2: الريسيت المخبّط (print & Escape Sequences)',
  },
  introDialogues: [
    {
      speaker: 'hana',
      name: 'مدام هناء',
      mentorState: 'idle',
      monitorStatus: 'error',
      text: 'إلحقيني يا بشمهندسة {userName}! جربت أطبع أول ريسيت للزبون، لقيت اسم الكافيه والسعر والطلب كلهم لازقين في بعض في سطر واحد! كده الزباين هتفتكر إن الطابعة بايظة!',
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      mentorState: 'idle',
      monitorStatus: 'offline',
      text: 'اهدي يا مدام هناء، المشكلة دي تتحل في دقايق! بصي يا بشمهندسة {userName}.. الطباعة في جافا عاملة زي مؤشر القلم على الورقة؛ النهارده هنتعلم إزاي نتحكم في القلم ده بالمللي، إمتى يكمل في نفس السطر وإمتى ينزل سطر جديد، وهنتعلم 7 رموز سحرية بتنسّق أي فاتورة في ثانية!',
    },
  ],
  notesData: {
    title: 'تنسيق الفاتورة: print() و println() ورموز الهروب',
    subtitle:
      'تخيلي إن الشاشة ورقة والكمبيوتر ماسك قلم بيكتب عليها.. شوفي إزاي نتحكم في حركة القلم يا بشمهندسة {userName}.',
    referenceFileName: 'ReceiptDemo.java',
    referenceCode: `public class ReceiptDemo {
    public static void main(String[] args) {
        System.out.print("Java ");
        System.out.println("Rocks!");
        System.out.println();
        System.out.println("Say \\"Hi\\"\\nItem\\t50");
        System.out.println("C:\\\\Java");
        System.out.println("Java\\b!");
    }
}`,
    livePreviews: [
      {
        label: 'print("Java ") ثم println("Rocks!")',
        output: 'Java Rocks!|',
        note: 'print سابت القلم واقف جنب Java فـ Rocks! لزقت فيها، وبعدها println نزلت سطر جديد.',
      },
      {
        label: 'System.out.println(); (سطر فاضي)',
        output: 'Line 1\n\nLine 2|',
        note: 'println() الفاضية بتطبع سطر فاضي شيك لترتيب الفاتورة.',
      },
      {
        label: '"Say \\"Hi\\"\\t50"',
        output: 'Say "Hi"\t50|',
        note: '\\" بتطبع علامة تنصيص من غير ما تقفل النص، و \\t بتعمل مسافة جدولية.',
      },
      {
        label: '"Java\\b!" و "1234\\rAB"',
        output: 'Jav!\nAB34|',
        note: '\\b مسحت حرف a، و \\r رجّعت القلم لأول السطر وكتبت AB فوق 12.',
      },
    ],
    cards: [
      {
        id: 'print-anatomy',
        title: 'تشريح سريع لجملة الطباعة',
        badge: 'System.out.println()',
        explanation:
          'System هو كلاس النظام الكبير، و out هو مخرج الشاشة، و println() هو أمر الطباعة نفسه.',
      },
      {
        id: 'print-vs-println',
        title: 'print() مقابل println() (حركة المؤشر)',
        badge: 'print vs println',
        explanation:
          'print بتطبع وتسيب القلم واقف في نفس السطر فالكلام اللي بعدها يلزق فيها (Java Rocks!)؛ أما println (اختصار print Line) فتطبع وتضغط Enter لوحدها فتنزل للسطر اللي بعده.',
      },
      {
        id: 'empty-line-rule',
        title: 'فنية السطر الفاضي',
        badge: 'println(); vs print();',
        explanation:
          'System.out.println(); فاضية مسموحة وبتطبع سطر فاضي شيك لترتيب الفاتورة، لكن System.out.print(); فاضية بتدي Compile Error فوراً!',
      },
      {
        id: 'escape-intro',
        title: 'يعني إيه رموز الهروب (Escape Sequences)؟',
        badge: '\\',
        explanation:
          'الشرطة المائلة العكسية \\ جوه الكلام عاملة زي إشارة تنبيه بتقول لجافا: «الحرف اللي جاي بعدي ليه وظيفة سحرية مش مجرد حرف عادي!».',
      },
      {
        id: 'nt-escape',
        title: '\\n (سطر جديد) و \\t (مسافة جدولية Tab)',
        badge: '\\n  &  \\t',
        explanation:
          '\\n بتنزل القلم سطر جديد جوه نفس جملة الطباعة ("Hi\\nAll")، و \\t بتسيب مسافة جدولية منظمة زي زرار Tab ("A\\tB").',
      },
      {
        id: 'quotes-slash-escape',
        title: '\\" و \\\\ و \\\' (طباعة الرموز المحجوزة)',
        badge: '\\"  \\\\  \\\'',
        explanation:
          'عشان نطبع علامة تنصيص جوه الكلام من غير ما تقفل النص بنكتب \\" ("Say \\"Hi\\""), وعشان نطبع شرطة مائلة واحدة بنكتب اتنين \\\\ ("C:\\\\Java"), وكمان \\\' لطباعة علامة التنصيص الفردية ("It\\\'s ok").',
      },
      {
        id: 'br-escape',
        title: '\\b (Backspace) و \\r (Carriage Return)',
        badge: '\\b  &  \\r',
        explanation:
          '\\b بتمسح الحرف اللي قبلها مباشرة ("Java\\b!" ← Jav!)، و \\r بترجّع المؤشر لبداية السطر الحالي وتكتب فوق الكلام الموجود ("1234\\rAB" ← AB34).',
      },
    ],
  },
  stage1Ghost: {
    title: 'المرحلة 1: الكتابة الشبحية (ReceiptTest.java)',
    instruction:
      'جربي تكتبي تجربة print و println ورموز الهروب على الخط الشفاف يا بشمهندسة {userName}.',
    guidelines: [
      'لاحظي إزاي print بتخلي الكلام يكمل في نفس السطر و println بتنزل سطر.',
      'اضغطي Enter في نهاية كل سطر لتخطي المسافات تلقائياً.',
    ],
    targetCode: `public class ReceiptTest {
    public static void main(String[] args) {
        System.out.print("Hana ");
        System.out.println("Cafe");
        System.out.println();
        System.out.println("Coffee\\t50\\nTea\\t25");
    }
}`,
    successMessage: 'عاش يا بشمهندسة {userName}! إيدك بقت متعودة على \\t و \\n (+30 XP)!',
    nextButtonLabel: 'الانتقال للمرحلة 2',
  },
  stage2Fill: {
    title: 'المرحلة 2: إكمال الكلمات السحرية (MenuFormat.java)',
    instruction:
      'كمّلي الـ 4 فراغات السحرية عشان ننسق قائمة المنيو لمدام هناء يا بشمهندسة {userName}.',
    guidelines: [
      'الفراغ 1: أمر الطباعة بدون نزول سطر (print).',
      'الفراغ 2: أمر الطباعة مع نزول سطر (println).',
      'الفراغ 3: رمز المسافة الجدولية (\\t).',
      'الفراغ 4: رمز طباعة علامة التنصيص (\\").',
    ],
    segments: [
      {
        type: 'code',
        text: 'public class MenuFormat {\n    public static void main(String[] args) {\n        System.out.',
      },
      {
        type: 'blank',
        id: 'f1',
        answer: 'print',
        hint: 'الأمر اللي بيطبع ويسيب المؤشر في نفس السطر هو print.',
      },
      { type: 'code', text: '("Menu: ");\n        System.out.' },
      {
        type: 'blank',
        id: 'f2',
        answer: 'println',
        hint: 'الأمر اللي بيطبع وينزل سطر جديد هو println.',
      },
      { type: 'code', text: '("Today");\n        System.out.println("Latte' },
      {
        type: 'blank',
        id: 'f3',
        answer: '\\t',
        hint: 'رمز الهروب اللي بيعمل مسافة جدولية هو \\t.',
      },
      { type: 'code', text: '60");\n        System.out.println(' },
      {
        type: 'blank',
        id: 'f4',
        answer: '"\\"VIP\\""',
        hint: 'اكتبي "\\"VIP\\"" عشان نطبع الكلمة جوه علامتين تنصيص!',
      },
      { type: 'code', text: ');\n    }\n}' },
    ],
    successMessage: 'ممتازة يا {userName}! نسقتي المنيو بدقة (+40 XP)!',
    nextButtonLabel: 'الانتقال لصيد الأخطاء',
  },
  stage3BugSmash: {
    title: 'المرحلة 3: صيد أخطاء الريسيت القديم (BrokenReceipt.java)',
    instruction:
      'المبرمج القديم ساب 3 غلطات قاتلة في BrokenReceipt.java.. اضغطي على كل غلطة وصلّحيها بإيدك يا {userName}!',
    guidelines: [
      'print() فاضية بتعمل Compile Error — بدّليها بـ println.',
      'علامة التنصيص جوه النص محتاجة \\ قبلها.',
      'الشرطة المائلة في مسار الملف محتاجة شرطة تانية جنبها \\\\.',
    ],
    lines: [
      { id: 'b1', code: 'public class BrokenReceipt {' },
      { id: 'b2', code: '    public static void main(String[] args) {' },
      {
        id: 'b3',
        prefix: '        System.out.',
        wrongText: 'print',
        correctText: 'println',
        suffix: '();',
        hint: 'print() فاضية ممنوعة! بدليها بـ println عشان تطبع سطر فاضي.',
      },
      {
        id: 'b4',
        prefix: '        System.out.println("Say ',
        wrongText: '"Hi"',
        correctText: '\\"Hi\\"',
        suffix: '");',
        hint: 'اكتبي \\"Hi\\" عشان علامات التنصيص متقفلش الجملة بدري.',
      },
      {
        id: 'b5',
        prefix: '        System.out.println("C:',
        wrongText: '\\',
        correctText: '\\\\',
        suffix: 'Java");',
        hint: 'عشان نطبع شرطة مائلة واحدة لازم نكتب اتنين: \\\\.',
      },
      { id: 'b6', code: '    }' },
      { id: 'b7', code: '}' },
    ],
    successMessage: 'عاش يا بشمهندسة {userName}! أنقذتي الكود من الـ 3 أخطاء (+50 XP)!',
    nextButtonLabel: 'التحدي النهائي (تسليم الريسيت)',
  },
  stage4Boss: {
    fileName: 'Receipt.java',
    title: 'المرحلة 4 (Boss Fight): تسليم الريسيت المنسق لمدام هناء',
    guidelines: [
      'اكتبي برنامج Receipt.java كامل من الصفر في المحرر الفاضي.',
      'السطر 1: === "Hana Cafe" === (باستخدام \\" لطباعة علامات التنصيص).',
      'السطر 2: سطر فاضي شيك باستخدام System.out.println();.',
      'السطر 3: Item\\tPrice (باستخدام \\t).',
      'السطر 4: Coffee\\t50 (باستخدام \\t).',
    ],
    expectedClassName: 'Receipt',
    expectedOutput: '=== "Hana Cafe" ===\n\nItem\tPrice\nCoffee\t50',
    requiredTokens: ['\\t', '\\"'],
    hints: [
      'ابدئي بـ public class Receipt { وجواها public static void main(String[] args) {.',
      'السطر الأول: System.out.println("=== \\"Hana Cafe\\" ==="); وبعده System.out.println();.',
      'السطرين التانيين: System.out.println("Item\\tPrice"); و System.out.println("Coffee\\t50");.',
    ],
    successMessage:
      'الله ينور يا بشمهندسة {userName}! الريسيت طلع مسطرة ومنظم 100% (+100 XP)!',
    nextButtonLabel: 'تسليم الريسيت لمدام هناء',
  },
  outroDialogues: [
    {
      speaker: 'hana',
      name: 'مدام هناء',
      text: 'واو! إيه الجمال ده يا بشمهندسة {userName}؟ الفاتورة طلعت منظمة وتفتح النفس، والأسعار قصاد الأصناف بالمسطرة!',
    },
    {
      speaker: 'hana',
      name: 'مدام هناء',
      text: 'بس استني ثانية.. أول ما فتحت ملفات المبرمج القديم عشان نكمل باقي الكاشير لقيت السيستم رافض يشتغل ومطلّع أخطاء بسبب أسماء غريبة وممنوعة زي 49ers و side-swipe! الحقيني في الدرس التالت بسرعة!',
    },
  ],
  knowledgeChecklist: [
    {
      id: 'p2_anatomy',
      codeTag: 'System.out.println()',
      title: 'تشريح أمر الطباعة',
      summary: 'System كلاس النظام، out مخرج الشاشة، و println() أمر الطباعة.',
    },
    {
      id: 'p2_print_vs_println',
      codeTag: 'print() vs println()',
      title: 'حركة المؤشر ونزول السطر',
      summary: 'print تسيب القلم في نفس السطر، و println تطبع وتنزل سطر جديد.',
    },
    {
      id: 'p2_empty_rule',
      codeTag: 'println(); vs print();',
      title: 'السطر الفاضي المسموح والممنوع',
      summary: 'println(); الفاضية تطبع سطر فاضي، أما print(); الفاضية بتعمل Compile Error.',
    },
    {
      id: 'p2_nt',
      codeTag: '\\n  &  \\t',
      title: 'السطر الجديد والمسافة الجدولية',
      summary: '\\n بتنزل سطر جديد جوه النص، و \\t بتعمل مسافة Tab منظمة.',
    },
    {
      id: 'p2_quotes_slash',
      codeTag: '\\"  \\\\  \\\'',
      title: 'طباعة علامات التنصيص والشرطة المائلة',
      summary: 'نحط \\ قبل الرموز المحجوزة عشان جافا تطبعها كحروف عادية.',
    },
    {
      id: 'p2_br',
      codeTag: '\\b  &  \\r',
      title: 'الحذف للخلف والرجوع لبداية السطر',
      summary: '\\b تمسح الحرف اللي قبلها، و \\r ترجّع المؤشر لبداية السطر وتكتب فوقه.',
    },
  ],
};
