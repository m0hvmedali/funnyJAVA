import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useGameStore } from '../../store/useGameStore';
import { REWARDS_GALLERY_CONFIG } from '../../data/rewardsGalleryConfig';
import { palette } from '../../theme/palette';

const LEVEL2_MEDIA = REWARDS_GALLERY_CONFIG.find((item) => item.levelId === 2) || {
  celebrationVideo: '/rewards/level2/celebration.mp4',
  rewardAmount: '$1,500',
};

export default function Level2FinaleModal() {
  const isLevel2FinaleOpen = useGameStore((state) => state.isLevel2FinaleOpen);
  const userName = useGameStore((state) => state.userName);
  const closeLevel2Finale = useGameStore((state) => state.closeLevel2Finale);
  const openRewardsGallery = useGameStore((state) => state.openRewardsGallery);

  const videoRef = useRef(null);
  const [needsManualPlay, setNeedsManualPlay] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    if (!isLevel2FinaleOpen) return;
    const videoEl = videoRef.current;
    if (!videoEl || videoFailed) return;

    videoEl.currentTime = 0;
    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setNeedsManualPlay(true);
      });
    }
  }, [isLevel2FinaleOpen, videoFailed]);

  useEffect(() => {
    if (!isLevel2FinaleOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setNeedsManualPlay(false);
        closeLevel2Finale(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLevel2FinaleOpen, closeLevel2Finale]);

  if (!isLevel2FinaleOpen) return null;

  const displayName = userName.trim() || 'دودو';

  const handleCloseToMap = () => {
    setNeedsManualPlay(false);
    closeLevel2Finale(true);
  };

  const handleOpenGallery = () => {
    setNeedsManualPlay(false);
    closeLevel2Finale(true);
    openRewardsGallery(2);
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
        if (e.target === e.currentTarget) handleCloseToMap();
      }}
      className="fixed inset-0 z-[1300] flex items-center justify-center bg-black/95 p-3 sm:p-6 backdrop-blur-md transition-opacity duration-500"
      role="dialog"
      aria-modal="true"
      aria-label="احتفال نهاية المستوى الثاني"
    >
      <div
        className="coddy-mirror-panel w-full max-w-4xl space-y-4 p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#433054] pb-3">
          <div>
            <span
              className="mc-badge mb-1 inline-block px-2.5 py-0.5 text-[11px] font-black"
              style={{
                backgroundColor: palette.yellow,
                color: palette.crust,
              }}
            >
              LEVEL 2 COMPLETE • {LEVEL2_MEDIA.rewardAmount}
            </span>
            <h2 className="text-base font-black sm:text-lg" style={{ color: palette.text }}>
              مبروك يا بشمهندسة {displayName} — تم تسليم شيك الـ $1,500!
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCloseToMap}
            className="cursor-pointer rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#DB2777]"
          >
            ✕ إغلاق
          </button>
        </div>

        {/* Congratulations from Talaat & Eng. Mohamed */}
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div className="mc-slot p-3 text-xs leading-relaxed">
            <span className="font-black" style={{ color: palette.yellow }}>
              أستاذ طلعت:{' '}
            </span>
            <span style={{ color: palette.text }}>
              «التفتيش المركزي انبهر بشغلك يا بشمهندسة {displayName}! اتفضلي شيك الـ $1,500 والشهادة حلال عليكي!»
            </span>
          </div>
          <div className="mc-slot p-3 text-xs leading-relaxed">
            <span className="font-black" style={{ color: palette.green }}>
              Eng. Mohamed:{' '}
            </span>
            <span style={{ color: palette.text }}>
              «عاش بجد! خلصتي الـ ++/-- والـ Type Casting والـ ASCII بكل احترافية.. افتحي معرض الجوائز وشوفي هديتك!»
            </span>
          </div>
        </div>

        {/* Video or Graceful Fallback */}
        {!videoFailed ? (
          <div className="relative overflow-hidden border-2 border-[#433054] bg-[#16111C]">
            <video
              ref={videoRef}
              src={LEVEL2_MEDIA.celebrationVideo}
              controls
              autoPlay
              playsInline
              onPlay={() => setNeedsManualPlay(false)}
              onError={() => setVideoFailed(true)}
              onEnded={handleCloseToMap}
              className="max-h-[55vh] w-full bg-black object-contain"
            />

            {needsManualPlay && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/75 p-4">
                <button
                  type="button"
                  onClick={handleReplay}
                  className="mc-btn mc-btn-grass cursor-pointer px-5 py-2.5 text-sm font-black"
                >
                  ▶ تشغيل فيديو الاحتفال
                </button>
              </div>
            )}
          </div>
        ) : (
          <div
            className="mc-slot flex min-h-[190px] flex-col items-center justify-center gap-2.5 p-6 text-center"
            style={{ borderColor: palette.yellow }}
          >
            <div className="text-3xl">🎬</div>
            <p className="text-sm font-black" style={{ color: palette.yellow }}>
              تم إنجاز المستوى الثاني بنجاح! (فيديو الاحتفال جاهز للرفع)
            </p>
            <code
              dir="ltr"
              className="mc-panel-stone whitespace-nowrap px-3 py-1.5 font-mono text-xs font-bold"
              style={{ color: palette.sky }}
            >
              public{LEVEL2_MEDIA.celebrationVideo}
            </code>
          </div>
        )}

        {/* Clear Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleOpenGallery}
            className="mc-btn mc-btn-gold cursor-pointer px-4 py-2.5 text-xs font-black sm:text-sm"
          >
            🏆 افتحي معرض الجوائز والشهادات
          </button>

          <button
            type="button"
            onClick={handleCloseToMap}
            className="mc-btn mc-btn-water cursor-pointer px-4 py-2.5 text-xs font-black sm:text-sm"
          >
            🗺️ العودة للخريطة
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
