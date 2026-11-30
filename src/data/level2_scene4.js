export const level2Scene4Data = {
  ticket: {
    id: '#002-P4',
    clientName: 'أستاذ طلعت بن عم طلعت',
    budget: '$1,500',
    title: 'المحطة 4: أسانسير برج الـ ASCII السري (char & ASCII)',
  },
  introDialogues: [
    {
      speaker: 'talaat',
      name: 'أستاذ طلعت',
      mentorState: 'thinking',
      monitorStatus: 'error',
      text: "الحقيني يا بشمهندسة {userName}! باب الخزنة الرئيسي قفل أوتوماتيك وطالب شفرة حروف ('A' و 'a')، لكن لوحة المفاتيح بايظة ومبتكتبش غير أرقام (65 و 97)! هنفتح الخزنة إزاي قبل التفتيش؟!",
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      mentorState: 'happy',
      monitorStatus: 'offline',
      text: 'اهدا يا أستاذ طلعت! في الكمبيوتر كل حرف عايش في برج الـ ASCII وليه رقم دور! يلا يا بشمهندسة {userName} نركب الأسانسير السري ومعانا كارت الـ VIP (char) ونفتح الخزنة في دقيقة!',
    },
  ],
  sideNoteCards: [
    {
      id: 'l2p4_card_char',
      icon: '🔤',
      title: 'يعني إيه char؟',
      summary:
        "صندوق بيشيل حرف واحد بس (حرف، رقم كشكل، رمز، أو مسافة) ولازم بين علامتين فرديتين ' '.",
      codeLines: [
        { code: "char grade = 'A'; char d = '7';", note: "صح! علامة فردية ' '" },
        { code: 'char bad = "A"; // أو \'ab\'', note: 'غلط! مش "..." ومش حرفين' },
      ],
    },
    {
      id: 'l2p4_card_magic4',
      icon: '🔑',
      title: 'الـ 4 أرقام السحرية في برج الـ ASCII',
      summary:
        'احفظي دول وهتجيبي أي حرف بالعد لأن الحروف مترتبة ورا بعضها من غير فواصل:',
      codeLines: [
        { code: "' ' = 32  |  '0' = 48", note: 'المسافة والصفر' },
        { code: "'A' = 65  |  'a' = 97", note: "('B'=66, 'C'=67)" },
      ],
    },
    {
      id: 'l2p4_card_elevator_rule',
      icon: '🪪',
      title: 'قاعدة الأسانسير الذهبية',
      summary:
        'من حرف لدور (char ← int) مجاني وتلقائي! وأي حساب مع char بيطلع رقم int. أما من دور لحرف لازم كارت الـ VIP (char)!',
      codeLines: [
        { code: "int code = 'a' + 2;", note: '99 (تلقائي!)' },
        { code: "char ch = (char) ('a' + 2);", note: "'c' بكارت (char)" },
      ],
    },
    {
      id: 'l2p4_card_tricks',
      icon: '⚡',
      title: 'حيلتين سحريتين للامتحان',
      summary:
        "الفرق بين أي حرف كبير وصغير دايماً 32! وعشان تحوّلي حرف رقم زي '7' لرقم حقيقي اطرحي منه '0'.",
      codeLines: [
        { code: "(char) ('A' + 32)  |  (char) ('b' - 32)", note: "'a' و 'B' (±32)" },
        { code: "int num = '7' - '0';", note: '55 - 48 = 7 حقيقي' },
      ],
    },
    {
      id: 'l2p4_card_boss',
      icon: '👑',
      title: 'سر الزعيم (ch++ مقابل ch = ch + 1)',
      summary:
        'ch++; معاها كارت VIP أوتوماتيك فبتشتغل عادي، لكن ch = ch + 1; بتدي Error لأن الناتج بقى int!',
      codeLines: [
        { code: "ch++;", note: "شغالة! 'A' ➔ 'B'" },
        { code: 'ch = ch + 1;', note: 'Compile Error!' },
      ],
    },
  ],
  bossTask: {
    fileName: 'AsciiVault.java',
    title: 'تحدي فك الشفرة: AsciiVault.java',
    guidelines: [
      'حوّلي letter لحرف صغير باستخدام + 32 وكارت (char):\nchar small = (char) (letter + 32);',
      "حوّلي الحرف '7' لرقم حقيقي بطرح '0':\nint realNum = digit - '0';",
      "حرّكي letter خطوة واحدة لقدام باستخدام letter++; (من غير Cast عشان تبقى 'B').",
      'اطبعي small ثم realNum ثم letter في 3 سطور بالترتيب (a ثم 7 ثم B).',
    ],
    initialCode: `public class AsciiVault {
    public static void main(String[] args) {
        char letter = 'A';
        char digit = '7';
        // اكتبي الشفرات الـ 3 هنا واطبعيهم

    }
}`,
    expectedClassName: 'AsciiVault',
    expectedOutput: 'a\n7\nB',
    requiredOperators: ['(char)', '++'],
    hints: [
      "أول 3 سطور بالترتيب:\nchar small = (char) (letter + 32);\nint realNum = digit - '0';\nletter++;",
      'وبعدها اطبعيهم في 3 سطور:\nSystem.out.println(small);\nSystem.out.println(realNum);\nSystem.out.println(letter);',
    ],
    successMessage:
      'عاش يا بشمهندسة {userName}! الشفرة اتفكت والمخرج طلع a ثم 7 ثم B (+100 XP).',
    nextButtonLabel: 'فتح باب الخزنة',
  },
  outroDialogues: [
    {
      speaker: 'talaat',
      name: 'أستاذ طلعت',
      text: 'يا عبقريتك يا بشمهندسة {userName}! الخزنة اتفتحت والشفرة اشتغلت! استني... دي الساعة بقت 7:55 الصبح وصوت عربية المفتش المركزي وصلت قدام باب البنك!',
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      text: 'جاهزين له يا أستاذ طلعت! المحطة الجاية هي الامتحان العملي الأخير عشان نلمّ كل اللي اتعلمناه في ملف واحد وناخد شيك الـ $1,500!',
    },
  ],
  knowledgeChecklist: [
    {
      id: 'l2p4_char_type',
      codeTag: "char ch = 'A';",
      title: "صندوق الحرف الواحد (char)",
      summary: "حرف واحد فقط بين علامتين فرديتين ' ' ومتخزن جوه الكمبيوتر كرقم ASCII.",
    },
    {
      id: 'l2p4_magic_numbers',
      codeTag: "' '=32, '0'=48, 'A'=65, 'a'=97",
      title: 'الـ 4 أرقام السحرية',
      summary: "' ' = 32، '0' = 48، 'A' = 65، 'a' = 97.",
    },
    {
      id: 'l2p4_char_to_int',
      codeTag: "(char) ('a' + 2)",
      title: 'char + int = int',
      summary: 'أي عملية حسابية على حرف بتطلع رقم؛ وعشان ترجعيه حرف لازم كارت (char).',
    },
    {
      id: 'l2p4_ascii_tricks',
      codeTag: "±32 & - '0'",
      title: 'حيل الـ ASCII',
      summary: "التحويل بين كبير وصغير بـ ± 32، وتحويل حرف رقم لرقم حقيقي بطرح '0'.",
    },
    {
      id: 'l2p4_inc_vs_assign',
      codeTag: 'ch++ vs ch = ch + 1',
      title: 'سر ch++ (Auto-Cast)',
      summary: 'الـ ch++ بتعمل Auto-Cast وشغالة لوحدها، أما ch = ch + 1 بتدي Error بدون (char).',
    },
  ],
};
