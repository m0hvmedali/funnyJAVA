export const scene5Data = {
  ticket: {
    id: '#001-P5',
    clientName: 'مدام هناء',
    budget: '$500',
    title: 'الدرس 5: بوكس الميكب (Variables & Data Types)',
  },
  introDialogues: [
    {
      speaker: 'hana',
      name: 'مدام هناء',
      mentorState: 'idle',
      monitorStatus: 'offline',
      text: 'يا بشمهندسة {userName}، عايزة الكمبيوتر يحفظ بيانات كتير (أسماء، أعداد، أسعار بكسور، وصح وغلط).. هننظمهم إزاي من غير ما الدنيا تسيح على بعض؟',
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      mentorState: 'happy',
      monitorStatus: 'offline',
      text: 'بسيطة جداً! انسي الكاشير دقيقتين يا بشمهندسة.. هنلعب لعبة بوكس الميكب؛ كل خانة في البوكس هي متغير (Variable) وليها نوع (Data Type)، وهتفهميها في دقيقة واحدة باللعب!',
    },
  ],
  bossTask: {
    fileName: 'MakeupBag.java',
    title: 'التحدي العملي: شنطة الميكب بتاعتك (MakeupBag.java)',
    guidelines: [
      'اعملي خانة ليب ستيك: String lipstick = "Pink";',
      'اعملي خانة بروش: int brushes = 4; وخانة سعر: double price = 150.5; وخانة ضد المية: boolean waterproof = true;',
      'غيّري لون الليب ستيك لـ "Red": lipstick = "Red"; (من غير كلمة String).',
      'اطبعي لون الليب ستيك الجديد من غير تنصيص: System.out.println(lipstick);',
    ],
    initialCode: `public class MakeupBag {
    public static void main(String[] args) {
        // اكتبي قطع شنطة الميكب بتاعتك هنا

    }
}`,
    expectedClassName: 'MakeupBag',
    expectedOutput: 'Red',
    requiredVariableTypes: ['String', 'int', 'double', 'boolean'],
    requireReassignment: true,
    hints: [
      'ابدئي بـ String lipstick = "Pink"; وبعدها int brushes = 4; و double price = 150.5; و boolean waterproof = true;',
      'بدّلي الليب ستيك بـ: lipstick = "Red"; (من غير كلمة String).',
      'في الآخر اطبعي القيمة بدون تنصيص: System.out.println(lipstick);',
    ],
    successMessage:
      'عاش يا بشمهندسة {userName}! رتبتي شنطة الميكب وطبعتي لون الليب ستيك الصح (+100 XP)!',
    nextButtonLabel: 'تسليم الكود لمدام هناء',
  },
  outroDialogues: [
    {
      speaker: 'hana',
      name: 'مدام هناء',
      text: 'ههههه ده طلع أسهل مما كنت متخيلة يا بشمهندسة {userName}! فهمت فكرة البوكس والـ Data Types 100% وهنطبقها علطول على الكاشير!',
    },
    {
      speaker: 'hana',
      name: 'مدام هناء',
      text: 'طيب لما الزبون ياخد 3 ليب ستيك أو 3 قهوة، نخلي الكاشير يحسب الإجمالي إزاي؟',
    },
  ],
  knowledgeChecklist: [
    {
      id: 'p5_var',
      codeTag: 'Variable',
      title: 'خانة في البوكس',
      summary: 'مكان ليه اسم بيحفظ قيمة ونقدر نبدّلها في أي وقت.',
    },
    {
      id: 'p5_types_text',
      codeTag: "String & char",
      title: 'الكلام والحرف الواحد',
      summary: "String كلام بين \" \"، و char حرف واحد بين ' '.",
    },
    {
      id: 'p5_types_num',
      codeTag: 'int & double',
      title: 'الأرقام الصحيحة والكسور',
      summary: 'int رقم صحيح (زي عدد البروش)، و double رقم بكسور (زي السعر).',
    },
    {
      id: 'p5_bool',
      codeTag: 'boolean',
      title: 'إجابة آه أو لأ',
      summary: 'true أو false فقط بدون علامات تنصيص.',
    },
    {
      id: 'p5_swap_print',
      codeTag: 'lipstick = "Red"; | println(lipstick)',
      title: 'التبديل (=) والفتح بدون ""',
      summary: 'لتبديل القيمة بنكتب lipstick = "Red"; بدون النوع، ولطباعة اللي جوه الخانة بنكتب println(lipstick) بدون تنصيص.',
    },
  ],
};
