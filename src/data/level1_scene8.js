export const scene8Data = {
  ticket: {
    id: '#001-P8',
    clientName: 'مدام هناء',
    budget: '$500',
    title: 'Lesson 8: String Concatenation',
  },
  introDialogues: [
    {
      speaker: 'hana',
      name: 'مدام هناء',
      mentorState: 'idle',
      monitorStatus: 'offline',
      text: 'يا {userName}، عايزة أطبع اسم الكافيه وجنبه نوع الطلب في نفس السطر زي "Hana Latte"، بس كل ما أكتب + الكلام بيطلع لازق في بعضه.',
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      mentorState: 'happy',
      monitorStatus: 'offline',
      text: 'عشان علامة + مع النصوص بتلزق الكلمات ورا بعضها من غير مسافة تلقائي. تعالي نشوف إزاي نضيف مسافة بينهم.',
    },
  ],
  bossTask: {
    fileName: 'CafeSign.java',
    title: 'Boss Challenge: CafeSign.java',
    guidelines: [
      'ادمجي cafe مع مسافة " " مع item في متغير جديد اسمه sign:\nString sign = cafe + " " + item;',
      'اطبعي sign من غير تنصيص عشان يظهر Hana Latte:\nSystem.out.println(sign);',
    ],
    initialCode: `public class CafeSign {
    public static void main(String[] args) {
        String cafe = "Hana";
        String item = "Latte";
        // ادمجي الاسمين مع مسافة بينهم واطبعيهم هنا

    }
}`,
    expectedClassName: 'CafeSign',
    expectedOutput: 'Hana Latte',
    requiredTokens: ['+'],
    hints: [
      'اكتبي سطر الدمج: String sign = cafe + " " + item;',
      'وبعدها اطبعي المتغير بدون تنصيص: System.out.println(sign);',
    ],
    successMessage:
      'تمام يا {userName}، النص اتطبع بالمسافة المظبوطة Hana Latte (+100 XP).',
    nextButtonLabel: 'تسليم الكود',
  },
  outroDialogues: [
    {
      speaker: 'hana',
      name: 'مدام هناء',
      text: 'مظبوط جداً يا {userName}، الاسم والطلب طلعوا بمسافة واضحة.',
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      text: 'كده خلصنا كل دروس Level 1 بنجاح.',
    },
  ],
  knowledgeChecklist: [
    {
      id: 'p8_concat',
      codeTag: 'String + String',
      title: 'دمج النصوص (+)',
      summary: 'مع النصوص، علامة + بتضم الكلمات ورا بعضها (String Concatenation).',
    },
    {
      id: 'p8_space',
      codeTag: '" " + word',
      title: 'إضافة مسافة (" ")',
      summary: 'الكمبيوتر مش بيسيب مسافة لوحده؛ لازم نضيف " " في النص.',
    },
    {
      id: 'p8_num_text',
      codeTag: '"Java" + 11',
      title: 'دمج نص ورقم',
      summary: 'لو جمعنا نص مع رقم الكمبيوتر بيحول الرقم لنص ويضمه.',
    },
    {
      id: 'p8_print_concat',
      codeTag: 'println(a + " " + b)',
      title: 'الطباعة بالدمج',
      summary: 'نقدر ندمج متغيرات ونص ونطبعهم في سطر واحد بكل سهولة.',
    },
  ],
};
