export const scene6Data = {
  ticket: {
    id: '#001-P6',
    clientName: 'مدام هناء',
    budget: '$500',
    title: 'الدرس 6: لعبة الكاندي (الحساب البسيط)',
  },
  introDialogues: [
    {
      speaker: 'hana',
      name: 'مدام هناء',
      mentorState: 'idle',
      monitorStatus: 'offline',
      text: 'يا بشمهندسة {userName}، عايزين الكاشير يعرف يجمع ويطرح ويضرب ويقسم لوحده زي الآلة الحاسبة بالظبط!',
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      mentorState: 'happy',
      monitorStatus: 'offline',
      text: 'ده أسهل درس في الدنيا يا بشمهندسة! الكمبيوتر أشطر واحد في الحساب، بس علامة الضرب عنده * والقسمة /.. يلا نلعب لعبة الكاندي وهتلاقيها لعبة أطفال!',
    },
  ],
  bossTask: {
    fileName: 'CandyCalc.java',
    title: 'التحدي العملي: اجمعي الكاندي بالكود (CandyCalc.java)',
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
      'عاش يا بشمهندسة {userName}! خليتي الكمبيوتر يجمع الكاندي لوحده لأول مرة (+100 XP)!',
    nextButtonLabel: 'تسليم الكود لمدام هناء',
  },
  outroDialogues: [
    {
      speaker: 'hana',
      name: 'مدام هناء',
      text: 'برافو عليكي يا بشمهندسة {userName}! الكاشير حسب 4 + 2 = 6 في لحظة لوحده!',
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      text: 'برافو! المرة الجاية هنتعلم سر صغير ومضحك لما نعمل كذا عملية حسابية مع بعض!',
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
