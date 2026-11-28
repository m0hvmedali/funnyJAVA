export const scene8Data = {
  ticket: {
    id: '#001-P8',
    clientName: 'مدام هناء',
    budget: '$500',
    title: 'الدرس 8: قطار دمج النصوص (String Concatenation)',
  },
  introDialogues: [
    {
      speaker: 'hana',
      name: 'مدام هناء',
      mentorState: 'idle',
      monitorStatus: 'offline',
      text: 'يا بشمهندسة {userName}، عايزة أطبع اسم الكافيه وجنبيه نوع الطلب في نفس السطر (زي "Hana Latte") بس كل ما أكتب + بتطلع ملزوقة في بعض أو بتجيب إيرور!',
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      mentorState: 'happy',
      monitorStatus: 'offline',
      text: 'عشان علامة + في جافا مش للجمع الرياضي وبس.. دي شغالة زي قطار المكعبات بتضم الكلمات ورا بعضها! تعالي نلعب لعبة القطار وهتعرفي إزاي نسيب مسافة بينهم!',
    },
  ],
  bossTask: {
    fileName: 'CafeSign.java',
    title: 'التحدي العملي: يافطة الكافيه (CafeSign.java)',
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
      'عاش يا بشمهندسة {userName}! اليافطة اتطبعت بمسافة مظبوطة Hana Latte (+100 XP)!',
    nextButtonLabel: 'تسليم اليافطة لمدام هناء',
  },
  outroDialogues: [
    {
      speaker: 'hana',
      name: 'مدام هناء',
      text: 'تحفة يا بشمهندسة {userName}! فكرة قطار المكعبات وعربية المسافة " " خلت اليافطة تطلع مظبوطة بالمللي!',
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      text: 'دي كانت آخر مهمة فردية قبل ما نجمع كل اللي اتعلمناه في فاتورة التسليم الكبرى ($500) لمدام هناء!',
    },
  ],
  knowledgeChecklist: [
    {
      id: 'p8_concat',
      codeTag: 'String + String',
      title: 'قطار المكعبات (+)',
      summary: 'مع النصوص، علامة + بتضم الكلمات ورا بعضها (String Concatenation).',
    },
    {
      id: 'p8_space',
      codeTag: '" " + word',
      title: 'سر المسافة (" ")',
      summary: 'الكمبيوتر مش بيسيب مسافة لوحده؛ لازم نضيف عربية مسافة فارغة " " في النص.',
    },
    {
      id: 'p8_num_text',
      codeTag: '"Java" + 11',
      title: 'دمج نص ورقم',
      summary: 'لو جمعنا نص مع رقم الكمبيوتر بيحول الرقم لنص ويلزقه في القطار.',
    },
    {
      id: 'p8_print_concat',
      codeTag: 'println(a + " " + b)',
      title: 'الطباعة بالدمج',
      summary: 'نقدر ندمج متغيرات ونص ونطبعهم في سطر واحد بكل سهولة.',
    },
  ],
};
