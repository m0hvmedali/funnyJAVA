import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { createAudioPlayback, synthesizeMentorSpeech } from '../../services/voiceClient';
import { palette } from '../../theme/palette';

function MohamedPixelAvatar({ mentorState, mentorSpeaking }) {
  const accentColor =
    mentorState === 'happy'
      ? palette.green
      : mentorState === 'thinking'
        ? palette.sky
        : palette.yellow;

  return (
    <div
      className={`mc-panel-grass relative flex h-12 w-12 shrink-0 flex-col items-center justify-center ${
        mentorSpeaking ? 'animate-letter-pop' : ''
      }`}
      style={{
        backgroundColor: palette.surface0,
        borderColor: palette.crust,
        borderTopColor: palette.grass,
      }}
    >
      {/* Blocky Eyes */}
      <div className="flex items-center gap-2">
        <span className="inline-block h-2 w-2" style={{ backgroundColor: accentColor }} />
        <span className="inline-block h-2 w-2" style={{ backgroundColor: accentColor }} />
      </div>
      {/* Golden Tie / Smile */}
      <span
        className="mt-1.5 inline-block h-1.5 w-3.5"
        style={{ backgroundColor: mentorState === 'happy' ? palette.green : palette.yellow }}
      />
    </div>
  );
}

