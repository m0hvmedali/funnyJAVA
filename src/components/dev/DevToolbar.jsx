import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';
import { detectGpuInfo } from '../../utils/gpuDetector';

const PAGE_STEPS = [
  'intro',
  'notes',
  'xray_lab',
  'makeup_box',
  'candy_math',
  'string_train',
  'boss_ide',
  'stage1_sorter',
  'stage1_ghost',
  'stage2_fill',
  'stage2_ghost',
  'stage3_bugsmash',
  'stage4_boss',
  'outro',
];

function DevToolbarInner() {
  const [isOpen, setIsOpen] = useState(false);
  const gpuInfo = useMemo(() => detectGpuInfo(), []);

  const currentStep = useGameStore((state) => state.currentStep);
  const activePageId = useGameStore((state) => state.activePageId);
  const mentorState = useGameStore((state) => state.mentorState);
  const monitorStatus = useGameStore((state) => state.monitorStatus);
  const devUnlockAll = useGameStore((state) => state.devUnlockAll);

  const setIsStarted = useGameStore((state) => state.setIsStarted);
  const setViewMode = useGameStore((state) => state.setViewMode);
  const setActivePage = useGameStore((state) => state.setActivePage);
  const setCurrentStep = useGameStore((state) => state.setCurrentStep);
  const setWorkspaceMode = useGameStore((state) => state.setWorkspaceMode);
  const setMentorState = useGameStore((state) => state.setMentorState);
  const setMonitorStatus = useGameStore((state) => state.setMonitorStatus);
  const toggleDevUnlockAll = useGameStore((state) => state.toggleDevUnlockAll);
  const setDevForceCelebration = useGameStore((state) => state.setDevForceCelebration);
  const openLevel1Finale = useGameStore((state) => state.openLevel1Finale);
  const openLevel2Finale = useGameStore((state) => state.openLevel2Finale);
  const openLevel3Finale = useGameStore((state) => state.openLevel3Finale);
  const openLevel4Finale = useGameStore((state) => state.openLevel4Finale);
  const openLevel5Finale = useGameStore((state) => state.openLevel5Finale);
  const openRewardsGallery = useGameStore((state) => state.openRewardsGallery);
  const devQuickLogin = useGameStore((state) => state.devQuickLogin);
  const devInjectMockKnowledge = useGameStore((state) => state.devInjectMockKnowledge);
  const devResetAll = useGameStore((state) => state.devResetAll);

  // Keyboard shortcut: Ctrl + Shift + D
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // URL Query Param auto-teleport (?step=stage4_boss | outro | celebration | map ...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const stepParam = params.get('step');
    if (!stepParam) return;

    devQuickLogin();
    if (stepParam === 'map') {
      setViewMode('map');
      return;
    }

    if (stepParam === 'celebration') {
      setCurrentStep('outro');
      setWorkspaceMode('wide');
      setDevForceCelebration(true);
      return;
    }

    if (PAGE_STEPS.includes(stepParam)) {
      setCurrentStep(stepParam);
      setWorkspaceMode(
        stepParam === 'intro' || stepParam === 'outro' ? 'wide' : 'desk'
      );
    }
  }, [devQuickLogin, setViewMode, setCurrentStep, setWorkspaceMode, setDevForceCelebration]);

  const teleportToStep = (step) => {
    devQuickLogin();
    setDevForceCelebration(false);
    setCurrentStep(step);
    setWorkspaceMode(step === 'intro' || step === 'outro' ? 'wide' : 'desk');
  };

  return createPortal(
    <div className="pointer-events-auto fixed bottom-4 left-4 z-[45] flex flex-col items-start gap-2">
      {isOpen && (
        <div
          dir="rtl"
          className="mc-panel-stone max-h-[75vh] w-80 overflow-y-auto p-4"
          style={{ color: palette.text }}
        >
          <div
            className="mb-3 flex items-center justify-between border-b-2 pb-2"
            style={{ borderColor: palette.crust }}
          >
            <span className="font-mono text-xs font-bold" style={{ color: palette.yellow }}>
              DEV TOOLS (Ctrl+Shift+D)
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="mc-btn mc-btn-stone cursor-pointer px-2 py-0.5 text-xs"
            >
              ✕
            </button>
          </div>

          <div className="space-y-3 text-xs">
            {/* GPU Telemetry Badge */}
            <div
              className="rounded-lg border p-2 text-[11px]"
              style={{
                backgroundColor: gpuInfo.isDiscrete ? `${palette.green}1A` : `${palette.yellow}1A`,
                borderColor: gpuInfo.isDiscrete ? palette.green : palette.yellow,
                color: gpuInfo.isDiscrete ? palette.green : palette.yellow,
              }}
            >
              <div className="font-bold">
                {gpuInfo.isDiscrete ? '🟢 كارت منفصل (Discrete GPU)' : '🟡 كارت مدمج / Software'}
              </div>
              <div dir="ltr" className="mt-0.5 truncate font-mono text-[10px] text-[#FFF5FA]">
                {gpuInfo.renderer}
              </div>
              {!gpuInfo.isDiscrete && (
                <div className="mt-1 text-[10px] text-[#FDE68A]">
                  فعّل High Performance للمتصفح من إعدادات رسوميات ويندوز
                </div>
              )}
            </div>

            {/* Quick Teleport */}
            <div>
              <p className="mb-1.5 font-bold" style={{ color: palette.sky }}>
                التنقل الفوري (Quick Teleport)
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsStarted(false)}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: palette.base,
                    borderColor: palette.surface1,
                    color: palette.text,
                  }}
                >
                  Onboarding
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setViewMode('map');
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: palette.base,
                    borderColor: palette.surface1,
                    color: palette.text,
                  }}
                >
                  Map
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(1, 1);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 1 ? palette.mauve : palette.base,
                    borderColor: activePageId === 1 ? palette.mauve : palette.surface1,
                    color: activePageId === 1 ? palette.crust : palette.text,
                  }}
                >
                  P1
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(1, 2);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 2 ? palette.mauve : palette.base,
                    borderColor: activePageId === 2 ? palette.mauve : palette.surface1,
                    color: activePageId === 2 ? palette.crust : palette.text,
                  }}
                >
                  P2
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(1, 3);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 3 ? palette.mauve : palette.base,
                    borderColor: activePageId === 3 ? palette.mauve : palette.surface1,
                    color: activePageId === 3 ? palette.crust : palette.text,
                  }}
                >
                  P3
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(1, 4);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 4 ? palette.mauve : palette.base,
                    borderColor: activePageId === 4 ? palette.mauve : palette.surface1,
                    color: activePageId === 4 ? palette.crust : palette.text,
                  }}
                >
                  P4
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(1, 5);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 5 ? palette.mauve : palette.base,
                    borderColor: activePageId === 5 ? palette.mauve : palette.surface1,
                    color: activePageId === 5 ? palette.crust : palette.text,
                  }}
                >
                  P5
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(1, 6);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 6 ? palette.mauve : palette.base,
                    borderColor: activePageId === 6 ? palette.mauve : palette.surface1,
                    color: activePageId === 6 ? palette.crust : palette.text,
                  }}
                >
                  P6
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(1, 8);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 8 ? palette.mauve : palette.base,
                    borderColor: activePageId === 8 ? palette.mauve : palette.surface1,
                    color: activePageId === 8 ? palette.crust : palette.text,
                  }}
                >
                  P8
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(2, 201);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 201 ? palette.gold : palette.base,
                    borderColor: activePageId === 201 ? palette.gold : palette.surface1,
                    color: activePageId === 201 ? palette.crust : palette.text,
                  }}
                >
                  L2-P1
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(2, 202);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 202 ? palette.gold : palette.base,
                    borderColor: activePageId === 202 ? palette.gold : palette.surface1,
                    color: activePageId === 202 ? palette.crust : palette.text,
                  }}
                >
                  L2-P2
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(2, 203);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 203 ? palette.gold : palette.base,
                    borderColor: activePageId === 203 ? palette.gold : palette.surface1,
                    color: activePageId === 203 ? palette.crust : palette.text,
                  }}
                >
                  L2-P3
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(2, 204);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 204 ? palette.gold : palette.base,
                    borderColor: activePageId === 204 ? palette.gold : palette.surface1,
                    color: activePageId === 204 ? palette.crust : palette.text,
                  }}
                >
                  L2-P4
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(3, 303);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 303 ? palette.pink : palette.base,
                    borderColor: activePageId === 303 ? palette.pink : palette.surface1,
                    color: activePageId === 303 ? palette.crust : palette.text,
                  }}
                >
                  L3-P3
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(3, 304);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 304 ? palette.pink : palette.base,
                    borderColor: activePageId === 304 ? palette.pink : palette.surface1,
                    color: activePageId === 304 ? palette.crust : palette.text,
                  }}
                >
                  L3-P4
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(4, 401);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 401 ? palette.gold : palette.base,
                    borderColor: activePageId === 401 ? palette.gold : palette.surface1,
                    color: activePageId === 401 ? palette.crust : palette.text,
                  }}
                >
                  L4-P1
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(4, 402);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 402 ? palette.gold : palette.base,
                    borderColor: activePageId === 402 ? palette.gold : palette.surface1,
                    color: activePageId === 402 ? palette.crust : palette.text,
                  }}
                >
                  L4-P2
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(4, 403);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 403 ? palette.gold : palette.base,
                    borderColor: activePageId === 403 ? palette.gold : palette.surface1,
                    color: activePageId === 403 ? palette.crust : palette.text,
                  }}
                >
                  L4-P3
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(4, 404);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 404 ? palette.gold : palette.base,
                    borderColor: activePageId === 404 ? palette.gold : palette.surface1,
                    color: activePageId === 404 ? palette.crust : palette.text,
                  }}
                >
                  L4-P4
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(5, 501);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 501 ? palette.gold : palette.base,
                    borderColor: activePageId === 501 ? palette.gold : palette.surface1,
                    color: activePageId === 501 ? palette.crust : palette.text,
                  }}
                >
                  L5-P1
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(5, 502);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 502 ? palette.gold : palette.base,
                    borderColor: activePageId === 502 ? palette.gold : palette.surface1,
                    color: activePageId === 502 ? palette.crust : palette.text,
                  }}
                >
                  L5-P2
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(5, 503);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 503 ? palette.gold : palette.base,
                    borderColor: activePageId === 503 ? palette.gold : palette.surface1,
                    color: activePageId === 503 ? palette.crust : palette.text,
                  }}
                >
                  L5-P3
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsStarted(true);
                    setActivePage(5, 504);
                  }}
                  className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                  style={{
                    backgroundColor: activePageId === 504 ? palette.gold : palette.base,
                    borderColor: activePageId === 504 ? palette.gold : palette.surface1,
                    color: activePageId === 504 ? palette.crust : palette.text,
                  }}
                >
                  L5-P4
                </button>
                {PAGE_STEPS.map((step) => {
                  const active = currentStep === step;
                  return (
                    <button
                      key={step}
                      type="button"
                      onClick={() => teleportToStep(step)}
                      className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                      style={{
                        backgroundColor: active ? palette.blue : palette.base,
                        borderColor: active ? palette.blue : palette.surface1,
                        color: active ? palette.crust : palette.text,
                      }}
                    >
                      {step}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    teleportToStep('outro');
                    setDevForceCelebration(true);
                  }}
                  className="mc-btn cursor-pointer px-2.5 py-1 font-bold text-[11px]"
                  style={{
                    backgroundColor: `${palette.green}26`,
                    borderColor: palette.green,
                    color: palette.green,
                  }}
                >
                  Open Celebration
                </button>
                <button
                  type="button"
                  onClick={openLevel1Finale}
                  className="mc-btn cursor-pointer px-2.5 py-1 font-bold text-[11px]"
                  style={{
                    backgroundColor: `${palette.gold}26`,
                    borderColor: palette.gold,
                    color: palette.gold,
                  }}
                >
                  Open Level 1 Video
                </button>
                <button
                  type="button"
                  onClick={openLevel2Finale}
                  className="mc-btn cursor-pointer px-2.5 py-1 font-bold text-[11px]"
                  style={{
                    backgroundColor: `${palette.yellow}26`,
                    borderColor: palette.yellow,
                    color: palette.yellow,
                  }}
                >
                  Open Level 2 Video
                </button>
                <button
                  type="button"
                  onClick={openLevel3Finale}
                  className="mc-btn cursor-pointer px-2.5 py-1 font-bold text-[11px]"
                  style={{
                    backgroundColor: `${palette.green}26`,
                    borderColor: palette.green,
                    color: palette.green,
                  }}
                >
                  Open Level 3 Video
                </button>
                <button
                  type="button"
                  onClick={openLevel4Finale}
                  className="mc-btn cursor-pointer px-2.5 py-1 font-bold text-[11px]"
                  style={{
                    backgroundColor: `${palette.gold}26`,
                    borderColor: palette.gold,
                    color: palette.gold,
                  }}
                >
                  Open Level 4 Video
                </button>
                <button
                  type="button"
                  onClick={openLevel5Finale}
                  className="mc-btn cursor-pointer px-2.5 py-1 font-bold text-[11px]"
                  style={{
                    backgroundColor: `${palette.pink}26`,
                    borderColor: palette.pink,
                    color: palette.pink,
                  }}
                >
                  Open Level 5 Video
                </button>
                <button
                  type="button"
                  onClick={() => openRewardsGallery()}
                  className="mc-btn cursor-pointer px-2.5 py-1 font-bold text-[11px]"
                  style={{
                    backgroundColor: `${palette.sky}26`,
                    borderColor: palette.sky,
                    color: palette.sky,
                  }}
                >
                  Open Rewards Gallery
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sessionStorage.removeItem('dodo_intro_seen');
                    window.location.reload();
                  }}
                  className="mc-btn cursor-pointer px-2.5 py-1 font-bold text-[11px]"
                  style={{
                    backgroundColor: `${palette.pink}26`,
                    borderColor: palette.pink,
                    color: palette.pink,
                  }}
                >
                  🎬 إعادة شاشة دودو
                </button>
              </div>
            </div>

            {/* 3D States */}
            <div>
              <p className="mb-1.5 font-bold" style={{ color: palette.yellow }}>
                حالات الـ 3D
              </p>
              <div className="mb-1.5 flex flex-wrap gap-1.5">
                {['idle', 'happy', 'hint'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMentorState(m)}
                    className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                    style={{
                      backgroundColor: mentorState === m ? palette.yellow : palette.base,
                      borderColor: mentorState === m ? palette.yellow : palette.surface1,
                      color: mentorState === m ? palette.crust : palette.text,
                    }}
                  >
                    mentor:{m}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['offline', 'error', 'online'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setMonitorStatus(s)}
                    className="mc-btn cursor-pointer px-2 py-1 font-mono text-[11px]"
                    style={{
                      backgroundColor: monitorStatus === s ? palette.sky : palette.base,
                      borderColor: monitorStatus === s ? palette.sky : palette.surface1,
                      color: monitorStatus === s ? palette.crust : palette.text,
                    }}
                  >
                    screen:{s}
                  </button>
                ))}
              </div>
            </div>

            {/* Data Tools */}
            <div>
              <p className="mb-1.5 font-bold" style={{ color: palette.green }}>
                أدوات البيانات
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={devQuickLogin}
                  className="mc-btn cursor-pointer px-2 py-1 text-[11px] font-semibold"
                  style={{
                    backgroundColor: palette.base,
                    borderColor: palette.surface1,
                    color: palette.text,
                  }}
                >
                  دخول سريع (Judy)
                </button>
                <button
                  type="button"
                  onClick={toggleDevUnlockAll}
                  className="mc-btn cursor-pointer px-2 py-1 text-[11px] font-semibold"
                  style={{
                    backgroundColor: devUnlockAll ? `${palette.green}26` : palette.base,
                    borderColor: devUnlockAll ? palette.green : palette.surface1,
                    color: devUnlockAll ? palette.green : palette.text,
                  }}
                >
                  Unlock All: {devUnlockAll ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={devInjectMockKnowledge}
                  className="mc-btn cursor-pointer px-2 py-1 text-[11px] font-semibold"
                  style={{
                    backgroundColor: palette.base,
                    borderColor: palette.surface1,
                    color: palette.mauve,
                  }}
                >
                  حقن معرفة (Mock)
                </button>
                <button
                  type="button"
                  onClick={devResetAll}
                  className="mc-btn cursor-pointer px-2.5 py-1 text-[11px] font-bold"
                  style={{
                    backgroundColor: `${palette.red}26`,
                    borderColor: palette.red,
                    color: palette.red,
                  }}
                >
                  Reset Storage
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="mc-btn mc-btn-gold cursor-pointer px-3 py-1.5 font-mono text-xs"
      >
        DEV
      </button>
    </div>,
    document.body
  );
}

export default function DevToolbar() {
  return <DevToolbarInner />;
}
