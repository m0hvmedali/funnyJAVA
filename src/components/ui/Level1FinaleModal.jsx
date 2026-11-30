import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';

export const LEVEL1_FINALE_VIDEO_SRC = '/51ce2595-1693-45a8-b8d4-16517f593edf.mp4';
export const LEVEL1_FINALE_DOWNLOAD_NAME = 'FunnyJava-Level1-Finale.mp4';

export default function Level1FinaleModal() {
  const isLevel1FinaleOpen = useGameStore((state) => state.isLevel1FinaleOpen);
  const userName = useGameStore((state) => state.userName);
  const closeLevel1Finale = useGameStore((state) => state.closeLevel1Finale);

  const videoRef = useRef(null);
  const [needsManualPlay, setNeedsManualPlay] = useState(false);

  useEffect(() => {
    if (!isLevel1FinaleOpen) return;

    const videoEl = videoRef.current;
    if (!videoEl) return;

    videoEl.currentTime = 0;
    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setNeedsManualPlay(true);
      });
    }
  }, [isLevel1FinaleOpen]);

  useEffect(() => {
    if (!isLevel1FinaleOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setNeedsManualPlay(false);
        closeLevel1Finale(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLevel1FinaleOpen, closeLevel1Finale]);

  if (!isLevel1FinaleOpen) return null;

  const handleClose = () => {
    setNeedsManualPlay(false);
    closeLevel1Finale(true);
  };

  const handleVideoEnded = () => {
    setNeedsManualPlay(false);
    closeLevel1Finale(true);
  };

  const handleReplay = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    setNeedsManualPlay(false);
    videoEl.currentTime = 0;
    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setNeedsManualPlay(true);
      });
    }
  };

  const modalContent = (
    <div
      dir="rtl"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      className="fixed inset-0 z-[1300] flex items-center justify-center bg-black/95 p-3 sm:p-6 backdrop-blur-md transition-opacity duration-500"
      role="dialog"
      aria-modal="true"
      aria-label="فيديو ختام Level 1"
    >
      <div
        className="coddy-mirror-panel w-full max-w-4xl space-y-4 p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#433054] pb-3">
          <div>
            <span
              className="mc-badge mb-1 inline-block text-[11px]"
              style={{
                backgroundColor: `${palette.gold}22`,
                borderColor: palette.gold,
                color: palette.gold,
              }}
            >
              LEVEL 1 COMPLETE
            </span>
            <h2
              className="text-base sm:text-lg font-black"
              style={{ color: palette.text }}
            >
              مبروك يا {userName || 'دودو'} — خلصتِ كل مهام Level 1
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="cursor-pointer rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#DB2777]"
          >
            ✕ إغلاق
          </button>
        </div>

        <div className="relative overflow-hidden border-2 border-[#433054] bg-[#16111C]">
          <video
            ref={videoRef}
            src={LEVEL1_FINALE_VIDEO_SRC}
            controls
            autoPlay
            playsInline
            onPlay={() => setNeedsManualPlay(false)}
            onEnded={handleVideoEnded}
            className="max-h-[65vh] w-full bg-black object-contain"
          />

          {needsManualPlay && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/75 p-4">
              <button
                type="button"
                onClick={handleReplay}
                className="mc-btn mc-btn-grass cursor-pointer px-5 py-2.5 text-sm"
              >
                تشغيل الفيديو
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs" style={{ color: palette.textDim }}>
            أول ما الفيديو يخلص هترجعي للاستوديو تلقائيا، وتقدري تعيديه أو تحمليه في أي وقت.
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleReplay}
              className="mc-btn mc-btn-gold cursor-pointer px-3.5 py-2 text-xs"
            >
              إعادة الفيديو
            </button>

            <a
              href={LEVEL1_FINALE_VIDEO_SRC}
              download={LEVEL1_FINALE_DOWNLOAD_NAME}
              className="mc-btn mc-btn-water inline-flex items-center cursor-pointer px-3.5 py-2 text-xs no-underline"
            >
              تحميل الفيديو
            </a>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
