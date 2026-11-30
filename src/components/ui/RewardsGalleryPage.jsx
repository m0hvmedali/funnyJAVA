import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useGameStore } from '../../store/useGameStore';
import { LEVELS_REGISTRY } from '../../levels/levelsRegistry';
import { REWARDS_GALLERY_CONFIG } from '../../data/rewardsGalleryConfig';
import { palette } from '../../theme/palette';

function MediaPlaceholderCard({ expectedPath, label }) {
  return (
    <div
      className="mc-slot flex min-h-[170px] flex-col items-center justify-center gap-2 p-4 text-center"
      style={{ borderColor: palette.yellow }}
    >
      <span
        className="mc-badge px-2.5 py-0.5 text-[11px] font-extrabold"
        style={{ backgroundColor: palette.yellow, color: palette.crust }}
      >
        {label}
      </span>
      <p className="text-xs font-bold leading-relaxed" style={{ color: palette.text }}>
        جاهز لاستقبال الملف — ارفعه في:
      </p>
      <code
        dir="ltr"
        className="mc-panel-stone max-w-full overflow-x-auto whitespace-nowrap px-3 py-1.5 font-mono text-[11px] font-bold"
        style={{ color: palette.sky }}
      >
        public{expectedPath}
      </code>
    </div>
  );
}

