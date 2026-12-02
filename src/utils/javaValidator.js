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

function findMatchingParen(str, openIdx) {
  let depth = 0;
  for (let k = openIdx; k < str.length; k += 1) {
    const ch = str[k];
    if (ch === '"' || ch === "'") {
      k += 1;
      while (k < str.length) {
        if (str[k] === '\\') k += 2;
        else if (str[k] === ch) break;
        else k += 1;
      }
      continue;
    }
    if (ch === '(') depth += 1;
    else if (ch === ')') {
      depth -= 1;
      if (depth === 0) return k;
    }
  }
  return -1;
}

function findMatchingBrace(str, openIdx) {
  let depth = 0;
  for (let k = openIdx; k < str.length; k += 1) {
    const ch = str[k];
    if (ch === '"' || ch === "'") {
      k += 1;
      while (k < str.length) {
        if (str[k] === '\\') k += 2;
        else if (str[k] === ch) break;
        else k += 1;
      }
      continue;
    }
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) return k;
    }
  }
  return -1;
}

function detectIfExamTraps(activeCode) {
  let i = 0;
  while (i < activeCode.length) {
    const ch = activeCode[i];
    if (ch === '"' || ch === "'") {
      i += 1;
      while (i < activeCode.length) {
        if (activeCode[i] === '\\') i += 2;
        else if (activeCode[i] === ch) {
          i += 1;
          break;
        } else i += 1;
      }
      continue;
    }
    const rest = activeCode.slice(i);
    const ifMatch = rest.match(/^(?:\belse\s+)?\bif\s*\(/);
    if (ifMatch && (i === 0 || !/[A-Za-z0-9_$]/.test(activeCode[i - 1]))) {
      const openParen = i + ifMatch[0].length - 1;
      const closeParen = findMatchingParen(activeCode, openParen);
      if (closeParen !== -1) {
        const cond = activeCode.slice(openParen + 1, closeParen).trim();
        // Trap 1: Semicolon immediately after if (...)
        const afterParen = activeCode.slice(closeParen + 1).trimStart();
        if (afterParen.startsWith(';')) {
          return {
            errorType: 'if_semicolon_trap',
            diffMessage: 'تم وضع فاصلة منقوطة ; مباشرة بعد شرط if.',
            mentorHint:
              'انتبهي يا بشمهندسة! وضع فاصلة منقوطة ; بعد القوس مباشرة ينهي جملة if ويجعل الكود الذي تحتها يتنفذ دائماً بغض النظر عن الشرط.',
          };
        }
        // Trap 2: Single '=' instead of '==' inside if (...)
        const strippedQuotes = cond.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '');
        if (/(?<![=!<>])=(?!=)/.test(strippedQuotes)) {
          return {
            errorType: 'if_assignment_trap',
            diffMessage: 'استخدام = بدل == داخل شرط if.',
            mentorHint:
              'انتبهي! a = b تضع قيمة b داخل a، أما للمقارنة هل يساويه أم لا نستخدم ==.',
          };
        }
        i = closeParen + 1;
        continue;
      }
    }
    i += 1;
  }
  return null;
}

function stripOuterParens(expr) {
  let s = expr.trim();
  while (s.startsWith('(') && s.endsWith(')')) {
    const closeIdx = findMatchingParen(s, 0);
    if (closeIdx === s.length - 1) {
      s = s.slice(1, -1).trim();
    } else {
      break;
    }
  }
  return s;
}

function findTopLevelBinaryOp(expr, op) {
  let depth = 0;
  for (let i = 0; i <= expr.length - op.length; i += 1) {
    const ch = expr[i];
    if (ch === '"' || ch === "'") {
      i += 1;
      while (i < expr.length) {
        if (expr[i] === '\\') i += 2;
        else if (expr[i] === ch) break;
        else i += 1;
      }
      continue;
    }
    if (ch === '(') depth += 1;
    else if (ch === ')') depth -= 1;
    else if (depth === 0 && expr.slice(i, i + op.length) === op) {
      return i;
    }
  }
  return -1;
}

