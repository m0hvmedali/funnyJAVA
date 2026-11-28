const ANALYZE_ENDPOINT = '/api/analyze-mistake';

export async function requestAiMistakeAnalysis(
  { code, validatorResult, exerciseContext, attemptCount = 1, hintLevel = 1 },
  signal
) {
  try {
    const response = await fetch(ANALYZE_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        code,
        validatorResult: {
          errorType: validatorResult?.errorType ?? null,
          diffMessage: validatorResult?.diffMessage ?? '',
          mentorHint: validatorResult?.mentorHint ?? '',
        },
        exerciseContext: {
          title: exerciseContext?.title ?? '',
          guidelines: exerciseContext?.guidelines ?? [],
        },
        attemptCount,
        hintLevel,
      }),
      signal,
    });

    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.ok || !data?.analysis) {
      return {
        ok: false,
        aborted: false,
        error: 'تعذّر الحصول على تحليل الذكاء الاصطناعي حالياً.',
      };
    }

    const { analysis } = data;
    if (
      typeof analysis.explanation !== 'string' ||
      !analysis.explanation.trim() ||
      typeof analysis.hint !== 'string' ||
      !analysis.hint.trim()
    ) {
      return {
        ok: false,
        aborted: false,
        error: 'استجابة التحليل غير مكتملة.',
      };
    }

    return {
      ok: true,
      aborted: false,
      analysis,
    };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return { ok: false, aborted: true, error: null };
    }
    return {
      ok: false,
      aborted: false,
      error: 'تعذّر الاتصال بخدمة التحليل.',
    };
  }
}
