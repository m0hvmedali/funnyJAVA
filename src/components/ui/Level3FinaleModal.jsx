import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useGameStore } from '../../store/useGameStore';
import { REWARDS_GALLERY_CONFIG } from '../../data/rewardsGalleryConfig';
import { palette } from '../../theme/palette';

const LEVEL3_MEDIA = REWARDS_GALLERY_CONFIG.find((item) => item.levelId === 3) || {
  celebrationVideo: '/rewards/level3/celebration.mp4',
  rewardAmount: '$2,500',
};

export default function Level3FinaleModal() {
  const isLevel3FinaleOpen = useGameStore((state) => state.isLevel3FinaleOpen);
  const userName = useGameStore((state) => state.userName);
  const closeLevel3Finale = useGameStore((state) => state.closeLevel3Finale);
  const openRewardsGallery = useGameStore((state) => state.openRewardsGallery);

  const videoRef = useRef(null);
  const [needsManualPlay, setNeedsManualPlay] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    if (!isLevel3FinaleOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setNeedsManualPlay(false);
        closeLevel3Finale(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLevel3FinaleOpen, closeLevel3Finale]);

  useEffect(() => {
    if (!isLevel3FinaleOpen) return;
    const videoEl = videoRef.current;
    if (!videoEl || videoFailed) return;

    videoEl.currentTime = 0;
    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => setNeedsManualPlay(true));
    }
  }, [isLevel3FinaleOpen, videoFailed]);

  if (!isLevel3FinaleOpen) return null;

  const displayName = userName.trim() || 'دودو';

  const handleCloseToMap = () => {
    setNeedsManualPlay(false);
    closeLevel3Finale(true);
  };

  const handleOpenGallery = () => {
    setNeedsManualPlay(false);
    closeLevel3Finale(true);
    openRewardsGallery(3);
  };

  const modalContent = (
    <div
      dir="rtl"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleCloseToMap();
      }}
      className="fixed inset-0 z-[1300] flex items-center justify-center bg-black/90 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="احتفال نهاية المستوى الثالث"
    >
      <div className="coddy-mirror-panel w-full max-w-4xl space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-3">
          <div>
            <span className="mb-1 inline-block rounded-full border border-[#34D399]/40 bg-[#34D399]/15 px-2.5 py-0.5 text-[11px] font-black text-[#34D399]">
              LEVEL 3 COMPLETE • {LEVEL3_MEDIA.rewardAmount}
            </span>
            <h2 className="text-base font-black text-[#FFF5FA] sm:text-lg">
              شهادة امتياز المناوبة — بشمهندسة {displayName}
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

        {/* Hospital Wings Status Badges (All Green 100%) */}
        <div className="flex flex-wrap gap-2">
          {['الاستقبال والطوارئ 100%', 'الأقسام والعمليات 100%', 'المختبر والعناية 100%', 'الصيدلية 100%'].map(
            (dept) => (
              <span
                key={dept}
                className="rounded-full border border-[#34D399]/40 bg-[#34D399]/15 px-3 py-1 text-[11px] font-bold text-[#34D399]"
              >
                ✅ {dept}
              </span>
            )
          )}
        </div>

        {/* Congratulations */}
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div className="coddy-glass-card p-3 text-xs leading-relaxed">
            <span className="font-black text-[#F472B6]">👩‍⚕️ الممرضة جورجينا: </span>
            <span className="text-[#FFF5FA]">
              شكراً يا بشمهندسة {displayName}! نظام المستشفى الذكي أنقذ المناوبة وكل الحالات مستقرة 100%.
            </span>
          </div>
          <div className="coddy-glass-card p-3 text-xs leading-relaxed">
            <span className="font-black text-[#7DD3FC]">👨‍💻 Eng. Mohamed: </span>
            <span className="text-[#FFF5FA]">
              أبدعتِ في <code dir="ltr" className="font-mono text-[#FBCFE8]">import</code> و{' '}
              <code dir="ltr" className="font-mono text-[#FBCFE8]">new Scanner</code> و{' '}
              <code dir="ltr" className="font-mono text-[#FBCFE8]">Math Class</code> و{' '}
              <code dir="ltr" className="font-mono text-[#FBCFE8]">Type Casting</code>!
            </span>
          </div>
        </div>

        {/* Celebration Video or Placeholder */}
        <div className="overflow-hidden rounded-xl border border-white/15 bg-[#0B0810]">
          {!videoFailed ? (
            <video
              ref={videoRef}
              src={LEVEL3_MEDIA.celebrationVideo}
              controls
              playsInline
              onError={() => setVideoFailed(true)}
              className="max-h-[38vh] w-full object-contain"
            />
          ) : (
            <div className="flex min-h-[160px] flex-col items-center justify-center gap-2 p-5 text-center">
              <span className="text-sm font-extrabold text-[#FBBF24]">
                🎬 فيديو احتفال Level 3 جاهز للعرض
              </span>
              <code dir="ltr" className="rounded-lg bg-[#1E162B] px-3 py-1 font-mono text-xs text-[#7DD3FC]">
                public{LEVEL3_MEDIA.celebrationVideo}
              </code>
            </div>
          )}
          {needsManualPlay && !videoFailed && (
            <div className="p-2 text-center">
              <button
                type="button"
                onClick={() => videoRef.current?.play().catch(() => {})}
                className="coddy-btn-primary cursor-pointer px-4 py-1.5 text-xs"
              >
                ▶ تشغيل الفيديو
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleOpenGallery}
            className="coddy-btn-primary cursor-pointer px-4 py-2 text-xs"
          >
            🏆 افتحي معرض الجوائز والشهادات
          </button>
          <button
            type="button"
            onClick={handleCloseToMap}
            className="coddy-btn-ghost cursor-pointer px-4 py-2 text-xs"
            style={{ color: palette.text }}
          >
            🗺️ العودة للخريطة
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