function evaluateBooleanExpression(rawCond, env) {
  const cond = stripOuterParens(rawCond);
  if (cond === 'true') return { matched: true, value: true };
  if (cond === 'false') return { matched: true, value: false };
  if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(cond) && env.has(cond)) {
    const entry = env.get(cond);
    if (entry.type === 'boolean') {
      return { matched: true, value: entry.value === 'true' };
    }
  }

  // 1. Logical OR (||) — lowest precedence
  const orIdx = findTopLevelBinaryOp(cond, '||');
  if (orIdx !== -1) {
    const leftRes = evaluateBooleanExpression(cond.slice(0, orIdx), env);
    if (leftRes.error) return leftRes;
    const rightRes = evaluateBooleanExpression(cond.slice(orIdx + 2), env);
    if (rightRes.error) return rightRes;
    return { matched: true, value: Boolean(leftRes.value || rightRes.value) };
  }

  // 2. Logical AND (&&)
  const andIdx = findTopLevelBinaryOp(cond, '&&');
  if (andIdx !== -1) {
    const leftRes = evaluateBooleanExpression(cond.slice(0, andIdx), env);
    if (leftRes.error) return leftRes;
    const rightRes = evaluateBooleanExpression(cond.slice(andIdx + 2), env);
    if (rightRes.error) return rightRes;
    return { matched: true, value: Boolean(leftRes.value && rightRes.value) };
  }

  // 3. Logical NOT (!)
  if (cond.startsWith('!') && !cond.startsWith('!=')) {
    const innerRes = evaluateBooleanExpression(cond.slice(1), env);
    if (innerRes.error) return innerRes;
    return { matched: true, value: !innerRes.value };
  }

  // 4. Detect chained comparisons trap (e.g. 2 <= x <= 10)
  const strippedQuotes = cond.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '');
  const relMatches = strippedQuotes.match(/<=|>=|==|!=|<|>/g);
  if (relMatches && relMatches.length >= 2) {
    return {
      error: true,
      errorType: 'chained_comparison_trap',
      diffMessage: `ممنوع ربط المقارنات في جافا مثل (${cond}).`,
      mentorHint:
        'ممنوع في الجافا ربط المقارنات مثل الجبر (2 <= x <= 10)! ادمجيها باستخدام && مثل (x >= 2 && x <= 10).',
    };
  }

  const ops = ['==', '!=', '>=', '<=', '>', '<'];
  for (let o = 0; o < ops.length; o += 1) {
    const op = ops[o];
    // Find op outside quotes/parens
    let depth = 0;
    for (let i = 0; i <= cond.length - op.length; i += 1) {
      const ch = cond[i];
      if (ch === '"' || ch === "'") {
        i += 1;
        while (i < cond.length) {
          if (cond[i] === '\\') i += 2;
          else if (cond[i] === ch) break;
          else i += 1;
        }
        continue;
      }
      if (ch === '(') depth += 1;
      else if (ch === ')') depth -= 1;
      else if (depth === 0 && cond.slice(i, i + op.length) === op) {
        // Ensure '>' or '<' isn't part of '>=' or '<='
        if ((op === '>' || op === '<') && cond[i + 1] === '=') continue;
        const leftStr = cond.slice(0, i).trim();
        const rightStr = cond.slice(i + op.length).trim();
        if ((op === '==' || op === '!=') && (leftStr === 'true' || leftStr === 'false' || rightStr === 'true' || rightStr === 'false')) {
          const lBool = evaluateBooleanExpression(leftStr, env);
          const rBool = evaluateBooleanExpression(rightStr, env);
          if (lBool.matched && rBool.matched) {
            return { matched: true, value: op === '==' ? lBool.value === rBool.value : lBool.value !== rBool.value };
          }
        }
        const lEval = evaluateArithmeticExpression(leftStr, env, { allowSingle: true });
        const rEval = evaluateArithmeticExpression(rightStr, env, { allowSingle: true });
        if (lEval.error) return lEval;
        if (rEval.error) return rEval;
        if (lEval.matched && rEval.matched) {
          const lv = lEval.numericValue ?? Number(lEval.value);
          const rv = rEval.numericValue ?? Number(rEval.value);
          const res =
            op === '==' ? lv === rv
            : op === '!=' ? lv !== rv
            : op === '>=' ? lv >= rv
            : op === '<=' ? lv <= rv
            : op === '>' ? lv > rv
            : lv < rv;
          return { matched: true, value: res };
        }
      }
    }
  }

  return {
    error: true,
    errorType: 'invalid_condition',
    diffMessage: `شرط غير صالح: ${cond}`,
    mentorHint: 'تأكدي من كتابة الشرط بشكل سليم باستخدام == أو != أو > أو < أو >= أو <= أو && و || و !.',
  };
}

function extractSingleOrBlockBody(body, startIdx) {
  let after = startIdx;
  while (after < body.length && /\s/.test(body[after])) after += 1;
  if (after >= body.length) return null;

  if (body[after] === '{') {
    const closeBrace = findMatchingBrace(body, after);
    if (closeBrace === -1) return null;
    return {
      branchBody: body.slice(after + 1, closeBrace),
      nextCursor: closeBrace + 1,
    };
  }

  // Single statement without braces (terminated by semicolon outside quotes)
  let k = after;
  while (k < body.length) {
    const c = body[k];
    if (c === '"' || c === "'") {
      k += 1;
      while (k < body.length) {
        if (body[k] === '\\') k += 2;
        else if (body[k] === c) {
          k += 1;
          break;
        } else k += 1;
      }
      continue;
    }
    if (c === ';') {
      return {
        branchBody: body.slice(after, k + 1),
        nextCursor: k + 1,
      };
    }
    k += 1;
  }
  return null;
}

