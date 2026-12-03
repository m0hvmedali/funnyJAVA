/**
 * Complete curriculum reference for all 5 lectures (Levels 1–5).
 * Every command includes a simple one-line example and standalone runnable Java code.
 */
export const LECTURES_NOTES_DATA = [
  {
    id: 'lec1',
    lectureLabel: 'المحاضرة 1 — Java Basics',
    subtitle: 'أساسيات الجافا، الطباعة، رموز الهروب، التعليقات، المتغيرات، والعمليات الحسابية (كافيه طنط هناء)',
    commands: [
      {
        id: 'l1_class_main',
        command: 'public class ... / main(String[] args)',
        title: 'هيكل البرنامج ودالة البداية',
        example: 'public class Main { public static void main(String[] args) { ... } }',
        note: 'كل برنامج جافا يبدأ تنفيذه من داخل دالة main واسم الكلاس يطابق اسم الملف.',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("Welcome to Java!");
    }
}`,
      },
      {
        id: 'l1_println',
        command: 'System.out.println(...);',
        title: 'الطباعة مع النزول لسطر جديد',
        example: 'System.out.println("Hello Java");',
        note: 'تطبع النص أو القيمة ثم تنزل المؤشر تلقائياً إلى سطر جديد.',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("First Line");
        System.out.println("Second Line");
    }
}`,
      },
      {
        id: 'l1_print',
        command: 'System.out.print(...);',
        title: 'الطباعة في نفس السطر',
        example: 'System.out.print("Coffee ");',
        note: 'تطبع النص وتترك المؤشر في نفس السطر دون النزول لسطر جديد.',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        System.out.print("Hot ");
        System.out.print("Coffee");
    }
}`,
      },
      {
        id: 'l1_escape',
        command: '\\n  \\t  \\"  \\\\',
        title: 'رموز الهروب (Escape Sequences)',
        example: 'System.out.println("Item:\\t\\"Latte\\"\\nPrice:\\t50");',
        note: '\\n لسطر جديد، \\t لمسافة Tab، \\" لطباعة علامة تنصيص، و \\\\ لطباعة شرطة مائلة.',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("Item:\\t\\"Latte\\"\\nPrice:\\t50");
    }
}`,
      },
      {
        id: 'l1_identifiers',
        command: 'Identifiers & Naming Rules',
        title: 'قواعد تسمية المتغيرات والكلاسات',
        example: 'int cupCount = 3;  double _price = 25.5;',
        note: 'يبدأ الاسم بحرف أو _ أو $ (ممنوع أن يبدأ برقم أو يحتوي مسافة أو كلمة محجوزة).',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        int cupCount = 3;
        double _price = 25.5;
        System.out.println(cupCount);
        System.out.println(_price);
    }
}`,
      },
      {
        id: 'l1_comments',
        command: '//   /* ... */   /** ... */',
        title: 'التعليقات (Comments)',
        example: '// Single line comment',
        note: '// لتعليق سطر واحد، /* ... */ لعدة أسطر، و /** ... */ لتوثيق Javadoc.',
        defaultInputs: [],
        starterCode: `/**
 * Cafe Demo
 */
