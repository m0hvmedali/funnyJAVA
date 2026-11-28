export const scene4Data = {
  ticket: {
    id: '#001-P4',
    clientName: 'مدام هناء',
    budget: '$500',
    title: 'Lesson 4: Comments',
  },
  introDialogues: [
    {
      speaker: 'hana',
      name: 'مدام هناء',
      mentorState: 'idle',
      monitorStatus: 'offline',
      text: 'يا {userName}، عايزة أسيب ملاحظات للموظفين جوه الكود عشان يفهموه، وكمان أوقف سطر "خصم الافتتاح" مؤقتاً من غير ما أمسحه.. بس خايفة الكلام ده يتقل الكاشير أو يطلع للزباين في الفاتورة.',
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      mentorState: 'happy',
      monitorStatus: 'offline',
      text: 'ولا هيتقل الكاشير ولا هيظهر منه حرف للزباين. في Java عندنا التعليقات (Comments)؛ دي ملاحظات للبشر بس، والمترجم (compiler) بيتجاهلها تماماً. تعالي نجرب ونشوف ده في الكود.',
    },
  ],
  notesData: {
    title: 'Comments in Java',
    subtitle:
      'التعليقات ملاحظات للبشر بس، المترجم بيتجاهلها ومش بتطلع في النتيجة.',
    referenceFileName: 'Comments.java',
    referenceCode: `// ملاحظة لسطر واحد
/* تعليق أو تعطيل
   أكتر من سطر مع بعض */
System.out.println("http://hanacafe.com");`,
    cards: [
      {
        id: 'c-what',
        title: 'يعني إيه تعليق (Comment)؟',
        badge: 'Human Only',
        explanation:
          'ملاحظة بتكتبيها لنفسك أو لتعطيل سطر كود مؤقتاً، والمترجم بيتجاهلها تماماً ومبتطلعش في النتيجة ولا بتأثر على سرعة الكاشير.',
      },
      {
        id: 'c-single',
        title: 'تعليق سطر واحد (//)',
        badge: '//',
        explanation:
          'أي حاجة بتتكتب بعد // لحد آخر السطر بتختفي تماماً من عين الكمبيوتر.',
      },
      {
        id: 'c-multi',
        title: 'تعليق أكتر من سطر (/* ... */)',
        badge: '/* ... */',
        explanation:
          'بنحط /* في البداية و */ في النهاية عشان نعطّل أو نكتب ملاحظة على كذا سطر مع بعض (وملاحظة سريعة: // جوه "..." زي الروابط بتتطبع عادي لأنها نص).',
      },
    ],
  },
  bossTask: {
    fileName: 'HanaOffer.java',
    title: 'Boss Challenge: HanaOffer.java',
    guidelines: [
      'عطّلي سطر "OLD 50% OFF" بتعليق سطر واحد // من غير ما تمسحيه.',
      'عطّلي سطري "FREE CAKE" و "VALID YESTERDAY" مع بعض بتعليق /* ... */ من غير ما تمسحيهم.',
      'سيبي "Hana Cafe Open" شغال عشان هو بس اللي يظهر في الـ Output.',
    ],
    initialCode: `public class HanaOffer {
    public static void main(String[] args) {
        System.out.println("OLD 50% OFF");
        System.out.println("FREE CAKE");
        System.out.println("VALID YESTERDAY");
        System.out.println("Hana Cafe Open");
    }
}`,
    expectedClassName: 'HanaOffer',
    expectedOutput: 'Hana Cafe Open',
    requireSingleLineComment: true,
    requireMultiLineComment: true,
    requireJavadoc: false,
    mustKeepCodeText: ['OLD 50% OFF', 'FREE CAKE', 'VALID YESTERDAY'],
    hints: [
      'قبل سطر System.out.println("OLD 50% OFF"); اكتبي //.',
      'حوالين سطري FREE CAKE و VALID YESTERDAY حطي /* قبلهم و */ بعدهم.',
      'اتأكدي إن سطر System.out.println("Hana Cafe Open"); مفيش قبله تعليق.',
    ],
    successMessage:
      'تمام يا {userName}، العروض القديمة اتعطّلت في النتيجة وفضلت محفوظة في الكود (+100 XP).',
    nextButtonLabel: 'تسليم الكود',
  },
  outroDialogues: [
    {
      speaker: 'hana',
      name: 'مدام هناء',
      text: 'كده تمام يا {userName}، العروض القديمة مش بتظهر في الفاتورة ولسه محفوظة في الكود لو احتجناها تاني.',
    },
    {
      speaker: 'hana',
      name: 'مدام هناء',
      text: 'دلوقتي بقى عايزين نحفظ بيانات المحل: عدد الكتب، الأسعار بالكسور، تقييم المحل، وحالة العميل. نرتب كل نوع إزاي في الذاكرة؟',
    },
  ],
  knowledgeChecklist: [
    {
      id: 'p4_what',
      codeTag: 'Comments',
      title: 'ملاحظات للبشر أو تعطيل مؤقت',
      summary: 'المترجم javac بيتجاهل التعليقات تماماً ولا بتظهر في النتيجة.',
    },
    {
      id: 'p4_single',
      codeTag: '//',
      title: 'تعليق لسطر واحد فقط',
      summary: 'أي كلام بعد // لحد نهاية السطر يتجاهله الكمبيوتر.',
    },
    {
      id: 'p4_multi',
      codeTag: '/* ... */',
      title: 'تعليق لأكثر من سطر مع بعض',
      summary: 'يبدأ بـ /* وينتهي بـ */ لتعطيل أو شرح عدة أسطر معاً.',
    },
    {
      id: 'p4_string_tip',
      codeTag: '"// inside text"',
      title: 'الـ // جوه علامات التنصيص',
      summary: 'لو جوه علامتين التنصيص بتتطبع كنص عادي مش تعليق.',
    },
  ],
};