function parseSwitchLabels(switchBody) {
  const labels = [];
  let i = 0;
  let depth = 0;

  while (i < switchBody.length) {
    const ch = switchBody[i];
    if (ch === '"' || ch === "'") {
      i += 1;
      while (i < switchBody.length) {
        if (switchBody[i] === '\\') i += 2;
        else if (switchBody[i] === ch) {
          i += 1;
          break;
        } else i += 1;
      }
      continue;
    }
    if (ch === '{' || ch === '(') {
      depth += 1;
      i += 1;
      continue;
    }
    if (ch === '}' || ch === ')') {
      depth -= 1;
      i += 1;
      continue;
    }

    if (depth === 0 && (i === 0 || !/[A-Za-z0-9_$]/.test(switchBody[i - 1]))) {
      const slice = switchBody.slice(i);
      const caseMatch = slice.match(/^case\s+([^:]+?)\s*:/);
      if (caseMatch) {
        if (labels.length > 0) {
          labels[labels.length - 1].end = i;
        }
        const colonIdx = i + caseMatch[0].length;
        labels.push({
          type: 'case',
          rawValue: caseMatch[1].trim(),
          start: colonIdx,
          end: switchBody.length,
        });
        i = colonIdx;
        continue;
      }

      const defaultMatch = slice.match(/^default\s*:/);
      if (defaultMatch) {
        if (labels.length > 0) {
          labels[labels.length - 1].end = i;
        }
        const colonIdx = i + defaultMatch[0].length;
        labels.push({
          type: 'default',
          rawValue: null,
          start: colonIdx,
          end: switchBody.length,
        });
        i = colonIdx;
        continue;
      }
    }
    i += 1;
  }

  return labels.map((lbl) => ({
    type: lbl.type,
    rawValue: lbl.rawValue,
    statementsStr: switchBody.slice(lbl.start, lbl.end).trim(),
  }));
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

    // Check for `if (...)` chain (with or without `{}`) when current buffer is empty
    if (!current.trim() && body.slice(i).match(/^if\s*\(/)) {
      const branches = [];
      let cursor = i;
      while (cursor < body.length) {
        const slice = body.slice(cursor);
        const isFirst = branches.length === 0;
        const headMatch = isFirst
          ? slice.match(/^if\s*\(/)
          : slice.match(/^\s*else\s+if\s*\(/);

        if (headMatch) {
          const openParen = cursor + headMatch[0].length - 1;
          const closeParen = findMatchingParen(body, openParen);
          if (closeParen === -1) break;
          const cond = body.slice(openParen + 1, closeParen).trim();
          const extracted = extractSingleOrBlockBody(body, closeParen + 1);
          if (!extracted) break;
          branches.push({ condition: cond, body: extracted.branchBody });
          cursor = extracted.nextCursor;
          continue;
        }

        const elseMatch = slice.match(/^\s*else(?![A-Za-z0-9_$])/);
        if (!isFirst && elseMatch) {
          const extracted = extractSingleOrBlockBody(body, cursor + elseMatch[0].length);
          if (!extracted) break;
          branches.push({ condition: null, body: extracted.branchBody });
          cursor = extracted.nextCursor;
          break;
        }
        break;
      }

      if (branches.length > 0) {
        statements.push({ type: 'if_chain', branches });
        i = cursor;
        continue;
      }
    }

    // Check for `switch (...) { ... }` when current buffer is empty
    if (!current.trim() && body.slice(i).match(/^switch\s*\(/)) {
      const switchHead = body.slice(i).match(/^switch\s*\(/);
      const openParen = i + switchHead[0].length - 1;
      const closeParen = findMatchingParen(body, openParen);
      if (closeParen !== -1) {
        const switchExpr = body.slice(openParen + 1, closeParen).trim();
        let after = closeParen + 1;
        while (after < body.length && /\s/.test(body[after])) after += 1;
        if (body[after] === '{') {
          const closeBrace = findMatchingBrace(body, after);
          if (closeBrace !== -1) {
            const switchBody = body.slice(after + 1, closeBrace);
            statements.push({
              type: 'switch_stmt',
              expr: switchExpr,
              labels: parseSwitchLabels(switchBody),
            });
            i = closeBrace + 1;
            continue;
          }
        }
      }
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

function formatNumericResult(num) {
  if (!Number.isFinite(num)) return '0';
  const rounded = Number(num.toFixed(10));
  return String(Object.is(rounded, -0) ? 0 : rounded);
}

function formatFloatResult(num) {
  const base = formatNumericResult(num);
  return base.includes('.') ? base : `${base}.0`;
}

function applyVariableIncDec(varName, op, isPrefix, env, reassignedVars) {
  if (!env.has(varName)) {
    return {
      error: true,
      errorType: 'unknown_var',
      diffMessage: `Cannot find symbol: المتغير "${varName}" غير معرف.`,
      mentorHint: `لازم تعملي الخانة ${varName} الأول قبل ما تستخدمي ${op}!`,
    };
  }

  const existing = env.get(varName);
  if (existing.isFinal) {
    return {
      error: true,
      errorType: 'final_reassign',
      diffMessage: `Cannot assign a value to final variable "${varName}".`,
      mentorHint: `الصندوق ${varName} مقفول بـ final ومينفعش يتغير بـ ${op}!`,
    };
  }

  if (!['int', 'long', 'double', 'float', 'char'].includes(existing.type)) {
    return {
      error: true,
      errorType: 'type_mismatch',
      diffMessage: `Operator ${op} cannot be applied to ${existing.type}.`,
      mentorHint: `علامة ${op} للأرقام والحروف بس (زي int أو double أو char)!`,
    };
  }

  if (existing.type === 'char') {
    const oldCode = String(existing.value).charCodeAt(0);
    const newCode = (oldCode + (op === '++' ? 1 : -1)) & 0xffff;
    const oldChar = String.fromCharCode(oldCode);
    const newChar = String.fromCharCode(newCode);
    env.set(varName, { ...existing, value: newChar });
    reassignedVars.add(varName);
    const yieldedChar = isPrefix ? newChar : oldChar;
    return {
      error: false,
      yieldedText: `'${yieldedChar}'`,
    };
  }

  const oldNum = Number(existing.value);
  const newNum = oldNum + (op === '++' ? 1 : -1);
  const isFloatType = existing.type === 'double' || existing.type === 'float';
  env.set(varName, {
    ...existing,
    value: isFloatType ? formatFloatResult(newNum) : formatNumericResult(newNum),
  });
  reassignedVars.add(varName);

  const yieldedNum = isPrefix ? newNum : oldNum;
  const yieldedStr = isFloatType ? formatFloatResult(yieldedNum) : formatNumericResult(yieldedNum);
  return {
    error: false,
    yieldedText: yieldedNum < 0 ? `(${yieldedStr})` : yieldedStr,
  };
}

function resolveIncDecInExpression(rawExpr, env, reassignedVars) {
  let out = '';
  let i = 0;

  while (i < rawExpr.length) {
    const ch = rawExpr[i];

    // Preserve string literals "..."
    if (ch === '"') {
      const parsed = parseJavaStringLiteral(rawExpr, i);
      if (parsed.error) {
        out += rawExpr.slice(i);
        break;
      }
      out += rawExpr.slice(i, parsed.endIndex);
      i = parsed.endIndex;
      continue;
    }

    // Preserve char literals '...'
    if (ch === "'") {
      let j = i + 1;
      while (j < rawExpr.length) {
        if (rawExpr[j] === '\\' && j + 1 < rawExpr.length) {
          j += 2;
          continue;
        }
        if (rawExpr[j] === "'") {
          j += 1;
          break;
        }
        j += 1;
      }
      out += rawExpr.slice(i, j);
      i = j;
      continue;
    }

    // Prefix ++x / --x
    if ((ch === '+' || ch === '-') && rawExpr[i + 1] === ch) {
      const prevChar = i > 0 ? rawExpr[i - 1] : '';
      if (!/[a-zA-Z0-9_$]/.test(prevChar)) {
        let j = i + 2;
        while (j < rawExpr.length && /\s/.test(rawExpr[j])) j += 1;
        if (j < rawExpr.length && /[a-zA-Z_$]/.test(rawExpr[j])) {
          let k = j;
          while (k < rawExpr.length && /[a-zA-Z0-9_$]/.test(rawExpr[k])) k += 1;
          const varName = rawExpr.slice(j, k);
          const applied = applyVariableIncDec(varName, ch + ch, true, env, reassignedVars);
          if (applied.error) return applied;
          out += applied.yieldedText;
          i = k;
          continue;
        }
      }
    }

    // Postfix x++ / x--
    if (/[a-zA-Z_$]/.test(ch)) {
      const prevChar = i > 0 ? rawExpr[i - 1] : '';
      if (!/[a-zA-Z0-9_$]/.test(prevChar)) {
        let k = i;
        while (k < rawExpr.length && /[a-zA-Z0-9_$]/.test(rawExpr[k])) k += 1;
        let j = k;
        while (j < rawExpr.length && /\s/.test(rawExpr[j])) j += 1;
        if (
          j + 1 < rawExpr.length &&
          ((rawExpr[j] === '+' && rawExpr[j + 1] === '+') ||
            (rawExpr[j] === '-' && rawExpr[j + 1] === '-'))
        ) {
          const varName = rawExpr.slice(i, k);
          const op = rawExpr.slice(j, j + 2);
          const applied = applyVariableIncDec(varName, op, false, env, reassignedVars);
          if (applied.error) return applied;
          out += applied.yieldedText;
          i = j + 2;
          continue;
        }
      }
    }

    out += ch;
    i += 1;
  }

  return { error: false, expr: out };
}

function parseJavaCharLiteral(str, startIndex) {
  if (str[startIndex] !== "'") return { error: true };
  let i = startIndex + 1;
  if (i >= str.length) return { error: true };
  let ch = str[i];
  if (ch === '\\') {
    i += 1;
    if (i >= str.length) return { error: true };
    const esc = str[i];
    if (esc === 'n') ch = '\n';
    else if (esc === 't') ch = '\t';
    else if (esc === 'r') ch = '\r';
    else ch = esc;
    i += 1;
  } else {
    if (ch === "'") return { error: true };
    i += 1;
  }
  if (i >= str.length || str[i] !== "'") return { error: true };
  return { error: false, value: ch, endIndex: i + 1 };
}

function resolveMathCalls(rawExpr, env) {
  let expr = rawExpr
    .replace(/\bMath\.PI\b/g, String(Math.PI))
    .replace(/\bMath\.E\b/g, String(Math.E));
  let guard = 0;
  const mathFnRegex =
    /Math\.(abs|ceil|floor|round|max|min|pow|sqrt|log10|random|sin|cos|tan|toDegrees|toRadians)\s*\(/;

  while (mathFnRegex.test(expr) && guard < 16) {
    guard += 1;
    const match = expr.match(mathFnRegex);
    if (!match) break;
    const fnName = match[1];
    const startIdx = match.index;
    const openParen = startIdx + match[0].length - 1;
    let depth = 0;
    let closeParen = -1;
    for (let k = openParen; k < expr.length; k++) {
      if (expr[k] === '(') depth += 1;
      else if (expr[k] === ')') {
        depth -= 1;
        if (depth === 0) {
          closeParen = k;
          break;
        }
      }
    }
    if (closeParen === -1) break;
    const inner = expr.slice(openParen + 1, closeParen).trim();
    let resultVal = null;
    let forceInt = false;

    if (fnName === 'random') {
      resultVal = Math.random();
    } else if (fnName === 'max' || fnName === 'min' || fnName === 'pow') {
      let commaIdx = -1;
      let d = 0;
      for (let k = 0; k < inner.length; k++) {
        if (inner[k] === '(') d += 1;
        else if (inner[k] === ')') d -= 1;
        else if (inner[k] === ',' && d === 0) {
          commaIdx = k;
          break;
        }
      }
      if (commaIdx === -1) break;
      const aRes = evaluateArithmeticExpression(inner.slice(0, commaIdx), env, { allowSingle: true });
      if (aRes.error) return aRes;
      const bRes = evaluateArithmeticExpression(inner.slice(commaIdx + 1), env, { allowSingle: true });
      if (bRes.error) return bRes;
      if (!aRes.matched || !bRes.matched) break;

      if (fnName === 'pow') {
        resultVal = Math.pow(aRes.value, bRes.value);
      } else if (fnName === 'max') {
        resultVal = Math.max(aRes.value, bRes.value);
        forceInt = !aRes.isFloat && !bRes.isFloat;
      } else {
        resultVal = Math.min(aRes.value, bRes.value);
        forceInt = !aRes.isFloat && !bRes.isFloat;
      }
    } else {
      const argRes = evaluateArithmeticExpression(inner, env, { allowSingle: true });
      if (argRes.error) return argRes;
      if (!argRes.matched) break;
      const v = argRes.value;
      if (fnName === 'abs') {
        resultVal = Math.abs(v);
        forceInt = !argRes.isFloat;
      } else if (fnName === 'ceil') resultVal = Math.ceil(v);
      else if (fnName === 'floor') resultVal = Math.floor(v);
      else if (fnName === 'round') {
        resultVal = Math.round(v);
        forceInt = true;
      } else if (fnName === 'sqrt') resultVal = Math.sqrt(v);
      else if (fnName === 'log10') resultVal = Math.log10(v);
      else if (fnName === 'sin') resultVal = Math.sin(v);
      else if (fnName === 'cos') resultVal = Math.cos(v);
      else if (fnName === 'tan') resultVal = Math.tan(v);
      else if (fnName === 'toDegrees') resultVal = (v * 180) / Math.PI;
      else if (fnName === 'toRadians') resultVal = (v * Math.PI) / 180;
    }

    if (resultVal === null || Number.isNaN(resultVal)) break;
    const formatted = forceInt
      ? String(Math.trunc(resultVal))
      : Number.isInteger(resultVal)
        ? `${resultVal}.0`
        : String(resultVal);
    expr = `${expr.slice(0, startIdx)}(${formatted})${expr.slice(closeParen + 1)}`;
  }
  return { matched: true, expr };
}

function evaluateArithmeticExpression(rawExpr, env, { allowSingle = false } = {}) {
  const mathResolved = resolveMathCalls(rawExpr.trim(), env);
  if (mathResolved.error) return mathResolved;
  const expr = mathResolved.expr;
  if (!expr) return { matched: false };
  if (!allowSingle && !/[+\-*/%()]/.test(expr)) return { matched: false };
  if (expr.includes('"')) return { matched: false };

  // Tokenize numbers, char literals, identifiers, casts, parentheses, and +-*/%
  const tokens = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (ch === "'") {
      const parsedChar = parseJavaCharLiteral(expr, i);
      if (parsedChar.error) {
        return {
          error: true,
          diffMessage: 'قيمة char غير صالحة.',
          mentorHint: "الحرف char لازم يكون حرف واحد بين علامتين فرديتين زي 'A'!",
        };
      }
      tokens.push({
        type: 'num',
        value: parsedChar.value.charCodeAt(0),
        isFloat: false,
        isChar: true,
      });
      i = parsedChar.endIndex;
      continue;
    }
    if (ch === '(') {
      const castMatch = expr.slice(i).match(/^\(\s*(int|double|long|float|char)\s*\)/);
      if (castMatch) {
        tokens.push({ type: 'cast', value: castMatch[1] });
        i += castMatch[0].length;
        continue;
      }
    }
    if (ch === '(' || ch === ')') {
      tokens.push({ type: 'paren', value: ch });
      i += 1;
      continue;
    }
    if ('+-*/%'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i += 1;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let numStr = '';
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        numStr += expr[i];
        i += 1;
      }
      if (i < expr.length && /[fFlL]/.test(expr[i])) {
        i += 1;
      }
      const num = Number(numStr);
      if (Number.isNaN(num)) return { error: true, diffMessage: 'تعبير حسابي غير صالح.' };
      tokens.push({ type: 'num', value: num, isFloat: numStr.includes('.') });
      continue;
    }
    if (/[a-zA-Z_$]/.test(ch)) {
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
      const entry = env.get(id);
      if (entry.type === 'String' || entry.type === 'boolean') {
        return {
          error: true,
          diffMessage: `لا يمكن إجراء عملية حسابية على "${id}".`,
          mentorHint: `الخانة "${id}" مش رقم أو حرف، فمينفعش نجمعها أو نضربها حسابياً!`,
        };
      }
      if (entry.type === 'char') {
        tokens.push({
          type: 'num',
          value: String(entry.value).charCodeAt(0),
          isFloat: false,
          isChar: true,
        });
        continue;
      }
      const val = Number(entry.value);
      if (Number.isNaN(val)) {
        return {
          error: true,
          diffMessage: `لا يمكن إجراء عملية حسابية على "${id}".`,
          mentorHint: `الخانة "${id}" مش رقم، فمينفعش نجمعها أو نضربها حسابياً!`,
        };
      }
      const isFloat = entry.type === 'double' || entry.type === 'float';
      tokens.push({ type: 'num', value: val, isFloat, isChar: false });
      continue;
    }
    return { matched: false };
  }

  if (tokens.length === 0) return { matched: false };
  if (!allowSingle && tokens.length < 2) return { matched: false };

  let pos = 0;

  function parseExpression() {
    let left = parseTerm();
    if (left.error) return left;

    while (pos < tokens.length && tokens[pos].type === 'op' && (tokens[pos].value === '+' || tokens[pos].value === '-')) {
      const op = tokens[pos].value;
      pos += 1;
      const right = parseTerm();
      if (right.error) return right;
      left = {
        value: op === '+' ? left.value + right.value : left.value - right.value,
        isFloat: left.isFloat || right.isFloat,
      };
    }
    return left;
  }

  function parseTerm() {
    let left = parseFactor();
    if (left.error) return left;

    while (
      pos < tokens.length &&
      tokens[pos].type === 'op' &&
      (tokens[pos].value === '*' || tokens[pos].value === '/' || tokens[pos].value === '%')
    ) {
      const op = tokens[pos].value;
      pos += 1;
      const right = parseFactor();
      if (right.error) return right;

      if ((op === '/' || op === '%') && right.value === 0) {
        return {
          error: true,
          diffMessage: 'ArithmeticException: / by zero',
          mentorHint: 'مينفعش نقسم على صفر أبداً!',
        };
      }

      const isFloat = left.isFloat || right.isFloat;
      if (op === '*') {
        left = { value: left.value * right.value, isFloat };
      } else if (op === '/') {
        left = {
          value: isFloat ? left.value / right.value : Math.trunc(left.value / right.value),
          isFloat,
        };
      } else {
        left = { value: left.value % right.value, isFloat };
      }
    }
    return left;
  }

  function parseFactor() {
    if (pos >= tokens.length) {
      return { error: true, diffMessage: 'صيغة العملية الحسابية غير مكتملة.' };
    }

    const tok = tokens[pos];
    if (tok.type === 'cast') {
      pos += 1;
      const inner = parseFactor();
      if (inner.error) return inner;
      if (tok.value === 'char') {
        return { value: Math.trunc(inner.value) & 0xffff, isFloat: false, isChar: true };
      }
      if (tok.value === 'int' || tok.value === 'long') {
        return { value: Math.trunc(inner.value), isFloat: false, isChar: false };
      }
      return { value: inner.value, isFloat: true, isChar: false };
    }

    if (tok.type === 'op' && (tok.value === '+' || tok.value === '-')) {
      pos += 1;
      const inner = parseFactor();
      if (inner.error) return inner;
      return {
        value: tok.value === '-' ? -inner.value : inner.value,
        isFloat: inner.isFloat,
        isChar: false,
      };
    }

    if (tok.type === 'paren' && tok.value === '(') {
      pos += 1;
      const inner = parseExpression();
      if (inner.error) return inner;
      if (pos >= tokens.length || tokens[pos].type !== 'paren' || tokens[pos].value !== ')') {
        return { error: true, diffMessage: 'الأقواس () في العملية الحسابية غير متوازنة.' };
      }
      pos += 1;
      return inner;
    }

    if (tok.type === 'num') {
      pos += 1;
      return { value: tok.value, isFloat: tok.isFloat, isChar: Boolean(tok.isChar) };
    }

    return { error: true, diffMessage: 'صيغة العملية الحسابية غير مكتملة.' };
  }

  const parsed = parseExpression();
  if (parsed.error) return parsed;
  if (pos !== tokens.length) {
    return { error: true, diffMessage: 'صيغة العملية الحسابية غير مكتملة.' };
  }

  const isChar = Boolean(parsed.isChar);
  return {
    matched: true,
    value: formatNumericResult(parsed.value),
    numericValue: parsed.value,
    isFloat: parsed.isFloat,
    isChar,
    charValue: isChar ? String.fromCharCode(Math.trunc(parsed.value) & 0xffff) : null,
  };
}

function validateValueForType(type, rawVal, varName, env = new Map()) {
  const val = rawVal.trim();

  if (type === 'int' || type === 'double' || type === 'long' || type === 'float') {
    const arith = evaluateArithmeticExpression(val, env, { allowSingle: true });
    if (arith.error) return arith;
    if (arith.matched) {
      if ((type === 'int' || type === 'long') && arith.isFloat) {
        return {
          error: true,
          diffMessage: `TypeMismatch: possible lossy conversion from double to ${type}.`,
          mentorHint: `الجردل (double) أكبر من الكوباية (${type})! لازم تكتبي (${type}) قبل القيمة عشان تقصّي الكسر الأول.`,
        };
      }
      const formatted =
        type === 'double' || type === 'float'
          ? formatFloatResult(arith.numericValue)
          : formatNumericResult(Math.trunc(arith.numericValue));
      return { error: false, value: formatted };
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
    const parsedChar = parseJavaCharLiteral(val, 0);
    if (!parsedChar.error && parsedChar.endIndex === val.length) {
      return { error: false, value: parsedChar.value };
    }
    const arithChar = evaluateArithmeticExpression(val, env, { allowSingle: true });
    if (arithChar.error) return arithChar;
    if (arithChar.matched) {
      if (arithChar.isChar) {
        return { error: false, value: arithChar.charValue };
      }
      if (/^\d+$/.test(val) && arithChar.numericValue >= 0 && arithChar.numericValue <= 65535) {
        return { error: false, value: String.fromCharCode(arithChar.numericValue) };
      }
      return {
        error: true,
        diffMessage: `TypeMismatch: possible lossy conversion from int to char (${val}).`,
        mentorHint:
          'الناتج بقى رقم int مش حرف char! لازم تستخدمي كارت الـ VIP (char) قبل العملية، أو ch++ لو بتزوّدي 1 بس!',
      };
    }
    return {
      error: true,
      diffMessage: `قيمة char غير صالحة: ${val}`,
      mentorHint: "char حرف واحد بين علامتين فرديتين 'M' بس!",
    };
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
      const boolRes = evaluateBooleanExpression(val, env);
      if (boolRes.matched) {
        return { error: false, value: String(boolRes.value) };
      }
      return {
        error: true,
        diffMessage: `قيمة boolean غير صالحة: ${val}`,
        mentorHint: 'خانة boolean فيها حالتين بس: true أو false (أو تعبير منطقي صحيح).',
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

function executeMainStatements(mainBody, sharedState = null) {
  const split = splitStatements(mainBody);
  if (split.missingSemicolonStmt) {
    return {
      errorType: 'missing_semicolon',
      diffMessage: 'الفاصلة المنقوطة ; مفقودة في نهاية السطر.',
      mentorHint:
        'نسيتي الفاصلة المنقوطة ; في آخر السطر! جافا لازم تشوف ; عشان تعرف إن الأمر انتهى.',
    };
  }

  const state = sharedState || {
    env: new Map(),
    reassignedVars: new Set(),
    rawCombined: '',
    hasPrintCall: false,
  };
  const { env, reassignedVars } = state;

  for (let idx = 0; idx < split.statements.length; idx += 1) {
    const stmt = split.statements[idx];

    if (stmt === 'break') {
      return { ...state, breakHit: true };
    }

    if (typeof stmt === 'object' && stmt.type === 'switch_stmt') {
      const exprTrim = stmt.expr.trim();
      const varEntry = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(exprTrim) ? env.get(exprTrim) : null;
      if (exprTrim.startsWith('"') || (varEntry && varEntry.type === 'String')) {
        return {
          errorType: 'switch_invalid_type',
          diffMessage: 'switch في المنهج الحالي يدعم القيم الصحيحة (int و char) فقط.',
          mentorHint:
            'في منهجنا جملة switch تعمل مع الأعداد الصحيحة int والحروف char فقط (وليس String)!',
        };
      }
      const swEval = evaluateArithmeticExpression(exprTrim, env, { allowSingle: true });
      if (swEval.error) return swEval;
      if (!swEval.matched) {
        return {
          errorType: 'invalid_switch_expr',
          diffMessage: `تعبير switch غير صالح: ${stmt.expr}`,
          mentorHint: 'تأكدي من تمرير متغير int أو char سليم داخل أقواس switch (...).',
        };
      }
      const swNum = swEval.numericValue ?? Number(swEval.value);

      let startIdx = -1;
      let defaultIdx = -1;
      for (let l = 0; l < stmt.labels.length; l += 1) {
        const lbl = stmt.labels[l];
        if (lbl.type === 'default') {
          defaultIdx = l;
          continue;
        }
        const caseEval = evaluateArithmeticExpression(lbl.rawValue, env, { allowSingle: true });
        if (caseEval.error) return caseEval;
        if (caseEval.matched) {
          const caseNum = caseEval.numericValue ?? Number(caseEval.value);
          if (caseNum === swNum) {
            startIdx = l;
            break;
          }
        }
      }
      if (startIdx === -1) startIdx = defaultIdx;

      if (startIdx !== -1) {
        for (let k = startIdx; k < stmt.labels.length; k += 1) {
          const branchBody = stmt.labels[k].statementsStr;
          if (!branchBody) continue;
          const res = executeMainStatements(branchBody, state);
          if (res.errorType) return res;
          if (res.breakHit) break;
        }
      }
      continue;
    }

    if (typeof stmt === 'object' && stmt.type === 'if_chain') {
      for (let b = 0; b < stmt.branches.length; b += 1) {
        const branch = stmt.branches[b];
        if (branch.condition === null) {
          const res = executeMainStatements(branch.body, state);
          if (res.errorType) return res;
          if (res.breakHit) return { ...state, breakHit: true };
          break;
        }
        const condRes = evaluateBooleanExpression(branch.condition, env);
        if (condRes.error) return condRes;
        if (condRes.value) {
          const res = executeMainStatements(branch.body, state);
          if (res.errorType) return res;
          if (res.breakHit) return { ...state, breakHit: true };
          break;
        }
      }
      continue;
    }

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
      state.hasPrintCall = true;
      const method = printMatch[1];
      const rawArg = printMatch[2].trim();

      if (rawArg === '') {
        if (method === 'print') {
          return {
            errorType: 'empty_print',
            diffMessage: 'Compile Error: System.out.print() cannot be empty.',
            mentorHint:
              'خدي بالك! println() فاضية مسموحة وبتسيب سطر فاضي، لكن print() فاضية بتوقف البرنامج بـ Compile Error!',
          };
        }
        state.rawCombined += '\n';
        continue;
      }

      const resolvedPrint = resolveIncDecInExpression(rawArg, env, reassignedVars);
      if (resolvedPrint.error) {
        return {
          errorType: resolvedPrint.errorType,
          diffMessage: resolvedPrint.diffMessage,
          mentorHint: resolvedPrint.mentorHint,
        };
      }
      const arg = resolvedPrint.expr.trim();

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
          state.rawCombined += concatArg.value;
          if (method === 'println') state.rawCombined += '\n';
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
        state.rawCombined += parsed.value;
        if (method === 'println') state.rawCombined += '\n';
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
        state.rawCombined += String(env.get(arg).value);
        if (method === 'println') state.rawCombined += '\n';
        continue;
      }

      const numericLiteralMatch = arg.match(/^\(?\s*(-?\d+(?:\.\d+)?)\s*\)?$/);
      if (numericLiteralMatch) {
        state.rawCombined += formatNumericResult(Number(numericLiteralMatch[1]));
        if (method === 'println') state.rawCombined += '\n';
        continue;
      }

      if (arg === 'true' || arg === 'false') {
        state.rawCombined += arg;
        if (method === 'println') state.rawCombined += '\n';
        continue;
      }

      const arithArg = evaluateArithmeticExpression(arg, env, { allowSingle: true });
      if (arithArg.error) {
        return {
          errorType: 'invalid_expr',
          diffMessage: arithArg.diffMessage,
          mentorHint: arithArg.mentorHint || 'تأكدي من كتابة العملية الحسابية صح!',
        };
      }
      if (arithArg.matched) {
        state.rawCombined += arithArg.isChar
          ? arithArg.charValue
          : arithArg.isFloat
            ? formatFloatResult(arithArg.numericValue)
            : arithArg.value;
        if (method === 'println') state.rawCombined += '\n';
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

      const resolvedDecl = resolveIncDecInExpression(rawVal, env, reassignedVars);
      if (resolvedDecl.error) {
        return {
          errorType: resolvedDecl.errorType,
          diffMessage: resolvedDecl.diffMessage,
          mentorHint: resolvedDecl.mentorHint,
        };
      }

      const valCheck = validateValueForType(varType, resolvedDecl.expr, varName, env);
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

    // Standalone increment / decrement: x++, ++x, x--, --x
    const postIncMatch = stmt.match(/^([a-zA-Z_$][a-zA-Z0-9_$]*)\s*(\+\+|--)$/);
    const preIncMatch = stmt.match(/^(\+\+|--)\s*([a-zA-Z_$][a-zA-Z0-9_$]*)$/);
    if (postIncMatch || preIncMatch) {
      const varName = postIncMatch ? postIncMatch[1] : preIncMatch[2];
      const incOp = postIncMatch ? postIncMatch[2] : preIncMatch[1];
      const applied = applyVariableIncDec(varName, incOp, Boolean(preIncMatch), env, reassignedVars);
      if (applied.error) {
        return {
          errorType: applied.errorType,
          diffMessage: applied.diffMessage,
          mentorHint: applied.mentorHint,
        };
      }
      continue;
    }

    // Compound assignment: +=, -=, *=, /=, %= (evaluates full RHS first!)
    const compoundMatch = stmt.match(/^([a-zA-Z_$][a-zA-Z0-9_$]*)\s*(\+=|-=|\*=|\/=|%=)\s*([\s\S]+)$/);
    if (compoundMatch) {
      const varName = compoundMatch[1];
      const compOp = compoundMatch[2];
      const rawRhs = compoundMatch[3].trim();

      if (!env.has(varName)) {
        return {
          errorType: 'unknown_var',
          diffMessage: `Cannot find symbol: المتغير "${varName}" غير معرف.`,
          mentorHint: `مينفعش تستخدمي ${compOp} مع ${varName} قبل ما تعرّفيه الأول!`,
        };
      }

      const existing = env.get(varName);
      if (existing.isFinal) {
        return {
          errorType: 'final_reassign',
          diffMessage: `Cannot assign a value to final variable "${varName}".`,
          mentorHint: `الصندوق ${varName} مقفول بـ final ومينفعش يتعدل!`,
        };
      }

      const resolvedCompound = resolveIncDecInExpression(rawRhs, env, reassignedVars);
      if (resolvedCompound.error) {
        return {
          errorType: resolvedCompound.errorType,
          diffMessage: resolvedCompound.diffMessage,
          mentorHint: resolvedCompound.mentorHint,
        };
      }
      const resolvedRhsText = resolvedCompound.expr.trim();

      if (existing.type === 'String') {
        if (compOp !== '+=') {
          return {
            errorType: 'type_mismatch',
            diffMessage: `Operator ${compOp} is undefined for String.`,
            mentorHint: 'مع النصوص String ينفع بس += عشان نزوّد كلام على النص!',
          };
        }
        const concatCheck = validateValueForType('String', resolvedRhsText, varName, env);
        if (concatCheck.error) {
          return {
            errorType: 'type_mismatch',
            diffMessage: concatCheck.diffMessage,
            mentorHint: concatCheck.mentorHint,
          };
        }
        env.set(varName, { ...existing, value: `${existing.value}${concatCheck.value}` });
        reassignedVars.add(varName);
        continue;
      }

      if (!['int', 'long', 'double', 'float'].includes(existing.type)) {
        return {
          errorType: 'type_mismatch',
          diffMessage: `Operator ${compOp} cannot be applied to ${existing.type}.`,
          mentorHint: `اختصارات المحفظة (${compOp}) بتشتغل على الأرقام زي int و double!`,
        };
      }

      const rhsEval = evaluateArithmeticExpression(resolvedRhsText, env, { allowSingle: true });
      if (rhsEval.error) {
        return {
          errorType: 'invalid_expr',
          diffMessage: rhsEval.diffMessage,
          mentorHint: rhsEval.mentorHint || `تأكدي من القيمة المكتوبة بعد ${compOp}!`,
        };
      }
      if (!rhsEval.matched) {
        return {
          errorType: 'type_mismatch',
          diffMessage: `قيمة غير صالحة بعد ${compOp}: ${rawRhs}`,
          mentorHint: `اكتبي رقم أو عملية حسابية صح بعد ${compOp} لـ ${varName}!`,
        };
      }

      const lhsNum = Number(existing.value);
      const rhsNum = rhsEval.numericValue;
      const isIntTarget = existing.type === 'int' || existing.type === 'long';
      const isFloatExpr = !isIntTarget || rhsEval.isFloat;

      if ((compOp === '/=' || compOp === '%=') && rhsNum === 0) {
        return {
          errorType: 'invalid_expr',
          diffMessage: 'ArithmeticException: / by zero',
          mentorHint: 'مينفعش نقسم على صفر أبداً!',
        };
      }

      let combined;
      if (compOp === '+=') combined = lhsNum + rhsNum;
      else if (compOp === '-=') combined = lhsNum - rhsNum;
      else if (compOp === '*=') combined = lhsNum * rhsNum;
      else if (compOp === '/=') {
        combined = isFloatExpr ? lhsNum / rhsNum : Math.trunc(lhsNum / rhsNum);
      } else {
        combined = lhsNum % rhsNum;
      }

      const formattedCompound = isIntTarget
        ? formatNumericResult(Math.trunc(combined))
        : formatFloatResult(combined);
      env.set(varName, { ...existing, value: formattedCompound });
      reassignedVars.add(varName);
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

      const resolvedReassign = resolveIncDecInExpression(rawVal, env, reassignedVars);
      if (resolvedReassign.error) {
        return {
          errorType: resolvedReassign.errorType,
          diffMessage: resolvedReassign.diffMessage,
          mentorHint: resolvedReassign.mentorHint,
        };
      }

      const valCheck = validateValueForType(existing.type, resolvedReassign.expr, varName, env);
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
    rawCombined: state.rawCombined,
    hasPrintCall: state.hasPrintCall,
  };
}

export function validateJavaProgram(
  code,
  options
) {
  const {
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
    mockInputs = [],
    testCases = [],
    requireSwitch = false,
  } = options;

  if (requireSwitch) {
    const strippedForSwitch = stripAndAnalyzeComments(code || '').stripped || '';
    if (!/\bswitch\s*\(/.test(strippedForSwitch)) {
      return {
        passed: false,
        actualOutput: '',
        expectedOutput,
        diffMessage: 'لم يتم استخدام جملة switch في الحل.',
        checks: [{ label: 'استخدام جملة switch', passed: false }],
        mentorHint:
          'الحل منطقي، لكن الخواجة يريد تنظيم الاختيارات باستخدام جملة switch كما طلبنا في المهمة!',
        errorType: 'missing_switch',
      };
    }
  }

  if (Array.isArray(testCases) && testCases.length > 0) {
    for (let tIdx = 0; tIdx < testCases.length; tIdx += 1) {
      const tc = testCases[tIdx];
      const tcRes = validateJavaProgram(code, {
        ...options,
        mockInputs: tc.mockInputs,
        expectedOutput: tc.expectedOutput,
        testCases: [],
      });
      if (!tcRes.passed) {
        return {
          ...tcRes,
          diffMessage: `اختبار #${tIdx + 1} (${(tc.mockInputs || []).join(', ')}): ${tcRes.diffMessage}`,
        };
      }
    }
    return {
      passed: true,
      actualOutput: testCases[0].expectedOutput,
      expectedOutput: testCases[0].expectedOutput,
      diffMessage: '',
      checks: [{ label: `نجاح جميع حالات الاختبار (${testCases.length})`, passed: true }],
      mentorHint: '',
      errorType: null,
    };
  }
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

  let activeCode = commentInfo.stripped;

  // 0.5 Scanner validation & mockInputs substitution (when mockInputs are provided)
  if (Array.isArray(mockInputs) && mockInputs.length > 0) {
    const importMatch = activeCode.match(/\bimport\s+java\.util\.Scanner\s*;/);
    const classPos = activeCode.search(/\bpublic\s+class\b|\bclass\b/);
    if (!importMatch || (classPos !== -1 && importMatch.index > classPos)) {
      return buildResult({
        diffMessage: 'ناقص استدعاء مكتبة Scanner قبل تعريف الكلاس.',
        mentorHint:
          'لازم نكتب import java.util.Scanner; في أول سطر فوق الكلاس عشان الجافا تعرف أداة Scanner!',
        errorType: 'missing_scanner_import',
      });
    }

    const scannerDeclMatch = activeCode.match(
      /\bScanner\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*new\s+Scanner\s*\(\s*System\.in\s*\)\s*;/
    );
    if (!scannerDeclMatch) {
      return buildResult({
        diffMessage: 'لم يتم إنشاء كائن Scanner بشكل صحيح.',
        mentorHint:
          'لازم ننشئ الأوبجكت جوه main كده: Scanner input = new Scanner(System.in);',
        errorType: 'missing_scanner_object',
      });
    }

    const scannerVar = scannerDeclMatch[1];
    let inputIdx = 0;
    const callRegex = new RegExp(
      `\\b${scannerVar}\\s*\\.\\s*(nextInt|nextDouble|nextFloat|next)\\s*\\(\\s*\\)(?:\\s*\\.\\s*charAt\\s*\\(\\s*0\\s*\\))?`,
      'g'
    );
    let typeMismatchError = null;
    activeCode = activeCode.replace(callRegex, (fullMatch, methodName) => {
      if (inputIdx >= mockInputs.length) return fullMatch;
      const val = String(mockInputs[inputIdx]);
      inputIdx += 1;

      if (fullMatch.includes('charAt')) {
        return `'${val.charAt(0)}'`;
      }
      if (methodName === 'nextInt') {
        if (!/^-?\d+$/.test(val.trim())) {
          typeMismatchError = {
            diffMessage: `دالة nextInt() لا تقبل القيمة "${val}".`,
            mentorHint: `القيمة ${val} مش رقم صحيح! استخدمي nextDouble() أو nextFloat() للأرقام العشرية.`,
          };
        }
        return val;
      }
      if (methodName === 'nextDouble') {
        return val.includes('.') ? val : `${val}.0`;
      }
      if (methodName === 'nextFloat') {
        return val.includes('.') ? `${val}f` : `${val}.0f`;
      }
      return `"${val}"`;
    });

    if (typeMismatchError) {
      return buildResult({
        ...typeMismatchError,
        errorType: 'scanner_type_mismatch',
      });
    }

    // Remove the Scanner declaration line so the body executor doesn't choke on `new Scanner(System.in)`
    activeCode = activeCode.replace(scannerDeclMatch[0], '');
  }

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

  // 2.5 Detect famous if-statement exam traps before executing
  const ifTrap = detectIfExamTraps(activeCode);
  if (ifTrap) {
    return buildResult(ifTrap);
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
      mentorHint: requireStringConcat
        ? `استخدمي علامة ${missingOps.join(' ')} عشان تدمجي القيم بدل ما تكتبي النتيجة بإيدك!`
        : `شطورة، بس لازم تستخدمي الاختصار/العلامة (${missingOps.join(' , ')}) جوه الكود بدل الشكل الطويل أو كتابة الناتج جاهز!`,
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