public class Main {
    public static void main(String[] args) {
        // تعليق لا ينفذه المترجم
        /* تعليق متعدد
           الأسطر */
        System.out.println("Comments ignored!");
    }
}`,
      },
      {
        id: 'l1_variables',
        command: 'int, double, float, char, boolean, String',
        title: 'أنواع البيانات وتعديل المتغير',
        example: 'int age = 20; String name = "Judy";',
        note: 'تُنشئ خانات في الذاكرة؛ وعند تعديل قيمة متغير موجود نكتب اسمه بدون إعادة كتابة نوعه.',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        int cups = 2;
        double price = 15.5;
        char size = 'L';
        boolean isOpen = true;
        String drink = "Mocha";
        cups = 4;
        System.out.println(drink + " x" + cups + " (" + size + ") = " + (cups * price));
        System.out.println(isOpen);
    }
}`,
      },
      {
        id: 'l1_final',
        command: 'final',
        title: 'الثوابت (Constants)',
        example: 'final double TAX = 0.14;',
        note: 'تمنع تغيير قيمة المتغير بعد تعريفه في أي سطر لاحق.',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        final double TAX = 0.14;
        double price = 100.0;
        System.out.println(price + (price * TAX));
    }
}`,
      },
      {
        id: 'l1_math_ops',
        command: '+   -   *   /   %',
        title: 'العمليات الحسابية الأساسية وباقي القسمة',
        example: 'int rem = 10 % 3; // 1',
        note: 'الجمع والطرح والضرب والقسمة و % لباقي القسمة (قسمة int على int تحذف الكسر).',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        System.out.println(10 + 5);
        System.out.println(10 - 3);
        System.out.println(4 * 5);
        System.out.println(7 / 2);
        System.out.println(10 % 3);
    }
}`,
      },
      {
        id: 'l1_concat',
        command: '"Text " + variable',
        title: 'دمج النصوص (String Concatenation)',
        example: 'System.out.println("Total: " + total);',
        note: 'علامة + تدمج النص مع المتغيرات؛ ضعي العمليات الحسابية بين () لتُحسب أولاً.',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        String item = "Tea";
        int price = 10;
        System.out.println("Order: " + item + " - " + price + " EGP");
    }
}`,
      },
    ],
  },
  {
    id: 'lec2',
    lectureLabel: 'المحاضرة 2 — Shortcuts, Casting & ASCII',
    subtitle: 'المعاملات المركبة، الزيادة والنقصان، التحويل بين الأنواع، وحروف ASCII (بنك طلعت)',
    commands: [
      {
        id: 'l2_compound',
        command: '+=   -=   *=   /=   %=',
        title: 'اختصارات التعديل المركب',
        example: 'balance += 500;',
        note: 'تُختصر x = x + 5 إلى x += 5؛ وما بعد = يُحسب كله كأنه داخل أقواس.',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        int balance = 1000;
        balance += 500;
        balance -= 200;
        balance *= 2;
        System.out.println(balance);
    }
}`,
      },
      {
        id: 'l2_inc_dec',
        command: '++x   x++   --x   x--',
        title: 'الزيادة والنقصان (Pre vs Post)',
        example: 'int a = 5; System.out.println(a++); // 5',
        note: '++x تزيد أولاً ثم تستخدم القيمة؛ x++ تستخدم القيمة الحالية أولاً ثم تزيد.',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        int x = 5;
        System.out.println(x++); // prints 5, x becomes 6
        System.out.println(++x); // x becomes 7, prints 7
        System.out.println(x--); // prints 7, x becomes 6
    }
}`,
      },
      {
        id: 'l2_widening',
        command: 'double d = myInt;',
        title: 'التوسيع التلقائي (Widening Casting)',
        example: 'int x = 9; double d = x; // 9.0',
        note: 'تحويل النوع الأصغر (int) إلى الأكبر (double) يتم تلقائياً بدون أقواس.',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        int small = 9;
        double big = small;
        System.out.println(big);
    }
}`,
      },
      {
        id: 'l2_narrowing',
        command: '(int) doubleValue',
        title: 'التضييق الإجباري (Narrowing Casting)',
        example: 'int whole = (int) 9.85; // 9',
        note: 'تحويل double إلى int يتطلب كتابة (int) قبل القيمة ويقص الكسر العشري دون تقريب.',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        double amount = 19.99;
        int pounds = (int) amount;
        System.out.println(pounds);
    }
}`,
      },
      {
        id: 'l2_ascii',
        command: "(char) 65  |  'A' + 32  |  '7' - '0'",
        title: 'حروف char وأرقام الـ ASCII',
        example: "char lower = (char) ('A' + 32); // 'a'",
        note: 'كل حرف له رقم ASCII (' + "'A'=65, 'a'=97, '0'=48" + ')؛ ونطرح \'0\' لتحويل رقم حرفي إلى int.',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        char upper = 'A';
        char lower = (char) (upper + 32);
        int digit = '7' - '0';
        System.out.println(lower);
        System.out.println(digit);
    }
}`,
      },
    ],
  },
  {
    id: 'lec3',
    lectureLabel: 'المحاضرة 3 — Scanner & Math Class',
    subtitle: 'استقبال المدخلات من لوحة المفاتيح عبر Scanner ودوال كلاس Math (مستشفى ملايكة الرحمة)',
    commands: [
      {
        id: 'l3_scanner_setup',
        command: 'import java.util.Scanner; / new Scanner(System.in)',
        title: 'استدعاء المكتبة وإنشاء كائن Scanner',
        example: 'Scanner input = new Scanner(System.in);',
        note: 'يُكتب import فوق الكلاس، ثم ننشئ كائن Scanner متصلاً بلوحة المفاتيح System.in.',
        defaultInputs: ['Judy'],
        starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        String name = input.next();
        System.out.println("Hello " + name);
    }
}`,
      },
      {
        id: 'l3_next_nextline',
        command: 'input.next()  |  input.nextLine()',
        title: 'قراءة كلمة واحدة أو سطر كامل',
        example: 'String word = input.next();',
        note: 'next() تقرأ كلمة واحدة وتقف عند المسافة، أما nextLine() فتقرأ السطر بالكامل.',
        defaultInputs: ['Hospital', 'Emergency Ward'],
        starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        String first = input.next();
        String full = input.nextLine();
        System.out.println(first);
        System.out.println(full);
    }
}`,
      },
      {
        id: 'l3_charat',
        command: 'input.next().charAt(0)',
        title: 'قراءة حرف واحد من المستخدم',
        example: 'char grade = input.next().charAt(0);',
        note: 'تقرأ الكلمة ثم تأخذ الحرف الأول منها (index 0) وتخزنه في char.',
        defaultInputs: ['A'],
        starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        char bloodGroup = input.next().charAt(0);
        System.out.println("Group: " + bloodGroup);
    }
}`,
      },
      {
        id: 'l3_next_nums',
        command: 'input.nextInt() | nextDouble() | nextFloat()',
        title: 'قراءة الأرقام الصحيحة والعشرية',
        example: 'int age = input.nextInt(); double temp = input.nextDouble();',
        note: 'nextInt() للأعداد الصحيحة، و nextDouble() / nextFloat() للأعداد العشرية.',
        defaultInputs: ['28', '37.5'],
        starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int age = input.nextInt();
        double temp = input.nextDouble();
        System.out.println("Age: " + age + ", Temp: " + temp);
    }
}`,
      },
      {
        id: 'l3_math_abs',
        command: 'Math.abs(x)',
        title: 'القيمة المطلقة (Absolute)',
        example: 'Math.abs(-15); // 15',
        note: 'تحوّل أي رقم سالب إلى موجب وتُبقي الموجب كما هو.',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        System.out.println(Math.abs(-15));
        System.out.println(Math.abs(-3.5));
    }
}`,
      },
      {
        id: 'l3_math_pow_sqrt',
        command: 'Math.pow(a, b)  |  Math.sqrt(x)',
        title: 'الأس والجذر التربيعي',
        example: 'Math.pow(3, 2); // 9.0 | Math.sqrt(25); // 5.0',
        note: 'كلتاهما تُرجعان double؛ مثالية لحساب الوتر: Math.sqrt(Math.pow(a,2) + Math.pow(b,2)).',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        double c = Math.sqrt(Math.pow(3, 2) + Math.pow(4, 2));
        System.out.println(c);
    }
}`,
      },
      {
        id: 'l3_math_round',
        command: 'Math.ceil(x)  |  Math.floor(x)  |  Math.round(x)',
        title: 'التقريب لأعلى ولأسفل وللأقرب',
        example: 'Math.ceil(4.2); // 5.0 | Math.floor(4.8); // 4.0',
        note: 'ceil تقرّب للأعلى دائماً، floor للأسفل دائماً، و round لأقرب عدد صحيح.',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        System.out.println(Math.ceil(4.2));
        System.out.println(Math.floor(4.8));
        System.out.println(Math.round(4.6));
    }
}`,
      },
      {
        id: 'l3_math_minmax',
        command: 'Math.max(a, b)  |  Math.min(a, b)',
        title: 'الأكبر والأصغر بين رقمين',
        example: 'Math.max(10, 25); // 25',
        note: 'تُرجعان القيمة الأكبر أو الأصغر بين قيمتين.',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        System.out.println(Math.max(12, 30));
        System.out.println(Math.min(12, 30));
    }
}`,
      },
      {
        id: 'l3_math_log_rand',
        command: 'Math.log10(x)  |  Math.random()',
        title: 'اللوغاريتم العشري والرقم العشوائي',
        example: 'Math.log10(100); // 2.0',
        note: 'log10 تحسب اللوغاريتم للأساس 10، و random() تُرجع رقماً عشوائياً بين 0.0 و 1.0.',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        System.out.println(Math.log10(100));
        System.out.println(Math.random());
    }
}`,
      },
      {
        id: 'l3_math_trig',
        command: 'Math.sin / cos / tan / toRadians / toDegrees',
        title: 'الدوال المثلثية وتحويل الزوايا',
        example: 'Math.sin(Math.toRadians(90)); // 1.0',
        note: 'الدوال المثلثية تأخذ الزاوية بالراديان، فنحول الدرجات بـ Math.toRadians().',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        double rad = Math.toRadians(90);
        System.out.println(Math.sin(rad));
        System.out.println(Math.toDegrees(Math.PI));
    }
}`,
      },
      {
        id: 'l3_math_const',
        command: 'Math.PI  |  Math.E',
        title: 'الثوابت الرياضية (PI و E)',
        example: 'double area = Math.PI * r * r;',
        note: 'ثوابت جاهزة داخل كلاس Math بدون أقواس.',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        System.out.println(Math.PI);
        System.out.println(Math.E);
    }
}`,
      },
    ],
  },
  {
    id: 'lec4',
    lectureLabel: 'المحاضرة 4 — If Statements',
    subtitle: 'معاملات المقارنة، جملة if و if-else، سلم else if، المعاملات المنطقية، و Nested if (زين بيه)',
    commands: [
      {
        id: 'l4_relational',
        command: '==   !=   <   <=   >   >=',
        title: 'معاملات المقارنة الستة',
        example: 'System.out.println(3 != 2); // true',
        note: 'تُرجع true أو false؛ وتذكري استخدام == للمقارنة داخل الشرط وليس =.',
        defaultInputs: [],
        starterCode: `public class Main {
    public static void main(String[] args) {
        int a = 5;
        if (a == 5) {
            System.out.println("Equal!");
        }
        if (a != 10) {
            System.out.println("Not 10!");
        }
    }
}`,
      },
      {
        id: 'l4_simple_if',
        command: 'if (condition) { ... }',
        title: 'جملة if البسيطة (وملاحظة السطر الواحد)',
        example: 'if (mark >= 50) System.out.println("you succeed");',
        note: 'تنفذ الكتلة إذا تحقق الشرط فقط؛ وإذا كان بداخلها أمر واحد يمكن حذف {}.',
        defaultInputs: ['75'],
        starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int mark = input.nextInt();
        if (mark >= 50) {
            System.out.println("you succeed");
        }
    }
}`,
      },
      {
        id: 'l4_if_else',
        command: 'if (cond) { ... } else { ... }',
        title: 'الاختيار الثنائي if - else (Even / Odd)',
        example: 'if (number % 2 == 0) ... else ...',
        note: 'يتنفذ مسار واحد فقط: إما if عند true أو else عند false.',
        defaultInputs: ['4'],
        starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int number = input.nextInt();
        if (number % 2 == 0) {
            System.out.println("The number is Even");
        } else {
            System.out.println("The number is odd");
        }
    }
}`,
      },
      {
        id: 'l4_elseif_ladder',
        command: 'if (...) { } else if (...) { } else { }',
        title: 'السلم الشرطي المتدرج (Grading Ladder)',
        example: 'if (mark >= 90) ... else if (mark >= 80) ... else ...',
        note: 'يختبر الشروط من الأعلى للأسفل ويتوقف عند أول شرط يتحقق (exactly 1 path).',
        defaultInputs: ['85'],
        starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int mark = input.nextInt();
        if (mark >= 90) {
            System.out.println("Your Grade is Excellent");
        } else if (mark >= 80) {
            System.out.println("Your Grade is Very Good");
        } else if (mark >= 60) {
            System.out.println("Your Grade is Pass");
        } else {
            System.out.println("Your Grade is Fail");
        }
    }
}`,
      },
      {
        id: 'l4_logical_ops',
        command: '&&   ||   !   (No Chaining)',
        title: 'المعاملات المنطقية وفحص النطاق',
        example: 'if (number >= 0 && number <= 100)',
        note: '&& (AND)، || (OR)، ! (NOT). ممنوع كتابة 0 <= x <= 100 في جافا.',
        defaultInputs: ['50'],
        starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int number = input.nextInt();
        if (number >= 0 && number <= 100) {
            System.out.println("The number is between 0 and 100");
        } else {
            System.out.println("The number is out of range");
        }
    }
}`,
      },
      {
        id: 'l4_nested_if',
        command: 'if (...) { if (...) { ... } }',
        title: 'الشروط المتداخلة (Nested if)',
        example: 'if (number > 0) { if (number % 2 == 0) ... }',
        note: 'الشرط الداخلي لا يُختبر إلا إذا تحقق الشرط الخارجي أولاً.',
        defaultInputs: ['24'],
        starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int number = input.nextInt();
        if (number > 0) {
            System.out.println("The number is positive");
            if (number % 2 == 0) {
                System.out.println("The number is Even");
            } else {
                System.out.println("The number is odd");
            }
        } else {
            System.out.println("The number is negative");
        }
    }
}`,
      },
    ],
  },
  {
    id: 'lec5',
    lectureLabel: 'المحاضرة 5 — Switch Statement',
    subtitle: 'جملة switch مع int و char، السقوط المتتالي، دمج الحالات، والقوائم الحسابية (ورشة الخواجة)',
    commands: [
      {
        id: 'l5_switch_int',
        command: 'switch (expr) { case 1: ... break; default: ... }',
        title: 'جملة switch مع الأعداد الصحيحة int',
        example: 'switch (place) { case 1: ... break; default: ... }',
        note: 'break; تخرج فوراً من switch، و default: تُنفذ إذا لم تطابق القيمة أي case.',
        defaultInputs: ['1'],
        starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int place = input.nextInt();
        switch (place) {
            case 1:
                System.out.println("You won the gold medal!!!");
                break;
            case 2:
                System.out.println("You earned a silver medal!");
                break;
            default:
                System.out.println("You did not win a medal. Sorry.");
        }
    }
}`,
      },
      {
        id: 'l5_switch_char',
        command: "switch (charVar) { case 'A': ... }",
        title: 'جملة switch مع الحروف char',
        example: "case 'A': System.out.println(\"Excellent\"); break;",
        note: "الحروف داخل case تُكتب بين علامتي تنصيص مفردتين 'A' وتُقرأ بـ next().charAt(0).",
        defaultInputs: ['A'],
        starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        char grade = input.next().charAt(0);
        switch (grade) {
            case 'A':
                System.out.println("Excellent");
                break;
            case 'B':
                System.out.println("Very Good");
                break;
            default:
                System.out.println("Wrong Input");
        }
    }
}`,
      },
      {
        id: 'l5_without_break',
        command: 'Program without break (Fall-through)',
        title: 'أثر غياب break; (السقوط المتتالي)',
        example: "case 'A': println(\"Excellent\"); // no break!",
        note: 'بدون break; يستمر البرنامج في تنفيذ الحالات التالية حتى يصادف أول break;.',
        defaultInputs: ['A'],
        starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        char grade = input.next().charAt(0);
        switch (grade) {
            case 'A':
                System.out.println("Excellent");
            case 'B':
                System.out.println("Very Good");
            case 'C':
                System.out.println("Good");
                break;
        }
    }
}`,
      },
      {
        id: 'l5_grouped_cases',
        command: 'case 40: case 60: ... break;',
        title: 'دمج الحالات المتشابهة (Grouped Cases)',
        example: 'case 40: case 60: System.out.println("1000 hours"); break;',
        note: 'نكتب الحالات المشتركة فوق بعضها بدون break بينها لمنع تكرار الكود.',
        defaultInputs: ['40'],
        starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int bright = input.nextInt();
        switch (bright) {
            case 25:
                System.out.println("Expected lifetime is 2500 hours");
                break;
            case 40:
            case 60:
                System.out.println("Expected lifetime is 1000 hours");
                break;
            default:
                System.out.println("Wrong Input");
        }
    }
}`,
      },
      {
        id: 'l5_menu_calc',
        command: 'Menu-driven switch Calculator',
        title: 'بناء القوائم الحسابية بـ switch',
        example: 'System.out.println("Sum = " + (a + b));',
        note: 'نقرأ choice ثم الرقمين، ونضع (a + b) بين قوسين في الطباعة.',
        defaultInputs: ['1', '30', '20'],
        starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int choice = input.nextInt();
        int n1 = input.nextInt();
        int n2 = input.nextInt();
        switch (choice) {
            case 1:
                System.out.println("The addition of the two numbers is " + (n1 + n2));
                break;
            case 2:
                System.out.println("The subtraction of the two numbers is " + (n1 - n2));
                break;
            case 3:
                System.out.println("The Multiplication of the two numbers is " + (n1 * n2));
                break;
            default:
                System.out.println("Wrong choice");
        }
    }
}`,
      },
    ],
  },
];