export default function RewardsGalleryPage() {
  const isRewardsGalleryOpen = useGameStore((state) => state.isRewardsGalleryOpen);
  const rewardsGalleryLevelId = useGameStore((state) => state.rewardsGalleryLevelId);
  const userName = useGameStore((state) => state.userName);
  const completedPages = useGameStore((state) => state.completedPages);
  const devUnlockAll = useGameStore((state) => state.devUnlockAll);
  const level1FinaleWatched = useGameStore((state) => state.level1FinaleWatched);
  const level2FinaleWatched = useGameStore((state) => state.level2FinaleWatched);
  const openRewardsGallery = useGameStore((state) => state.openRewardsGallery);
  const closeRewardsGallery = useGameStore((state) => state.closeRewardsGallery);

  const [failedSrcs, setFailedSrcs] = useState({});
  const [lightbox, setLightbox] = useState(null);
  const videoRef = useRef(null);

  useEffect(() => {
    if (!isRewardsGalleryOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeRewardsGallery();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isRewardsGalleryOpen, closeRewardsGallery]);

  if (!isRewardsGalleryOpen) return null;

  const displayName = userName.trim() || 'دودو';

  const markFailed = (src) => {
    setFailedSrcs((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  };

  const activeConfig =
    REWARDS_GALLERY_CONFIG.find((item) => item.levelId === rewardsGalleryLevelId) ||
    REWARDS_GALLERY_CONFIG[0];

  const isLevelUnlocked = (levelId) => {
    if (devUnlockAll) return true;
    const regLevel = LEVELS_REGISTRY.find((lvl) => lvl.id === levelId);
    const pages = regLevel?.pages || [];
    const allPagesDone =
      pages.length > 0 && pages.every((page) => completedPages.includes(page.id));
    if (allPagesDone) return true;
    if (levelId === 1 && level1FinaleWatched) return true;
    if (levelId === 2 && level2FinaleWatched) return true;
    return false;
  };

  const unlocked = isLevelUnlocked(activeConfig.levelId);
  const activeRegLevel = LEVELS_REGISTRY.find((lvl) => lvl.id === activeConfig.levelId);
  const totalLessons = activeRegLevel?.pages?.length || 0;
  const completedCount = (activeRegLevel?.pages || []).filter((p) =>
    completedPages.includes(p.id)
  ).length;

  const activeVideoSrc = !failedSrcs[activeConfig.celebrationVideo]
    ? activeConfig.celebrationVideo
    : activeConfig.celebrationVideoFallback && !failedSrcs[activeConfig.celebrationVideoFallback]
      ? activeConfig.celebrationVideoFallback
      : null;

  const handleReplayVideo = () => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = 0;
    el.play().catch(() => {});
  };

  return createPortal(
    <div
      dir="rtl"
      className="fixed inset-0 z-[1200] flex flex-col overflow-hidden"
      style={{ backgroundColor: palette.crust, color: palette.text }}
      role="dialog"
      aria-modal="true"
      aria-label="معرض الجوائز والشهادات"
    >
      {/* Top Showcase Header */}
      <header className="coddy-mirror-panel flex shrink-0 flex-wrap items-center justify-between gap-3 !rounded-none !border-x-0 !border-t-0 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={closeRewardsGallery}
            className="cursor-pointer rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-extrabold text-white transition hover:bg-[#DB2777]"
          >
            ✕ إغلاق
          </button>

          <div>
            <h1 className="text-sm font-black sm:text-lg" style={{ color: palette.yellow }}>
              🏆 معرض الجوائز والشهادات
            </h1>
            <p className="text-[11px] sm:text-xs" style={{ color: palette.subtext }}>
              خزنة إنجازات بشمهندسة {displayName} — الشيكات والشهادات وفيديوهات الاحتفال
            </p>
          </div>
        </div>

        <span
          className="mc-badge px-3 py-1.5 font-mono text-xs font-bold"
          style={{ backgroundColor: palette.crust, color: palette.green }}
        >
          Eng. {displayName}
        </span>
      </header>

      {/* Main Scrollable Showcase Body */}
      <main className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="mx-auto max-w-5xl space-y-5">
          {/* Level Tabs */}
          <div className="flex flex-wrap items-center gap-2.5">
            {REWARDS_GALLERY_CONFIG.map((cfg) => {
              const isSelected = cfg.levelId === activeConfig.levelId;
              const cfgUnlocked = isLevelUnlocked(cfg.levelId);
              return (
                <button
                  key={cfg.levelId}
                  type="button"
                  onClick={() => openRewardsGallery(cfg.levelId)}
                  className={`mc-btn cursor-pointer px-4 py-2.5 text-xs font-black sm:text-sm ${
                    isSelected ? 'mc-btn-gold' : 'mc-btn-stone'
                  }`}
                >
                  <span>Level {cfg.levelId}</span>
                  <span className="mr-2 font-mono text-[11px]">
                    {cfgUnlocked ? 'مكتمل ✓' : '🔒'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Level Showcase Summary Banner */}
          <section className="mc-panel-grass flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="mc-badge px-2.5 py-0.5 text-xs font-black"
                  style={{
                    backgroundColor: unlocked ? palette.green : palette.crust,
                    color: unlocked ? palette.crust : palette.subtext,
                  }}
                >
                  {unlocked ? 'مكتمل ✓' : '🔒 مقفول'}
                </span>
                <span
                  dir="ltr"
                  className="mc-badge px-2.5 py-0.5 font-mono text-xs font-black"
                  style={{ backgroundColor: palette.yellow, color: palette.crust }}
                >
                  {activeConfig.rewardAmount}
                </span>
              </div>
              <h2 className="text-base font-black sm:text-xl" style={{ color: palette.text }}>
                {activeConfig.title}
              </h2>
              <p className="text-xs font-semibold" style={{ color: palette.subtext }}>
                العميل: {activeConfig.client} • التقدم: {completedCount} / {totalLessons} محطات
              </p>
            </div>
          </section>

          {/* Locked vs Unlocked Content */}
          {!unlocked ? (
            <div className="mc-panel-stone space-y-3 p-8 text-center">
              <div className="text-4xl">🔒</div>
              <h3 className="text-base font-black sm:text-lg" style={{ color: palette.yellow }}>
                🔒 كمّلي المستوى لفتح جوائزه
              </h3>
              <p className="mx-auto max-w-md text-xs leading-relaxed sm:text-sm" style={{ color: palette.subtext }}>
                خلّصي كل محطات <strong style={{ color: palette.text }}>{activeConfig.title}</strong> عشان تفتحي شيك الـ{' '}
                <span dir="ltr" className="font-mono font-bold" style={{ color: palette.green }}>
                  {activeConfig.rewardAmount}
                </span>{' '}
                وشهادة الإتمام وفيديو الاحتفال الخاص بيكي!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {/* Card 1: Mission Check */}
              <article className="mc-panel flex flex-col justify-between gap-3 p-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-black" style={{ color: palette.yellow }}>
                      💵 شيك المهمة
                    </h3>
                    <span
                      dir="ltr"
                      className="mc-badge px-2 py-0.5 font-mono text-[11px] font-black"
                      style={{ backgroundColor: palette.green, color: palette.crust }}
                    >
                      {activeConfig.rewardAmount}
                    </span>
                  </div>

                  {failedSrcs[activeConfig.checkImage] ? (
                    <MediaPlaceholderCard
                      expectedPath={activeConfig.checkImage}
                      label="شيك المهمة"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox({
                          title: `شيك ${activeConfig.title}`,
                          src: activeConfig.checkImage,
                          downloadName: `FunnyJava-Level${activeConfig.levelId}-Check.png`,
                          downloadLabel: '⬇ تحميل الشيك',
                        })
                      }
                      className="mc-slot group relative block w-full cursor-pointer overflow-hidden p-1.5 text-center"
                    >
                      <img
                        src={activeConfig.checkImage}
                        alt={`شيك ${activeConfig.title}`}
                        onError={() => markFailed(activeConfig.checkImage)}
                        className="h-44 w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                      <span
                        className="mc-badge mt-1.5 inline-block px-2.5 py-0.5 text-[11px] font-bold"
                        style={{ backgroundColor: palette.water, color: palette.crust }}
                      >
                        اضغطي للتكبير والتحميل
                      </span>
                    </button>
                  )}
                </div>

                {!failedSrcs[activeConfig.checkImage] && (
                  <a
                    href={activeConfig.checkImage}
                    download={`FunnyJava-Level${activeConfig.levelId}-Check.png`}
                    className="mc-btn mc-btn-gold inline-flex items-center justify-center px-3.5 py-2 text-xs font-black no-underline"
                  >
                    ⬇ تحميل الشيك
                  </a>
                )}
              </article>

              {/* Card 2: Completion Certificate */}
              <article className="mc-panel flex flex-col justify-between gap-3 p-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-black" style={{ color: palette.sky }}>
                      🎓 شهادة الإتمام
                    </h3>
                    <span
                      className="mc-badge px-2 py-0.5 text-[11px] font-bold"
                      style={{ backgroundColor: palette.sky, color: palette.crust }}
                    >
                      معتمدة
                    </span>
                  </div>

                  {failedSrcs[activeConfig.certificateImage] ? (
                    <MediaPlaceholderCard
                      expectedPath={activeConfig.certificateImage}
                      label="شهادة الإتمام"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox({
                          title: `شهادة إتمام ${activeConfig.title}`,
                          src: activeConfig.certificateImage,
                          downloadName: `FunnyJava-Level${activeConfig.levelId}-Certificate.png`,
                          downloadLabel: '⬇ تحميل الشهادة',
                        })
                      }
                      className="mc-slot group relative block w-full cursor-pointer overflow-hidden p-1.5 text-center"
                    >
                      <img
                        src={activeConfig.certificateImage}
                        alt={`شهادة ${activeConfig.title}`}
                        onError={() => markFailed(activeConfig.certificateImage)}
                        className="h-44 w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                      <span
                        className="mc-badge mt-1.5 inline-block px-2.5 py-0.5 text-[11px] font-bold"
                        style={{ backgroundColor: palette.water, color: palette.crust }}
                      >
                        اضغطي للتكبير والتحميل
                      </span>
                    </button>
                  )}
                </div>

                {!failedSrcs[activeConfig.certificateImage] && (
                  <a
                    href={activeConfig.certificateImage}
                    download={`FunnyJava-Level${activeConfig.levelId}-Certificate.png`}
                    className="mc-btn mc-btn-water inline-flex items-center justify-center px-3.5 py-2 text-xs font-black no-underline"
                  >
                    ⬇ تحميل الشهادة
                  </a>
                )}
              </article>

              {/* Card 3: Celebration Video */}
              <article className="mc-panel flex flex-col justify-between gap-3 p-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-black" style={{ color: palette.green }}>
                      🎬 فيديو الاحتفال
                    </h3>
                    <span
                      className="mc-badge px-2 py-0.5 text-[11px] font-bold"
                      style={{ backgroundColor: palette.grass, color: palette.crust }}
                    >
                      Level {activeConfig.levelId}
                    </span>
                  </div>

                  {activeVideoSrc ? (
                    <div className="mc-slot overflow-hidden bg-black p-1">
                      <video
                        key={activeVideoSrc}
                        ref={videoRef}
                        src={activeVideoSrc}
                        controls
                        playsInline
                        onError={() => markFailed(activeVideoSrc)}
                        className="h-44 w-full bg-black object-contain"
                      />
                    </div>
                  ) : (
                    <MediaPlaceholderCard
                      expectedPath={activeConfig.celebrationVideo}
                      label="فيديو الاحتفال"
                    />
                  )}
                </div>

                {activeVideoSrc && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleReplayVideo}
                      className="mc-btn mc-btn-gold cursor-pointer px-3 py-2 text-xs font-black"
                    >
                      🔄 إعادة الفيديو
                    </button>
                    <a
                      href={activeVideoSrc}
                      download={`FunnyJava-Level${activeConfig.levelId}-Celebration.mp4`}
                      className="mc-btn mc-btn-grass inline-flex items-center justify-center px-3 py-2 text-xs font-black no-underline"
                    >
                      ⬇ تحميل الفيديو
                    </a>
                  </div>
                )}
              </article>
            </div>
          )}
        </div>
      </main>

      {/* Lightbox Overlay for Check / Certificate */}
      {lightbox && (
        <div
          dir="rtl"
          className="fixed inset-0 z-[1350] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
        >
          <div
            className="mc-panel max-h-[92vh] w-full max-w-4xl space-y-3 p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black sm:text-base" style={{ color: palette.yellow }}>
                {lightbox.title}
              </h3>
              <div className="flex items-center gap-2">
                <a
                  href={lightbox.src}
                  download={lightbox.downloadName}
                  className="mc-btn mc-btn-grass inline-flex items-center px-3.5 py-1.5 text-xs font-black no-underline"
                >
                  {lightbox.downloadLabel}
                </a>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  className="mc-btn mc-btn-stone cursor-pointer px-3 py-1.5 text-xs font-black"
                >
                  ✕ إغلاق
                </button>
              </div>
            </div>

            <div className="mc-slot flex max-h-[75vh] items-center justify-center overflow-auto bg-black p-2">
              <img
                src={lightbox.src}
                alt={lightbox.title}
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
