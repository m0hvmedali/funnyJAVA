const GENERATE_SPEECH_ENDPOINT = '/api/generate-speech';
const DEFAULT_CACHE_SCOPE = 'gemini-3.8-flash-tts::Algieba';

const audioCache = new Map();
const pendingRequests = new Map();

function buildCacheKey(text) {
  return `${DEFAULT_CACHE_SCOPE}::${text}`;
}

export function clearVoiceCache() {
  audioCache.clear();
}

export async function synthesizeMentorSpeech(text, signal) {
  const cleanText = typeof text === 'string' ? text.trim() : '';
  if (!cleanText) {
    return { ok: false, aborted: false, error: 'Empty transcript.' };
  }

  const key = buildCacheKey(cleanText);
  if (audioCache.has(key)) {
    const cached = audioCache.get(key);
    return { ok: true, aborted: false, ...cached, cached: true };
  }

  if (pendingRequests.has(key)) {
    return pendingRequests.get(key);
  }

  const requestPromise = (async () => {
    try {
      const response = await fetch(GENERATE_SPEECH_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleanText }),
        signal,
      });

      const data = await response.json().catch(() => null);
      if (
        !response.ok ||
        !data?.ok ||
        typeof data.audioBase64 !== 'string' ||
        !data.audioBase64.trim() ||
        typeof data.mimeType !== 'string' ||
        !data.mimeType.trim()
      ) {
        return {
          ok: false,
          aborted: false,
          error: 'تعذّر توليد الصوت حالياً.',
        };
      }

      const payload = {
        audioBase64: data.audioBase64,
        mimeType: data.mimeType,
      };
      audioCache.set(key, payload);
      return { ok: true, aborted: false, ...payload, cached: false };
    } catch (err) {
      if (err?.name === 'AbortError') {
        return { ok: false, aborted: true, error: null };
      }
      return {
        ok: false,
        aborted: false,
        error: 'تعذّر الاتصال بخدمة الصوت.',
      };
    } finally {
      pendingRequests.delete(key);
    }
  })();

  pendingRequests.set(key, requestPromise);
  return requestPromise;
}

function base64ToBlobUrl(audioBase64, mimeType) {
  const binaryString = atob(audioBase64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i += 1) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

export function createAudioPlayback({ audioBase64, mimeType, onStart, onEnd, onError }) {
  let objectUrl = '';
  let audio = null;
  let disposed = false;

  const cleanup = () => {
    if (audio) {
      audio.onplay = null;
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.src = '';
      audio = null;
    }
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
      objectUrl = '';
    }
  };

  try {
    objectUrl = base64ToBlobUrl(audioBase64, mimeType);
    audio = new Audio(objectUrl);
  } catch {
    cleanup();
    onError?.();
    return {
      play: async () => ({ ok: false, autoplayBlocked: false }),
      stop: () => {},
      replay: async () => ({ ok: false, autoplayBlocked: false }),
    };
  }

  audio.onplay = () => {
    if (!disposed) onStart?.();
  };

  audio.onended = () => {
    if (!disposed) onEnd?.();
  };

  audio.onerror = () => {
    if (!disposed) onError?.();
  };

  const play = async () => {
    if (disposed || !audio) return { ok: false, autoplayBlocked: false };
    try {
      await audio.play();
      return { ok: true, autoplayBlocked: false };
    } catch (err) {
      if (err?.name === 'NotAllowedError') {
        return { ok: false, autoplayBlocked: true };
      }
      onError?.();
      return { ok: false, autoplayBlocked: false };
    }
  };

  const replay = async () => {
    if (disposed || !audio) return { ok: false, autoplayBlocked: false };
    audio.currentTime = 0;
    return play();
  };

  const stop = () => {
    if (disposed || !audio) return;
    audio.pause();
    audio.currentTime = 0;
  };

  const dispose = () => {
    disposed = true;
    cleanup();
  };

  return { play, replay, stop, dispose };
}
