/* global process */

const GROQ_CHAT_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'openai/gpt-oss-120b';
const REQUEST_TIMEOUT_MS = 15000;

function parseBody(rawBody) {
  if (rawBody && typeof rawBody === 'object') return rawBody;
  if (typeof rawBody === 'string') {
    try {
      return JSON.parse(rawBody);
    } catch {
      return null;
    }
  }
  return null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed. Use POST.' });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return res.status(500).json({
      ok: false,
      error: 'Server configuration error: missing provider credentials.',
    });
  }

  const body = parseBody(req.body);
  if (!body || typeof body.code !== 'string' || !body.code.trim()) {
    return res.status(400).json({
      ok: false,
      error: 'Invalid request: "code" must be a non-empty string.',
    });
  }

  const model = (process.env.GROQ_MODEL || DEFAULT_MODEL).trim() || DEFAULT_MODEL;
  const validatorSummary =
    body.validatorResult && typeof body.validatorResult === 'object'
      ? JSON.stringify({
          errorType: body.validatorResult.errorType ?? null,
          diffMessage: body.validatorResult.diffMessage ?? '',
        })
      : '{}';

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(GROQ_CHAT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey.trim()}`,
      },
      body: JSON.stringify({
        model,
        stream: false,
        messages: [
          {
            role: 'user',
            content: `Code:\n${body.code}\n\nValidator:\n${validatorSummary}`,
          },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return res.status(502).json({
        ok: false,
        error: `Upstream provider error (HTTP ${response.status}).`,
      });
    }

    const data = await response.json().catch(() => null);
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim()) {
      return res.status(502).json({
        ok: false,
        error: 'Malformed response from upstream provider.',
      });
    }

    return res.status(200).json({
      ok: true,
      model: data?.model || model,
      analysis: content.trim(),
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      return res.status(504).json({
        ok: false,
        error: 'Upstream provider request timed out.',
      });
    }
    return res.status(502).json({
      ok: false,
      error: 'Failed to reach upstream provider.',
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
