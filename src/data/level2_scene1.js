export const level2Scene1Data = {
  ticket: {
    id: '#002-P1',
    clientName: 'أستاذ طلعت بن عم طلعت',
    budget: '$1,500',
    title: 'المحطة 1: أسانسير البنك ومحفظة طلعت (++/-- و +=)',
  },
  introDialogues: [
    {
      speaker: 'talaat',
      name: 'أستاذ طلعت',
      mentorState: 'thinking',
      monitorStatus: 'error',
      text: 'الحقيني يا بشمهندسة {userName}! الساعة 2 الفجر ولجنة التفتيش جاية الصبح، وصوابعي ورمت من كتر ما بكتب wallet = wallet + 50; و floor = floor + 1; في دفاتر البنك! مفيش زرار اختصار ينقذني؟!',
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      mentorState: 'happy',
      monitorStatus: 'offline',
      text: 'اهدا يا أستاذ طلعت واشرب قهوتك! في جافا عندنا اختصارات بتعمل الشغل ده في ثانيتين.. يلا يا بشمهندسة {userName} نلعب بأسانسير البنك ومحفظة أستاذ طلعت وهتفهميها في دقيقة واحدة!',
    },
  ],
  sideNoteCards: [
    {
      id: 'l2p1_card_elevator',
      icon: '🛗',
      title: 'زرار الأسانسير (++) وقلوب اللعبة (--)',
      summary:
        'تخيّلي إن ++ زرار أسانسير بيطلّعنا دور واحد بس لفوق، و -- بينقّص قلب واحد بس في اللعبة. بتشتغل على int وكمان double (زي gpa = 2.5; gpa--; تبقى 1.5)!',
      comparisons: [
        { longForm: 'x = x + 1;', shortForm: 'x++;', note: 'نزوّد 1 بس' },
        { longForm: 'lives = lives - 1;', shortForm: 'lives--;', note: 'ننقّص 1 بس' },
      ],
    },
    {
      id: 'l2p1_card_step_vs_jump',
      icon: '🪜',
      title: 'الفرق بين السلمة والنطّة الكبيرة',
      summary:
        '++ و -- دول سلمة واحدة بس لفوق أو لتحت (+1 أو -1). أما لو عايزين ننط رقم كبير (زي نزوّد 50 جنيه أو نضرب في 2) بنستخدم اختصارات المحفظة!',
      comparisons: [
        { longForm: 'سلمة واحدة (+1 / -1)', shortForm: '++ / --', note: 'الأسانسير والقلوب' },
        { longForm: 'نطّة كبيرة (50 / 2)', shortForm: '+= / *=', note: 'محفظة طلعت' },
      ],
    },
    {
      id: 'l2p1_card_wallet',
      icon: '💳',
      title: 'محفظة أستاذ طلعت السحرية (+=, -=, *=, /=, %=)',
      summary:
        'بدل ما نكتب اسم المحفظة مرتين، بنلزق العلامة في الـ = مباشرة عشان ننفّذ العملية بسرعة في خطوة واحدة:',
      comparisons: [
        { longForm: 'wallet = wallet + 50;', shortForm: 'wallet += 50;', note: 'زوّد 50' },
        { longForm: 'wallet = wallet - 30;', shortForm: 'wallet -= 30;', note: 'اخصم 30' },
        { longForm: 'wallet = wallet * 2;', shortForm: 'wallet *= 2;', note: 'اضرب في 2' },
        { longForm: 'wallet = wallet / 4;', shortForm: 'wallet /= 4;', note: 'اقسم على 4' },
      ],
    },
    {
      id: 'l2p1_card_modulo',
      icon: '🪙',
      title: 'سحر الفكّة مع (%=)',
      summary:
        'لو معانا فلوس وعايزين نفكّها ورق بـ 25 جنيه وناخد الفكّة اللي اتبقت بس جوه نفس المحفظة، بنستخدم %= بدل ما نعيد اسم المتغير مرتين!',
      comparisons: [
        { longForm: 'wallet = wallet % 25;', shortForm: 'wallet %= 25;', note: 'باقي القسمة (الفكّة)' },
      ],
    },
    {
      id: 'l2p1_card_int_div',
      icon: '✂️',
      title: 'تذكرة سريعة مع (/=)',
      summary:
        'لو المحفظة نوعها int (أرقام صحيحة بس) وعملنا total /= 4; على 25، جافا بتقص الكسر .25 ويفضل الرقم الصحيح 6 بس!',
      comparisons: [
        { longForm: 'int total = 25; total = total / 4;', shortForm: 'total /= 4;', note: 'الناتج = 6 (مش 6.25)' },
      ],
    },
    {
      id: 'l2p1_card_parens',
      icon: '🛡️',
      title: 'سر المفتش الخطير (حضن الأقواس على اليمين!)',
      summary:
        'لو شفتي a *= 2 + 3; (و a = 5)، جافا بتحضن الناحية اليمين كلها جوه أقواس الأول: 5 * (2 + 3) = 5 * 5 = 25، مش 5 * 2 + 3 (13)!',
      comparisons: [
        { longForm: 'a = a * (2 + 3);', shortForm: 'a *= 2 + 3;', note: 'الناتج الصح = 25' },
      ],
    },
  ],
  bossTask: {
    fileName: 'TalaatWallet.java',
    title: 'تحدي أستاذ طلعت: TalaatWallet.java',
    guidelines: [
      'طلّعي الأسانسير دور واحد بالاختصار: floor++;',
      'زوّدي المحفظة 50 جنيه بالاختصار: wallet += 50;',
      'اخصمي 30 جنيه ثمن القهوة بالاختصار: wallet -= 30;',
      'اطبعي floor في سطر و wallet في سطر بالترتيب:\nSystem.out.println(floor);\nSystem.out.println(wallet);',
    ],
    initialCode: `public class TalaatWallet {
    public static void main(String[] args) {
        int floor = 1;
        int wallet = 100;
        // اكتبي الاختصارات هنا تحت

    }
}`,
    expectedClassName: 'TalaatWallet',
    expectedOutput: '2\n120',
    requiredOperators: ['++', '+=', '-='],
    hints: [
      'ابدئي بالأسانسير والمحفظة بالترتيب:\nfloor++;\nwallet += 50;\nwallet -= 30;',
      'في الآخر اطبعي كل متغير لوحده:\nSystem.out.println(floor);\nSystem.out.println(wallet);',
    ],
    successMessage:
      'عاش يا بشمهندسة {userName}! الأسانسير طلع للدور 2 والمحفظة بقت 120 بأقصر كود (+100 XP).',
    nextButtonLabel: 'تسليم دفاتر البنك',
  },
  outroDialogues: [
    {
      speaker: 'talaat',
      name: 'أستاذ طلعت',
      text: 'الله عليكي يا بشمهندسة {userName}! المحفظة والأسانسير بقوا صاروخ.. هروح أركّب ++ على ماكينة أرقام العملاء فوراً! ... إيه ده؟! استني!! ليه الماكينة طبعت الرقم القديم قبل ما تزوّده؟!',
    },
    {
      speaker: 'mohamed',
      name: 'Eng. Mohamed',
      text: 'هاها! أستاذ طلعت وقع في خناقة ++x قبل ولا x++ بعد.. دي مغامرتنا في المحطة الجاية!',
    },
  ],
  knowledgeChecklist: [
    {
      id: 'l2p1_inc_dec',
      codeTag: '++ / --',
      title: 'زرار الأسانسير والقلوب (++ و --)',
      summary: 'اختصار يزوّد 1 بس (أسانسير لفوق) أو ينقّص 1 بس (قلب لعبة).',
    },
    {
      id: 'l2p1_add_sub_assign',
      codeTag: '+= / -=',
      title: 'الزيادة والخصم السريع (+= و -=)',
      summary: 'اختصار نزوّد أو ننقص أي رقم على نفس المتغير من غير ما نكرر اسمه.',
    },
    {
      id: 'l2p1_mul_div_assign',
      codeTag: '*= / /=',
      title: 'الضرب والقسمة السريعة (*= و /=)',
      summary: 'اختصار نضرب أو نقسم المتغير في خطوة واحدة (ولو int القسمة بتقص الكسر).',
    },
    {
      id: 'l2p1_mod_assign',
      codeTag: '%=',
      title: 'فكّة المحفظة (%=)',
      summary: 'اختصار يجيب الفكة (باقي القسمة) ويحفظها جوه المتغير.',
    },
    {
      id: 'l2p1_rhs_parens',
      codeTag: 'a *= 2 + 3',
      title: 'فخ المفتش وحضن الأقواس',
      summary: 'فخ a *= 2 + 3: جافا بتحضن الناحية اليمين كلها بين أقواس (2 + 3) الأول وبعدين تضرب.',
    },
  ],
};
