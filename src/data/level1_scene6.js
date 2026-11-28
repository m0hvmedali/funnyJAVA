export const scene6Data = {
  ticket: {
    id: '#001-P6',
    clientName: 'مدام هناء',
    budget: '$500',
    title: 'Lesson 6: Basic Math Operators',
  },
  introDialogues: [
    {
      speaker: 'hana',
      name: 'مدام هناء',
      mentorState: 'idle',
      monitorStatus: 'offline',
      text: 'يا {userName}، عايزين الكاشير يعرف يجمع ويطرح ويضرب ويقسم لوحده.',
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      mentorState: 'happy',
      monitorStatus: 'offline',
      text: 'سهلة يا {userName}. الفرق الوحيد إن علامة الضرب في Java هي * والقسمة /. يلا نجربها في التمرين الجاي.',
    },
  ],
  bossTask: {
    fileName: 'CandyCalc.java',
    title: 'Boss Challenge: CandyCalc.java',
    guidelines: [
      'اعملي خانة اسمها total تجمعي فيها redCandy + blueCandy:\nint total = redCandy + blueCandy;',
      'اطبعي total من غير علامات تنصيص عشان نشوف المجموع (6):\nSystem.out.println(total);',
    ],
    initialCode: `public class CandyCalc {
    public static void main(String[] args) {
        int redCandy = 4;
        int blueCandy = 2;
        // اكتبي السطرين هنا تحت

    }
}`,
    expectedClassName: 'CandyCalc',
    expectedOutput: '6',
    requiredOperators: ['+'],
    hints: [
      'تحت السطرين اللي فوق اكتبي: int total = redCandy + blueCandy;',
      'وبعدها اطبعي النتيجة بدون تنصيص: System.out.println(total);',
    ],
    successMessage:
      'تمام يا {userName}، حسبتي المجموع وطبعتيه صح (+100 XP).',
    nextButtonLabel: 'تسليم الكود',
  },
  outroDialogues: [
    {
      speaker: 'hana',
      name: 'مدام هناء',
      text: 'كده تمام يا {userName}، الكاشير حسب 4 + 2 = 6 لوحده.',
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      text: 'عاش. الدرس الجاي هنشوف حاجات مهمة لما نعمل أكتر من عملية حسابية مع بعض.',
    },
  ],
  knowledgeChecklist: [
    {
      id: 'p6_add_sub',
      codeTag: '+  &  -',
      title: 'الجمع والطرح',
      summary: '+ للجمع (نزوّد) و - للطرح (ننقص) زي الحساب العادي.',
    },
    {
      id: 'p6_mul',
      codeTag: '*',
      title: 'علامة الضرب',
      summary: 'في البرمجة بنكتب النجمة * بدل ×.',
    },
    {
      id: 'p6_div',
      codeTag: '/',
      title: 'علامة القسمة',
      summary: 'في البرمجة بنكتب الشرطة / بدل ÷.',
    },
    {
      id: 'p6_var_sum',
      codeTag: 'redCandy + blueCandy',
      title: 'الجمع بأسماء الخانات',
      summary: 'نقدر نجمع خانتين بأسمائهم والكمبيوتر يفتحهم ويحسبهم لوحده.',
    },
  ],
};