export default function MentorSideBubble() {
  const isStarted = useGameStore((state) => state.isStarted);
  const viewMode = useGameStore((state) => state.viewMode);
  const mentorState = useGameStore((state) => state.mentorState);
  const mentorSpeaking = useGameStore((state) => state.mentorSpeaking);
  const soundEnabled = useGameStore((state) => state.soundEnabled);
  const mentorBubble = useGameStore((state) => state.mentorBubble);
  const clearMentorBubble = useGameStore((state) => state.clearMentorBubble);
  const toggleSound = useGameStore((state) => state.toggleSound);
  const setMentorSpeaking = useGameStore((state) => state.setMentorSpeaking);

  // 'idle' | 'loading' | 'playing' | 'ready' | 'autoplay_blocked' | 'error'
  const [audioStatus, setAudioStatus] = useState('idle');
  const [retryNonce, setRetryNonce] = useState(0);

  const playerRef = useRef(null);
  const abortRef = useRef(null);
  const seqRef = useRef(0);

  const activeSpokenText =
    isStarted &&
    viewMode === 'lesson' &&
    soundEnabled &&
    mentorBubble &&
    !mentorBubble.passed &&
    !mentorBubble.loading &&
    typeof mentorBubble.spokenText === 'string'
      ? mentorBubble.spokenText.trim()
      : '';

  useEffect(() => {
    seqRef.current += 1;
    const currentSeq = seqRef.current;

    abortRef.current?.abort();
    playerRef.current?.dispose();
    playerRef.current = null;
    setMentorSpeaking(false);

    if (!activeSpokenText) {
      Promise.resolve().then(() => {
        if (seqRef.current === currentSeq) {
          setAudioStatus('idle');
        }
      });
      return undefined;
    }

    const controller = new AbortController();
    abortRef.current = controller;

    Promise.resolve().then(() => {
      if (seqRef.current === currentSeq) {
        setAudioStatus('loading');
      }
    });

    synthesizeMentorSpeech(activeSpokenText, controller.signal).then(async (res) => {
      if (res.aborted || seqRef.current !== currentSeq) return;

      if (!res.ok) {
        setAudioStatus('error');
        setMentorSpeaking(false);
        return;
      }

      const player = createAudioPlayback({
        audioBase64: res.audioBase64,
        mimeType: res.mimeType,
        onStart: () => {
          if (seqRef.current === currentSeq) {
            setMentorSpeaking(true);
            setAudioStatus('playing');
          }
        },
        onEnd: () => {
          if (seqRef.current === currentSeq) {
            setMentorSpeaking(false);
            setAudioStatus('ready');
          }
        },
        onError: () => {
          if (seqRef.current === currentSeq) {
            setMentorSpeaking(false);
            setAudioStatus('error');
          }
        },
      });

      playerRef.current = player;
      const playRes = await player.play();
      if (seqRef.current !== currentSeq) {
        player.dispose();
        return;
      }
      if (playRes.autoplayBlocked) {
        setMentorSpeaking(false);
        setAudioStatus('autoplay_blocked');
      }
    });

    return () => {
      seqRef.current += 1;
      controller.abort();
      playerRef.current?.dispose();
      playerRef.current = null;
      setMentorSpeaking(false);
    };
  }, [activeSpokenText, retryNonce, setMentorSpeaking]);

  if (!isStarted || viewMode !== 'lesson' || !mentorBubble) {
    return null;
  }

  const { loading, passed, localHint, analysis, fallback, successText } = mentorBubble;
  const borderColor = passed
    ? palette.green
    : loading
      ? palette.sky
      : palette.yellow;

  const handleStopAudio = () => {
    playerRef.current?.stop();
    setMentorSpeaking(false);
    setAudioStatus(analysis ? 'ready' : 'idle');
  };

  const handlePlayOrReplay = async () => {
    if (audioStatus === 'error' || !playerRef.current) {
      setRetryNonce((prev) => prev + 1);
      return;
    }
    const res =
      audioStatus === 'autoplay_blocked'
        ? await playerRef.current.play()
        : await playerRef.current.replay();
    if (!res.ok && res.autoplayBlocked) {
      setAudioStatus('autoplay_blocked');
    }
  };

  return (
    <aside
      dir="rtl"
      className="pointer-events-auto fixed bottom-5 right-4 z-30 flex max-w-[375px] items-end gap-2.5 sm:right-6"
    >
      {/* Speech Bubble Card pointing toward Mohamed's Avatar */}
      <div
        className="mc-panel animate-letter-pop relative flex-1 space-y-2 p-3 text-xs leading-relaxed"
        style={{ borderColor }}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className="mc-badge px-2 py-0.5 text-[11px] font-bold"
            style={{ backgroundColor: palette.grass, color: palette.crust }}
          >
            Eng. Mohamed
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleSound}
              title={soundEnabled ? 'Mute Sound' : 'Enable Sound'}
              aria-label={soundEnabled ? 'Mute Sound' : 'Enable Sound'}
              className={`mc-btn cursor-pointer px-2 py-0.5 text-[10px] ${
                soundEnabled ? 'mc-btn-water' : 'mc-btn-stone'
              }`}
            >
              {soundEnabled ? 'Sound ON' : 'Muted'}
            </button>

            {!loading && analysis?.hintLevel && (
              <span
                className="mc-badge px-1.5 py-0.5 font-mono text-[10px] font-bold"
                style={{ backgroundColor: palette.crust, color: palette.yellow }}
              >
                {analysis.hintLevel}/3
              </span>
            )}
            <button
              type="button"
              onClick={clearMentorBubble}
              aria-label="Close mentor message"
              className="mc-btn mc-btn-stone cursor-pointer px-1.5 py-0.5 font-mono text-[10px]"
            >
              X
            </button>
          </div>
        </div>

        {passed && (
          <p className="font-bold" style={{ color: palette.green }}>
            {successText}
          </p>
        )}

        {!passed && loading && (
          <p style={{ color: palette.sky }}>
            بيراجع الكود...
          </p>
        )}

        {!passed && !loading && analysis && (
          <div className="space-y-1.5">
            <p style={{ color: palette.text }}>{analysis.explanation}</p>
            <div
              className="mc-slot p-2"
              style={{ borderColor: palette.yellow, color: palette.yellow }}
            >
              <span className="font-bold">تلميح: </span>
              <span>{analysis.hint}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <span className="text-[11px]" style={{ color: palette.green }}>
                {analysis.encouragement}
              </span>
              {analysis.hintLevel < 3 && (
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('mentor-next-hint'))}
                  className="mc-btn mc-btn-gold cursor-pointer px-2.5 py-1 text-[11px]"
                >
                  تلميح أوضح ({analysis.hintLevel + 1}/3)
                </button>
              )}
            </div>

            {/* Voice Playback Controls */}
            {soundEnabled && (
              <div
                className="flex flex-wrap items-center justify-between gap-2 border-t pt-1.5 text-[11px]"
                style={{ borderColor: palette.base }}
              >
                {audioStatus === 'loading' && (
                  <span style={{ color: palette.sky }}>جاري تجهيز الصوت...</span>
                )}
                {audioStatus === 'playing' && (
                  <button
                    type="button"
                    onClick={handleStopAudio}
                    className="mc-btn mc-btn-redstone cursor-pointer px-2 py-0.5 text-[10px]"
                  >
                    إيقاف
                  </button>
                )}
                {audioStatus === 'autoplay_blocked' && (
                  <button
                    type="button"
                    onClick={handlePlayOrReplay}
                    className="mc-btn mc-btn-grass cursor-pointer px-2 py-0.5 text-[10px]"
                  >
                    تشغيل الصوت
                  </button>
                )}
                {audioStatus === 'ready' && (
                  <button
                    type="button"
                    onClick={handlePlayOrReplay}
                    className="mc-btn mc-btn-stone cursor-pointer px-2 py-0.5 text-[10px]"
                  >
                    إعادة الصوت
                  </button>
                )}
                {audioStatus === 'error' && (
                  <div className="flex items-center gap-2">
                    <span style={{ color: palette.subtext }}>تعذّر تشغيل الصوت</span>
                    <button
                      type="button"
                      onClick={handlePlayOrReplay}
                      className="mc-btn mc-btn-stone cursor-pointer px-2 py-0.5 text-[10px]"
                    >
                      إعادة المحاولة
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {!passed && !loading && !analysis && (
          <div className="space-y-1">
            <p style={{ color: palette.yellow }}>{localHint}</p>
            {fallback && (
              <p className="text-[10px]" style={{ color: palette.subtext }}>
                (المساعد الذكي مش متاح دلوقتي — ده التوجيه المحلي)
              </p>
            )}
          </div>
        )}
      </div>

      {/* Isolated Mohamed Pixel Avatar Badge on the Right */}
      <div className="flex flex-col items-center gap-1">
        <MohamedPixelAvatar mentorState={mentorState} mentorSpeaking={mentorSpeaking} />
        <span
          className="mc-badge px-1.5 py-0.5 font-mono text-[9px] font-bold"
          style={{ backgroundColor: palette.crust, color: palette.sand }}
        >
          {mentorSpeaking
            ? 'Speaking'
            : mentorState === 'thinking'
              ? 'Thinking'
              : mentorState === 'happy'
                ? 'Done'
                : mentorState === 'hint'
                  ? 'Hint'
                  : 'Ready'}
        </span>
      </div>
    </aside>
  );
}
