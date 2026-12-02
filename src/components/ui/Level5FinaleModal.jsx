import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useGameStore } from '../../store/useGameStore';
import { REWARDS_GALLERY_CONFIG } from '../../data/rewardsGalleryConfig';
import { palette } from '../../theme/palette';

const LEVEL5_MEDIA = REWARDS_GALLERY_CONFIG.find((item) => item.levelId === 5) || {
  celebrationVideo: '/rewards/level5/celebration.mp4',
  rewardAmount: '$6,000',
};

export default function Level5FinaleModal() {
  const isLevel5FinaleOpen = useGameStore((state) => state.isLevel5FinaleOpen);
  const userName = useGameStore((state) => state.userName);
  const closeLevel5Finale = useGameStore((state) => state.closeLevel5Finale);
  const openRewardsGallery = useGameStore((state) => state.openRewardsGallery);

  const videoRef = useRef(null);
  const [needsManualPlay, setNeedsManualPlay] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    if (!isLevel5FinaleOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setNeedsManualPlay(false);
        closeLevel5Finale(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLevel5FinaleOpen, closeLevel5Finale]);

  useEffect(() => {
    if (!isLevel5FinaleOpen) return;
    const videoEl = videoRef.current;
    if (!videoEl || videoFailed) return;

    videoEl.currentTime = 0;
    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => setNeedsManualPlay(true));
    }
  }, [isLevel5FinaleOpen, videoFailed]);

  if (!isLevel5FinaleOpen) return null;

  const displayName = userName.trim() || 'دودو';

  const handleCloseToMap = () => {
    setNeedsManualPlay(false);
    closeLevel5Finale(true);
  };

  const handleOpenGallery = () => {
    setNeedsManualPlay(false);
    closeLevel5Finale(true);
    openRewardsGallery(5);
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
      aria-label="احتفال التخرج النهائي وإتمام المستوى الخامس"
    >
      <div className="coddy-mirror-panel w-full max-w-4xl space-y-4 p-4 sm:p-5 border border-amber-400/50 max-h-[92vh] overflow-y-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-block rounded-full border border-amber-400/50 bg-amber-400/20 px-3 py-0.5 text-[11px] font-black text-amber-300">
                🎓 التخرّج النهائي • ALL 5 ISLANDS COMPLETE
              </span>
              <span className="inline-block rounded-full border border-[#34D399]/40 bg-[#34D399]/15 px-2.5 py-0.5 text-[11px] font-black text-[#34D399]">
                LEVEL 5 COMPLETE • {LEVEL5_MEDIA.rewardAmount}
              </span>
            </div>
            <h2 className="text-base font-black text-[#FFF5FA] sm:text-lg">
              ألف مبروك التخرّج يا بشمهندسة {displayName}! 🏆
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

        {/* 5-Islands Journey Banner */}
        <div className="coddy-glass-card p-3 border border-pink-400/30 text-center text-xs font-bold text-pink-100">
          🏝️ رحلة الجزر الخمس مكتملة 100%: طنط هناء ← بنك طلعت ← ملايكة الرحمة ← المحقق زين بيه ← ورشة الخواجة
        </div>

        {/* Switch Exam Summary Badges */}
        <div className="flex flex-wrap gap-2">
          {[
            'تركيب switch الكامل',
            'القيم الصحيحة int / char',
            'أثر غياب break (Fall-through)',
            'دمج الحالات (Grouped Cases)',
            'بناء القوائم الحسابية (Menu Pattern)',
          ].map((topic) => (
            <span
              key={topic}
              className="rounded-full border border-amber-400/35 bg-amber-400/10 px-3 py-1 text-[11px] font-bold text-amber-200"
            >
              ✅ {topic}
            </span>
          ))}
        </div>

        {/* Congratulations */}
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div className="coddy-glass-card p-3 text-xs leading-relaxed border border-amber-400/25">
            <span className="font-black text-[#FBBF24]">🏺 الخواجة: </span>
            <span className="text-[#FFF5FA]">
              نوّرتي ورشة الأنتيكات يا بشمهندسة {displayName}! نظام الميداليات والتحف والفاترينة وكاشير المزاد بقوا تحفة فنية بفضل كودك.
            </span>
          </div>
          <div className="coddy-glass-card p-3 text-xs leading-relaxed border border-sky-400/25">
            <span className="font-black text-[#7DD3FC]">👨‍💻 Eng. Mohamed: </span>
            <span className="text-[#FFF5FA]">
              أنهيتِ الرحلة كاملة يا بشمهندسة {displayName} من أول <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-[#FBCFE8]">println</code> لحد{' '}
              <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-[#FBCFE8]">If</code> و{' '}
              <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono text-[#FBCFE8]">Switch</code>!
            </span>
          </div>
        </div>

        {/* Celebration Video or Placeholder */}
        <div className="overflow-hidden rounded-xl border border-white/15 bg-[#0B0810]">
          {!videoFailed ? (
            <video
              ref={videoRef}
              src={LEVEL5_MEDIA.celebrationVideo}
              controls
              playsInline
              onError={() => setVideoFailed(true)}
              className="max-h-[38vh] w-full object-contain"
            />
          ) : (
            <div className="flex min-h-[160px] flex-col items-center justify-center gap-2 p-5 text-center">
              <span className="text-sm font-extrabold text-[#FBBF24]">
                🎬 فيديو احتفال التخرج Level 5 جاهز للعرض
              </span>
              <code dir="ltr" style={{ unicodeBidi: 'isolate' }} className="rounded-lg bg-[#1E162B] px-3 py-1 font-mono text-xs text-[#7DD3FC]">
                public{LEVEL5_MEDIA.celebrationVideo}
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
