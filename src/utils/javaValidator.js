function stripAndAnalyzeComments(raw) {
  let stripped = '';
  let i = 0;
  let hasSingleLineComment = false;
  let hasMultiLineComment = false;
  let hasJavadoc = false;

  while (i < raw.length) {
    const ch = raw[i];

    // Respect string literals "..."
    if (ch === '"') {
      stripped += ch;
      i += 1;
      while (i < raw.length) {
        const sCh = raw[i];
        stripped += sCh;
        if (sCh === '\\' && i + 1 < raw.length) {
          i += 1;
          stripped += raw[i];
          i += 1;
          continue;
        }
        if (sCh === '"') {
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }

    // Respect char literals '...'
    if (ch === "'") {
      stripped += ch;
      i += 1;
      while (i < raw.length) {
        const cCh = raw[i];
        stripped += cCh;
        if (cCh === '\\' && i + 1 < raw.length) {
          i += 1;
          stripped += raw[i];
          i += 1;
          continue;
        }
        if (cCh === "'") {
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }

    // Stray closing */ outside any block comment
    if (ch === '*' && raw[i + 1] === '/') {
      return { errorType: 'nested_or_unclosed_comment' };
    }

    // Single-line comment //
    if (ch === '/' && raw[i + 1] === '/') {
      hasSingleLineComment = true;
      stripped += '  ';
      i += 2;
      while (i < raw.length && raw[i] !== '\n') {
        stripped += ' ';
        i += 1;
      }
      continue;
    }

    // Multi-line /* ... */ or Javadoc /** ... */
    if (ch === '/' && raw[i + 1] === '*') {
      if (raw[i + 2] === '*' && raw[i + 3] !== '/') {
        hasJavadoc = true;
      } else {
        hasMultiLineComment = true;
      }
      stripped += '  ';
      i += 2;
      let closed = false;

      while (i < raw.length) {
        if (raw[i] === '/' && raw[i + 1] === '*') {
          return { errorType: 'nested_or_unclosed_comment' };
        }
        if (raw[i] === '*' && raw[i + 1] === '/') {
          stripped += '  ';
          i += 2;
          closed = true;
          break;
        }
        stripped += raw[i] === '\n' ? '\n' : ' ';
        i += 1;
      }

      if (!closed) {
        return { errorType: 'nested_or_unclosed_comment' };
      }
      continue;
    }

    stripped += ch;
    i += 1;
  }

  return {
    stripped,
    hasSingleLineComment,
    hasMultiLineComment,
    hasJavadoc,
  };
}

function parseJavaStringLiteral(str, startIndex) {
  let i = startIndex + 1;
  let result = '';
  let closed = false;

  while (i < str.length) {
    const ch = str[i];
    if (ch === '\\') {
      if (i + 1 >= str.length) {
        return { error: 'Unclosed escape sequence at end of string.' };
      }
      const next = str[i + 1];
      switch (next) {
        case 'n':
          result += '\n';
          break;
        case 't':
          result += '\t';
          break;
        case '"':
          result += '"';
          break;
        case '\\':
          result += '\\';
          break;
        case "'":
          result += "'";
          break;
        case 'b':
          result += '\b';
          break;
        case 'r':
          result += '\r';
          break;
        default:
          return { error: `Unknown escape sequence \\${next}` };
      }
      i += 2;
      continue;
    }

    if (ch === '"') {
      closed = true;
      i += 1;
      break;
    }

    result += ch;
    i += 1;
  }

  if (!closed) {
    return { error: 'Unclosed string literal (missing closing ").' };
  }

  return { value: result, endIndex: i };
}

function simulateConsoleBuffer(rawOutput) {
  const lines = [''];
  let lineIdx = 0;
  let cursor = 0;

  for (let i = 0; i < rawOutput.length; i += 1) {
    const ch = rawOutput[i];

    if (ch === '\n') {
      lineIdx += 1;
      if (lineIdx >= lines.length) {
        lines.push('');
      }
      cursor = 0;
      continue;
    }

    if (ch === '\r') {
      cursor = 0;
      continue;
    }

    if (ch === '\b') {
      if (cursor > 0) {
        const current = lines[lineIdx];
        lines[lineIdx] = current.slice(0, cursor - 1) + current.slice(cursor);
        cursor -= 1;
      }
      continue;
    }

    const current = lines[lineIdx];
    if (cursor < current.length) {
      lines[lineIdx] = current.slice(0, cursor) + ch + current.slice(cursor + 1);
    } else {
      lines[lineIdx] = current + ch;
    }
    cursor += 1;
  }

  return lines.join('\n');
}

const JAVA_RESERVED_KEYWORDS = new Set([
  'abstract', 'assert', 'boolean', 'break', 'byte', 'case', 'catch', 'char',
  'class', 'const', 'continue', 'default', 'do', 'double', 'else', 'enum',
  'extends', 'final', 'finally', 'float', 'for', 'goto', 'if', 'implements',
  'import', 'instanceof', 'int', 'interface', 'long', 'native', 'new',
  'package', 'private', 'protected', 'public', 'return', 'short', 'static',
  'strictfp', 'super', 'switch', 'synchronized', 'this', 'throw', 'throws',
  'transient', 'try', 'void', 'volatile', 'while', 'true', 'false', 'null',
]);

function extractMainBody(code) {
  const mainMatch =
    /\bpublic\s+static\s+void\s+main\s*\(\s*String\s*\[\s*\]\s*args\s*\)\s*\{/.exec(code);
  if (!mainMatch) return null;

  let i = mainMatch.index + mainMatch[0].length;
  let depth = 1;
  const start = i;

  while (i < code.length && depth > 0) {
    const ch = code[i];
    if (ch === '"' || ch === "'") {
      const quote = ch;
      i += 1;
      while (i < code.length) {
        if (code[i] === '\\') {
          i += 2;
          continue;
        }
        if (code[i] === quote) {
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }
    if (ch === '{') depth += 1;
    else if (ch === '}') depth -= 1;
    i += 1;
  }

  return code.slice(start, i - 1);
}

function splitStatements(body) {
  const statements = [];
  let current = '';
  let i = 0;

  while (i < body.length) {
    const ch = body[i];
    if (ch === '"' || ch === "'") {
      const quote = ch;
      current += ch;
      i += 1;
      while (i < body.length) {
        current += body[i];
        if (body[i] === '\\' && i + 1 < body.length) {
          i += 1;
          current += body[i];
          i += 1;
          continue;
        }
        if (body[i] === quote) {
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }

    if (ch === ';') {
      const trimmed = current.trim();
      if (trimmed) {
        statements.push(trimmed);
      }
      current = '';
      i += 1;
      continue;
    }

    current += ch;
    i += 1;
  }

  const leftover = current.trim();
  if (leftover) {
    return { statements, missingSemicolonStmt: leftover };
  }
  return { statements, missingSemicolonStmt: null };
}

function splitByPlusOutsideQuotes(expr) {
  const parts = [];
  let current = '';
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];
    if (ch === '"' || ch === "'") {
      const quote = ch;
      current += ch;
      i += 1;
      while (i < expr.length) {
        current += expr[i];
        if (expr[i] === '\\' && i + 1 < expr.length) {
          i += 1;
          current += expr[i];
          i += 1;
          continue;
        }
        if (expr[i] === quote) {
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }
    if (ch === '+') {
      parts.push(current.trim());
      current = '';
      i += 1;
      continue;
    }
    current += ch;
    i += 1;
  }
  parts.push(current.trim());
  return parts;
}

function evaluateStringConcatExpression(rawExpr, env) {
  const expr = rawExpr.trim();
  if (!expr.includes('+')) return { matched: false };

  const parts = splitByPlusOutsideQuotes(expr);
  if (parts.length < 2) return { matched: false };

  let hasStringPart = false;
  let combined = '';

  for (let i = 0; i < parts.length; i += 1) {
    const p = parts[i];
    if (!p) {
      return {
        error: true,
        diffMessage: 'تعبير دمج النصوص غير مكتمل حول علامة +.',
        mentorHint: 'تأكدي إن فيه قيمة أو متغير قبل وبعد كل علامة +!',
      };
    }

    if (p.startsWith('"')) {
      const parsed = parseJavaStringLiteral(p, 0);
      if (parsed.error || parsed.endIndex !== p.length) {
        return {
          error: true,
          diffMessage: 'نص غير مغلق في تعبير الدمج.',
          mentorHint: 'تأكدي إن كل نص مقفول بعلامتي تنصيص "..."!',
        };
      }
      hasStringPart = true;
      combined += parsed.value;
      continue;
    }

    if (p.startsWith("'") && p.endsWith("'") && p.length >= 3) {
      combined += p.slice(1, -1);
      continue;
    }

    if (/^-?\d+(\.\d+)?$/.test(p)) {
      combined += p;
      continue;
    }

    if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(p)) {
      if (!env.has(p)) {
        return {
          error: true,
          diffMessage: `Cannot find symbol: "${p}" غير معرف.`,
          mentorHint: `المتغير "${p}" لسه متعرّفش فوق! تأكدي من اسمه بالحرف.`,
        };
      }
      const entry = env.get(p);
      if (entry.type === 'String') hasStringPart = true;
      combined += String(entry.value);
      continue;
    }

    return { matched: false };
  }

  if (!hasStringPart) return { matched: false };
  return { matched: true, value: combined };
}

function evaluateArithmeticExpression(rawExpr, env) {
  const expr = rawExpr.trim();
  if (!/[+\-*/]/.test(expr)) return { matched: false };
  if (expr.includes('"') || expr.includes("'")) return { matched: false };

  // Tokenize numbers, identifiers, and +-*/
  const tokens = [];
  let i = 0;
  while (i < expr.length) {
    if (/\s/.test(expr[i])) {
      i += 1;
      continue;
    }
    if ('+-*/'.includes(expr[i])) {
      tokens.push({ type: 'op', value: expr[i] });
      i += 1;
      continue;
    }
    if (/[0-9]/.test(expr[i])) {
      let numStr = '';
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        numStr += expr[i];
        i += 1;
      }
      const num = Number(numStr);
      if (Number.isNaN(num)) return { error: true, diffMessage: 'تعبير حسابي غير صالح.' };
      tokens.push({ type: 'num', value: num });
      continue;
    }
    if (/[a-zA-Z_$]/.test(expr[i])) {
      let id = '';
      while (i < expr.length && /[a-zA-Z0-9_$]/.test(expr[i])) {
        id += expr[i];
        i += 1;
      }
      if (!env.has(id)) {
        return {
          error: true,
          diffMessage: `Cannot find symbol: "${id}" غير معرف.`,
          mentorHint: `الخانة "${id}" لسه متعرّفتش فوق! تأكدي من كتابة اسم الخانة بالحرف.`,
        };
      }
      const val = Number(env.get(id).value);
      if (Number.isNaN(val)) {
        return {
          error: true,
          diffMessage: `لا يمكن إجراء عملية حسابية على "${id}".`,
          mentorHint: `الخانة "${id}" مش رقم، فمينفعش نجمعها أو نضربها حسابياً!`,
        };
      }
      tokens.push({ type: 'num', value: val });
      continue;
    }
    return { matched: false };
  }

  if (tokens.length < 3 || tokens[0].type !== 'num') return { matched: false };

  // First pass: * and /
  const pass1 = [tokens[0].value];
  const ops1 = [];
  for (let idx = 1; idx < tokens.length; idx += 2) {
    const opTok = tokens[idx];
    const numTok = tokens[idx + 1];
    if (!opTok || opTok.type !== 'op' || !numTok || numTok.type !== 'num') {
      return { error: true, diffMessage: 'صيغة العملية الحسابية غير مكتملة.' };
    }
    if (opTok.value === '*' || opTok.value === '/') {
      const prev = pass1.pop();
      if (opTok.value === '/' && numTok.value === 0) {
        return {
          error: true,
          diffMessage: 'ArithmeticException: / by zero',
          mentorHint: 'مينفعش نقسم على صفر أبداً!',
        };
      }
      pass1.push(opTok.value === '*' ? prev * numTok.value : Math.trunc(prev / numTok.value));
    } else {
      ops1.push(opTok.value);
      pass1.push(numTok.value);
    }
  }

  // Second pass: + and -
  let total = pass1[0];
  for (let idx = 0; idx < ops1.length; idx += 1) {
    total = ops1[idx] === '+' ? total + pass1[idx + 1] : total - pass1[idx + 1];
  }

  return { matched: true, value: String(total) };
}

function validateValueForType(type, rawVal, varName, env = new Map()) {
  const val = rawVal.trim();

  if (type === 'int' || type === 'double' || type === 'long' || type === 'float') {
    const arith = evaluateArithmeticExpression(val, env);
    if (arith.error) return arith;
    if (arith.matched) {
      return { error: false, value: arith.value };
    }
  }

  if (type === 'int' || type === 'long') {
    if (val.startsWith('"') && val.endsWith('"')) {
      return {
        error: true,
        diffMessage: `TypeMismatch: لا يمكن وضع نص ${val} في خانة ${type}.`,
        mentorHint:
          'طالما حطيتي علامتين تنصيص " " يبقى ده كلام String مش رقم أو صح وغلط!',
      };
    }
    if (/^-?\d+\.\d+/.test(val)) {
      return {
        error: true,
        diffMessage: `TypeMismatch: ${val} يحتوي على كسر عشري ولا يصلح لـ ${type}.`,
        mentorHint:
          'عدد البروش رقم صحيح int؛ الكسور مكانها خانة double!',
      };
    }
    if (!/^-?\d+[lL]?$/.test(val)) {
      return {
        error: true,
        diffMessage: `قيمة غير صالحة لـ ${type}: ${val}`,
        mentorHint: `اكتبي رقم صحيح جوه خانة ${type} (زي 4 أو 5) لـ ${varName}.`,
      };
    }
    return { error: false, value: val.replace(/[lL]$/, '') };
  }

  if (type === 'double' || type === 'float') {
    if (val.startsWith('"') && val.endsWith('"')) {
      return {
        error: true,
        diffMessage: `TypeMismatch: لا يمكن وضع نص ${val} في خانة ${type}.`,
        mentorHint:
          'طالما حطيتي علامتين تنصيص " " يبقى ده كلام String مش رقم أو صح وغلط!',
      };
    }
    if (!/^-?\d+(\.\d+)?[fF]?$/.test(val)) {
      return {
        error: true,
        diffMessage: `قيمة غير صالحة لـ ${type}: ${val}`,
        mentorHint: `خانة ${type} بتاخد أرقام عشرية أو صحيحة بدون تنصيص (زي 150.5).`,
      };
    }
    return { error: false, value: val.replace(/[fF]$/, '') };
  }

  if (type === 'char') {
    if (val.startsWith('"') && val.endsWith('"')) {
      return {
        error: true,
        diffMessage: `TypeMismatch: char يستخدم علامتي تنصيص فرديتين '...' وليس "...".`,
        mentorHint: "char حرف واحد بين علامتين فرديتين 'M' بس!",
      };
    }
    const charMatch = val.match(/^'([^'\\]|\\.)'$/);
    if (!charMatch) {
      return {
        error: true,
        diffMessage: `قيمة char غير صالحة: ${val}`,
        mentorHint: "char حرف واحد بين علامتين فرديتين 'M' بس!",
      };
    }
    return { error: false, value: charMatch[1] };
  }

  if (type === 'boolean') {
    if (val.startsWith('"') && val.endsWith('"')) {
      return {
        error: true,
        diffMessage: `TypeMismatch: boolean لا يأخذ علامات تنصيص (${val}).`,
        mentorHint:
          'طالما حطيتي علامتين تنصيص " " يبقى ده كلام String مش رقم أو صح وغلط!',
      };
    }
    if (val !== 'true' && val !== 'false') {
      return {
        error: true,
        diffMessage: `قيمة boolean غير صالحة: ${val}`,
        mentorHint: 'خانة boolean فيها حالتين بس: true أو false (من غير تنصيص).',
      };
    }
    return { error: false, value: val };
  }

  if (type === 'String') {
    if (val.includes('+')) {
      const concat = evaluateStringConcatExpression(val, env);
      if (concat.error) return concat;
      if (concat.matched) {
        return { error: false, value: concat.value };
      }
    }
    if (!val.startsWith('"')) {
      return {
        error: true,
        diffMessage: `TypeMismatch: String يجب أن يوضع بين علامتي تنصيص "...".`,
        mentorHint: `أي نص في صندوق String لازم يتحط بين علامتي تنصيص مزدوجتين "..." (زي "Latte").`,
      };
    }
    const parsed = parseJavaStringLiteral(val, 0);
    if (parsed.error || parsed.endIndex !== val.length) {
      return {
        error: true,
        diffMessage: 'نص String غير مغلق بشكل صحيح.',
        mentorHint: 'تأكدي إن النص مقفول بعلامة تنصيص " في الآخر.',
      };
    }
    return { error: false, value: parsed.value };
  }

  return { error: false, value: val };
}

function validateIdentifierName(varName) {
  if (/^[0-9]/.test(varName)) {
    return {
      valid: false,
      diffMessage: `اسم المتغير "${varName}" يبدأ برقم — ممنوع في جافا.`,
      mentorHint: `القانون التاني للتسمية: ممنوع أي اسم يبدأ برقم زي "${varName}"! ابدئيه بحرف أو _ أو $.`,
    };
  }
  if (JAVA_RESERVED_KEYWORDS.has(varName)) {
    return {
      valid: false,
      diffMessage: `اسم المتغير "${varName}" كلمة محجوزة في جافا.`,
      mentorHint: `القانون الرابع للتسمية: "${varName}" كلمة محجوزة ملك لغة جافا وممنوع نسمي بيها متغير!`,
    };
  }
  if (!/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(varName)) {
    return {
      valid: false,
      diffMessage: `اسم المتغير "${varName}" يحتوي على مسافة أو رمز ممنوع.`,
      mentorHint: `القانون التالت للتسمية: ممنوع المسافات أو الرموز الخاصة (زي - أو + أو .) في اسم المتغير "${varName}".`,
    };
  }
  return { valid: true };
}

function executeMainStatements(mainBody) {
  const split = splitStatements(mainBody);
  if (split.missingSemicolonStmt) {
    return {
      errorType: 'missing_semicolon',
      diffMessage: 'الفاصلة المنقوطة ; مفقودة في نهاية السطر.',
      mentorHint:
        'نسيتي الفاصلة المنقوطة ; في آخر السطر! جافا لازم تشوف ; عشان تعرف إن الأمر انتهى.',
    };
  }

  const env = new Map();
  const reassignedVars = new Set();
  let rawCombined = '';
  let hasPrintCall = false;

  for (let idx = 0; idx < split.statements.length; idx += 1) {
    const stmt = split.statements[idx];

    // Lowercase string check
    if (/^(?:final\s+)?string\s+/.test(stmt)) {
      return {
        errorType: 'case_error',
        diffMessage: 'CaseSensitivityError: string يجب أن تبدأ بحرف S كبير (String).',
        mentorHint:
          'خلي بالك من الـ Case Sensitivity! نوع النصوص لازم يتكتب بحرف S كبير: String مش string.',
      };
    }

    // Lowercase system.out check
    if (/^system\.out\.(print|println)\b/.test(stmt)) {
      return {
        errorType: 'case_error',
        diffMessage: 'تمت كتابة system بحرف صغير بدل System.',
        mentorHint:
          'وقعتي في فخ الـ Case Sensitive يا بشمهندسة! كلمة System لازم تبدأ بحرف S كبير.',
      };
    }

    // Print statement
    const printMatch = stmt.match(/^System\.out\.(println|print)\s*\(([\s\S]*)\)$/);
    if (printMatch) {
      hasPrintCall = true;
      const method = printMatch[1];
      const arg = printMatch[2].trim();

      if (arg === '') {
        if (method === 'print') {
          return {
            errorType: 'empty_print',
            diffMessage: 'Compile Error: System.out.print() cannot be empty.',
            mentorHint:
              'خدي بالك! println() فاضية مسموحة وبتسيب سطر فاضي، لكن print() فاضية بتوقف البرنامج بـ Compile Error!',
          };
        }
        rawCombined += '\n';
        continue;
      }

      if (arg.includes('+')) {
        const concatArg = evaluateStringConcatExpression(arg, env);
        if (concatArg.error) {
          return {
            errorType: 'invalid_expr',
            diffMessage: concatArg.diffMessage,
            mentorHint: concatArg.mentorHint,
          };
        }
        if (concatArg.matched) {
          rawCombined += concatArg.value;
          if (method === 'println') rawCombined += '\n';
          continue;
        }
      }

      if (arg.startsWith('"')) {
        const parsed = parseJavaStringLiteral(arg, 0);
        if (parsed.error || parsed.endIndex !== arg.length) {
          return {
            errorType: 'invalid_string',
            diffMessage: 'صيغة النص داخل أمر الطباعة غير سليمة (تأكدي من "..." و \\").',
            mentorHint:
              'تأكدي إن النص محطوط بين "..." ولو عايزة تطبعي علامة تنصيص جواه اكتبي قبلها \\" عشان متقفلش النص!',
          };
        }
        rawCombined += parsed.value;
        if (method === 'println') rawCombined += '\n';
        continue;
      }

      if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(arg)) {
        if (!env.has(arg)) {
          return {
            errorType: 'unknown_var',
            diffMessage: `Cannot find symbol: المتغير "${arg}" غير معرف.`,
            mentorHint: `المتغير "${arg}" لسه متعملوش صندوق، أو لو قصدك تطبعي الكلمة نفسها حطيها بين "..."!`,
          };
        }
        rawCombined += String(env.get(arg).value);
        if (method === 'println') rawCombined += '\n';
        continue;
      }

      const arithArg = evaluateArithmeticExpression(arg, env);
      if (arithArg.error) {
        return {
          errorType: 'invalid_expr',
          diffMessage: arithArg.diffMessage,
          mentorHint: arithArg.mentorHint || 'تأكدي من كتابة العملية الحسابية صح!',
        };
      }
      if (arithArg.matched) {
        rawCombined += arithArg.value;
        if (method === 'println') rawCombined += '\n';
        continue;
      }

      return {
        errorType: 'invalid_string',
        diffMessage: 'أمر الطباعة غير مفهوم.',
        mentorHint: 'جوه println اكتبي نص بين "..." أو اسم متغير متعرف فوق من غير تنصيص!',
      };
    }

    // Variable declaration: (final)? type name = value
    const declMatch = stmt.match(
      /^(final\s+)?(int|double|char|boolean|String|long|float)\s+([^=]+?)\s*=\s*([\s\S]+)$/
    );
    if (declMatch) {
      const isFinal = Boolean(declMatch[1]);
      const varType = declMatch[2];
      const varName = declMatch[3].trim();
      const rawVal = declMatch[4].trim();

      const idCheck = validateIdentifierName(varName);
      if (!idCheck.valid) {
        return {
          errorType: 'invalid_identifier',
          diffMessage: idCheck.diffMessage,
          mentorHint: idCheck.mentorHint,
        };
      }

      if (env.has(varName)) {
        return {
          errorType: 'duplicate_var',
          diffMessage: `DuplicateVariable: المتغير "${varName}" تم تعريفه مسبقاً.`,
          mentorHint: `خانة ${varName} موجودة خلاص! لما تبدّلي القيمة اكتبي ${varName} = ${rawVal}; من غير كلمة ${varType}!`,
        };
      }

      const valCheck = validateValueForType(varType, rawVal, varName, env);
      if (valCheck.error) {
        return {
          errorType: 'type_mismatch',
          diffMessage: valCheck.diffMessage,
          mentorHint: valCheck.mentorHint,
        };
      }

      env.set(varName, { type: varType, value: valCheck.value, isFinal });
      continue;
    }

    // Reassignment: name = newValue
    const reassignMatch = stmt.match(/^([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=\s*([\s\S]+)$/);
    if (reassignMatch) {
      const varName = reassignMatch[1];
      const rawVal = reassignMatch[2].trim();

      if (!env.has(varName)) {
        return {
          errorType: 'unknown_var',
          diffMessage: `Cannot find symbol: المتغير "${varName}" غير معرف.`,
          mentorHint: `مينفعش تغيّري قيمة ${varName} قبل ما تعملي الصندوق بتاعه الأول بالنوع بتاعه!`,
        };
      }

      const existing = env.get(varName);
      if (existing.isFinal) {
        return {
          errorType: 'final_reassign',
          diffMessage: `Cannot assign a value to final variable "${varName}".`,
          mentorHint: `الصندوق ${varName} مقفول بـ final ومينفعش يتغير بعد ما اتعمل!`,
        };
      }

      const valCheck = validateValueForType(existing.type, rawVal, varName, env);
      if (valCheck.error) {
        return {
          errorType: 'type_mismatch',
          diffMessage: valCheck.diffMessage,
          mentorHint: valCheck.mentorHint,
        };
      }

      env.set(varName, { ...existing, value: valCheck.value });
      reassignedVars.add(varName);
    }
  }

  return {
    env,
    reassignedVars,
    rawCombined,
    hasPrintCall,
  };
}

export function validateJavaProgram(
  code,
  {
    expectedClassName,
    expectedOutput,
    requiredTokens = [],
    requiredDeclarations = [],
    requiredVariableTypes = [],
    requireReassignment = false,
    requiredOperators = [],
    requireStringConcat = false,
    requireSingleLineComment = false,
    requireMultiLineComment = false,
    requireJavadoc = false,
    mustKeepCodeText = [],
  }
) {
  const raw = code || '';
  const trimmed = raw.trim();

  const buildResult = ({
    passed = false,
    actualOutput = '',
    diffMessage = '',
    checks = [],
    mentorHint = '',
    errorType = null,
  }) => ({
    passed,
    actualOutput,
    expectedOutput,
    diffMessage,
    checks,
    mentorHint,
    errorType,
  });

  if (!trimmed) {
    return buildResult({
      diffMessage: 'المحرر فارغ — لم يتم كتابة أي كود بعد.',
      checks: [{ label: 'كتابة الكود داخل المحرر', passed: false }],
      mentorHint: `المحرر لسه فاضي يا بشمهندسة! ابدئي بكتابة هيكل الكلاس الأول: public class ${expectedClassName} { ... }`,
      errorType: 'empty_code',
    });
  }

  // 0. Strip & validate comments first
  const commentInfo = stripAndAnalyzeComments(raw);
  if (commentInfo.errorType === 'nested_or_unclosed_comment') {
    return buildResult({
      diffMessage: 'Syntax Error: تعليق /* */ غير مغلق أو متداخل.',
      mentorHint:
        'خدي بالك! مينفعش نحط تعليق /* */ جوه تعليق /* */ تاني؛ لأن أول */ بيقفل التعليق الكبير ويسيب الباقي يضرب خطأ!',
      errorType: commentInfo.errorType,
    });
  }

  const activeCode = commentInfo.stripped;

  // 1. Check public class <expectedClassName>
  const exactClassRegex = new RegExp(`\\bpublic\\s+class\\s+${expectedClassName}\\b`);
  const hasExactClass = exactClassRegex.test(activeCode);
  const lowerClassRegex = new RegExp(`\\bclass\\s+${expectedClassName}\\b`, 'i');

  if (!hasExactClass) {
    if (lowerClassRegex.test(activeCode)) {
      return buildResult({
        diffMessage: `اسم الكلاس غير مطابق لحالة الأحرف (Expected: ${expectedClassName}).`,
        mentorHint: `خلي بالك من الـ Case Sensitivity يا بشمهندسة! اسم الكلاس لازم يطابق اسم الملف (${expectedClassName}.java) بالحرف، يعني لازم أول حرف يكون كبير.`,
        errorType: 'class_case_mismatch',
      });
    }
    return buildResult({
      diffMessage: `تعريف الكلاس public class ${expectedClassName} غير موجود.`,
      mentorHint: `لازم تبدئي الكود بتعريف الكلاس بنفس اسم الملف: public class ${expectedClassName} {`,
      errorType: 'missing_class',
    });
  }

  // 2. Check balanced curly braces
  let balance = 0;
  let openCount = 0;
  let negativeBalance = false;
  for (let i = 0; i < activeCode.length; i += 1) {
    if (activeCode[i] === '{') {
      balance += 1;
      openCount += 1;
    } else if (activeCode[i] === '}') {
      balance -= 1;
      if (balance < 0) {
        negativeBalance = true;
        break;
      }
    }
  }
  if (negativeBalance || balance !== 0 || openCount < 2) {
    return buildResult({
      diffMessage: 'الأقواس المعقوفة { } غير متوازنة أو غير مكتملة.',
      mentorHint:
        'راجعي الأقواس المعقوفة { } يا بشمهندسة؛ كل علبة (الكلاس ودالة main) لازم تتفتح بـ { وتتقفل بـ }.',
      errorType: 'unbalanced_braces',
    });
  }

  // 3. Check main method signature
  const mainBody = extractMainBody(activeCode);
  if (mainBody === null) {
    if (/\bmain\s*\(\s*string\b/.test(activeCode)) {
      return buildResult({
        diffMessage: 'كلمة string مكتوبة بحرف صغير بدل String.',
        mentorHint:
          'خلي بالك! كلمة String في (String[] args) لازم تبدأ بحرف S كبير عشان جافا Case Sensitive.',
        errorType: 'main_string_case_error',
      });
    }
    return buildResult({
      diffMessage: 'توقيع دالة البداية main(String[] args) غير سليم أو ناقص.',
      mentorHint:
        'جافا بتدور على زرار البداية بالظبط كده: public static void main(String[] args) { ... }',
      errorType: 'missing_main_method',
    });
  }

  // 4. Execute statements inside main sequentially
  const exec = executeMainStatements(mainBody);
  if (exec.errorType) {
    return buildResult({
      diffMessage: exec.diffMessage,
      mentorHint: exec.mentorHint,
      errorType: exec.errorType,
    });
  }

  if (!exec.hasPrintCall) {
    return buildResult({
      diffMessage: 'لا يوجد أي أمر طباعة System.out.print أو System.out.println.',
      mentorHint:
        'جوه دالة main، اكتبي أوامر الطباعة System.out.println(...) عشان تطبع على الشاشة.',
      errorType: 'missing_print_call',
    });
  }

  const simulated = simulateConsoleBuffer(exec.rawCombined);
  const actualOutput = simulated.replace(/\n$/, '');
  const normalizedExpected = expectedOutput.replace(/\n$/, '');

  // Check mustKeepCodeText in raw code
  const missingKeptText = mustKeepCodeText.filter((txt) => !raw.includes(txt));
  if (missingKeptText.length > 0) {
    return buildResult({
      passed: false,
      actualOutput,
      diffMessage: `تم حذف النص المطلوب الحفاظ عليه معطّلاً: ${missingKeptText.join(', ')}`,
      mentorHint:
        'متحذفيش سطر العرض القديم يا بشمهندسة! مدام هناء عايزة تحتفظ بيه في الكود بس معطّل بتعليق.',
      errorType: 'missing_kept_code',
    });
  }

  // Check required comment types
  if (requireJavadoc && !commentInfo.hasJavadoc) {
    return buildResult({
      passed: false,
      actualOutput,
      diffMessage: 'توثيق Javadoc (/** ... */) مفقود فوق الكلاس.',
      mentorHint: `أضيفي تعليق التوثيق الرسمي /** ... */ فوق public class ${expectedClassName}!`,
      errorType: 'missing_javadoc',
    });
  }

  if (requireMultiLineComment && !commentInfo.hasMultiLineComment) {
    return buildResult({
      passed: false,
      actualOutput,
      diffMessage: 'تعليق متعدد الأسطر /* ... */ غير موجود.',
      mentorHint: 'استخدمي تعليق /* ... */ لتعطيل السطرين مع بعض بدل حذفهم!',
      errorType: 'missing_multiline_comment',
    });
  }

  if (requireSingleLineComment && !commentInfo.hasSingleLineComment) {
    return buildResult({
      passed: false,
      actualOutput,
      diffMessage: 'تعليق السطر الواحد // غير موجود.',
      mentorHint: 'استخدمي تعليق السطر الواحد // لتعطيل السطر المطلوب!',
      errorType: 'missing_singleline_comment',
    });
  }

  // Check requiredTokens
  const missingTokens = requiredTokens.filter((token) => !raw.includes(token));
  if (missingTokens.length > 0) {
    return buildResult({
      passed: false,
      actualOutput,
      diffMessage: `المطلوب استخدام الرموز: ${missingTokens.join(' , ')} داخل الكود.`,
      mentorHint: `شطورة، بس لازم تستخدمي رموز الهروب المطلوبة (${missingTokens.join(' و ')}) في الكود بدل المسافات اليدوية!`,
      errorType: 'missing_required_tokens',
    });
  }

  // Check requiredDeclarations & requiredVariableTypes
  const foundTypes = new Set(Array.from(exec.env.values()).map((v) => v.type));
  const neededTypes = [
    ...requiredDeclarations.map((d) => d.type),
    ...requiredVariableTypes,
  ];
  for (let i = 0; i < neededTypes.length; i += 1) {
    const t = neededTypes[i];
    if (!foundTypes.has(t)) {
      return buildResult({
        passed: false,
        actualOutput,
        diffMessage: `مطلوب تعريف متغير من نوع ${t}.`,
        mentorHint: `اتأكدي إنك عرّفتي صندوق من نوع ${t} جوه دالة main!`,
        errorType: 'missing_variable_type',
      });
    }
  }

  if (requireReassignment && exec.reassignedVars.size === 0) {
    return buildResult({
      passed: false,
      actualOutput,
      diffMessage: 'لم يتم تحديث قيمة أي متغير بعد تعريفه.',
      mentorHint:
        'لا تنسي تبدّلي لون الليب ستيك في سطر لوحده: lipstick = "Red"; من غير كلمة String!',
      errorType: 'missing_reassignment',
    });
  }

  // Check requiredOperators & requireStringConcat
  const opsToCheck = requireStringConcat
    ? Array.from(new Set([...requiredOperators, '+']))
    : requiredOperators;
  const missingOps = opsToCheck.filter((op) => !activeCode.includes(op));
  if (missingOps.length > 0) {
    return buildResult({
      passed: false,
      actualOutput,
      diffMessage: `مطلوب استخدام العلامة: ${missingOps.join(' ')}`,
      mentorHint: `استخدمي علامة ${missingOps.join(' ')} عشان تدمجي القيم بدل ما تكتبي النتيجة بإيدك!`,
      errorType: 'missing_required_operator',
    });
  }

  if (actualOutput !== normalizedExpected) {
    let diffMessage = 'المخرج الفعلي لا يطابق المطلوب.';
    if (actualOutput.replace(/\s+/g, '') === normalizedExpected.replace(/\s+/g, '')) {
      diffMessage = 'الاختلاف في المسافات أو الأسطر الجديدة.';
    } else if (actualOutput.toLowerCase() === normalizedExpected.toLowerCase()) {
      diffMessage = 'اختلاف في حالة الأحرف (Capital/Small) في النص المطبوع.';
    }

    return buildResult({
      passed: false,
      actualOutput,
      diffMessage,
      mentorHint:
        'الكود اشتغل، بس المخرجات لسه فيها فرق بسيط عن المطلوب. بصي في جدول المقارنة فوق وعدّليه!',
      errorType: 'output_mismatch',
    });
  }

  return buildResult({
    passed: true,
    actualOutput,
    diffMessage: '',
    checks: [{ label: 'تشغيل ومطابقة جميع الأسطر', passed: true }],
    mentorHint: '',
  });
}
