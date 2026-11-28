/* global Buffer, process */

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const PRIMARY_TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const FALLBACK_TTS_MODEL = 'gemini-3.8-flash-tts';
const VOICE_NAME = 'Algieba';
const MAX_TEXT_CHARS = 1500;
const REQUEST_TIMEOUT_MS = 14000;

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

function parsePcmParams(mimeType) {
  const lower = (mimeType || '').toLowerCase();
  const rateMatch = lower.match(/rate=(\d+)/);
  const channelsMatch = lower.match(/channels=(\d+)/);
  return {
    sampleRate: rateMatch ? Number(rateMatch[1]) : 24000,
    channels: channelsMatch ? Number(channelsMatch[1]) : 1,
    bitsPerSample: 16,
  };
}

export function pcmToWavBuffer(pcmBuffer, { sampleRate = 24000, channels = 1, bitsPerSample = 16 } = {}) {
  const byteRate = sampleRate * channels * (bitsPerSample / 8);
  const blockAlign = channels * (bitsPerSample / 8);
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // PCM fmt chunk size
  header.writeUInt16LE(1, 20); // PCM audio format
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

function extractAudioPart(data) {
  const parts = data?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return null;

  for (const part of parts) {
    const inline = part?.inlineData || part?.inline_data;
    if (inline && typeof inline.data === 'string' && inline.data.trim()) {
      return {
        data: inline.data.trim(),
        mimeType: typeof inline.mimeType === 'string'
          ? inline.mimeType
          : typeof inline.mime_type === 'string'
            ? inline.mime_type
            : 'audio/L16;codec=pcm;rate=24000',
      };
    }
  }
  return null;
}

function isBrowserPlayableAudio(mimeType) {
  const lower = (mimeType || '').toLowerCase().split(';')[0].trim();
  return ['audio/wav', 'audio/x-wav', 'audio/mpeg', 'audio/mp3', 'audio/ogg', 'audio/webm'].includes(lower);
}

function isRawPcmAudio(mimeType) {
  const lower = (mimeType || '').toLowerCase();
  return lower.includes('pcm') || lower.startsWith('audio/l16');
}

async function callGeminiTts({ model, text, apiKey, signal }) {
  const url = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`;
  const promptText = `Speak in an upbeat, lively, warm, affectionate Egyptian Arabic (ar-EG) male voice with cheerful energy and expressive charm. Read ONLY the exact text inside the quotes verbatim without adding, translating, or changing any word: "${text}"`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: promptText }],
        },
      ],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: VOICE_NAME,
            },
          },
        },
      },
    }),
    signal,
  });

  if (!response.ok) {
    return { ok: false, status: response.status };
  }

  const data = await response.json().catch(() => null);
  const audioPart = extractAudioPart(data);
  if (!audioPart) {
    return { ok: false, status: 502, malformed: true };
  }

  if (isBrowserPlayableAudio(audioPart.mimeType)) {
    return {
      ok: true,
      audioBase64: audioPart.data,
      mimeType: audioPart.mimeType.split(';')[0].trim(),
      model,
    };
  }

  if (isRawPcmAudio(audioPart.mimeType)) {
    const pcmBuffer = Buffer.from(audioPart.data, 'base64');
    if (pcmBuffer.length === 0) {
      return { ok: false, status: 502, malformed: true };
    }
    const wavBuffer = pcmToWavBuffer(pcmBuffer, parsePcmParams(audioPart.mimeType));
    return {
      ok: true,
      audioBase64: wavBuffer.toString('base64'),
      mimeType: 'audio/wav',
      model,
    };
  }

  return { ok: false, status: 502, malformed: true };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed. Use POST.' });
  }

  const apiKey = process.env.GEMINI_TTS_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return res.status(500).json({
      ok: false,
      error: 'Server configuration error: missing TTS credentials.',
    });
  }

  const body = parseBody(req.body);
  if (!body || typeof body.text !== 'string' || !body.text.trim()) {
    return res.status(400).json({
      ok: false,
      error: 'Invalid request: "text" must be a non-empty string.',
    });
  }

  const text = body.text.trim();
  if (text.length > MAX_TEXT_CHARS) {
    return res.status(400).json({
      ok: false,
      error: `Invalid request: "text" exceeds maximum length of ${MAX_TEXT_CHARS} characters.`,
    });
  }

  const configuredModel = (process.env.GEMINI_TTS_MODEL || PRIMARY_TTS_MODEL).trim() || PRIMARY_TTS_MODEL;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    let result = await callGeminiTts({
      model: configuredModel,
      text,
      apiKey: apiKey.trim(),
      signal: controller.signal,
    });

    if (
      !result.ok &&
      configuredModel === PRIMARY_TTS_MODEL &&
      (result.status === 404 || result.status === 429 || result.status >= 500)
    ) {
      result = await callGeminiTts({
        model: FALLBACK_TTS_MODEL,
        text,
        apiKey: apiKey.trim(),
        signal: controller.signal,
      });
    }

    if (!result.ok) {
      return res.status(502).json({
        ok: false,
        error: result.malformed
          ? 'Malformed audio response from TTS provider.'
          : `TTS provider error (HTTP ${result.status}).`,
      });
    }

    return res.status(200).json({
      ok: true,
      audioBase64: result.audioBase64,
      mimeType: result.mimeType,
      model: result.model,
      voice: VOICE_NAME,
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      return res.status(504).json({
        ok: false,
        error: 'TTS provider request timed out.',
      });
    }
    return res.status(502).json({
      ok: false,
      error: 'Failed to reach TTS provider.',
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
