import Scene from './components/canvas/Scene';
import AvatarCursorLayer from './components/canvas/AvatarCursorLayer';
import LevelNavigator from './components/layout/LevelNavigator';
import Onboarding from './components/ui/Onboarding';
import KnowledgeVaultModal from './components/ui/KnowledgeVaultModal';
import LecturesNotesModal from './components/ui/LecturesNotesModal';
import Level1FinaleModal from './components/ui/Level1FinaleModal';
import Level2FinaleModal from './components/ui/Level2FinaleModal';
import Level3FinaleModal from './components/ui/Level3FinaleModal';
import Level4FinaleModal from './components/ui/Level4FinaleModal';
import Level5FinaleModal from './components/ui/Level5FinaleModal';
import RewardsGalleryPage from './components/ui/RewardsGalleryPage';
import MentorSideBubble from './components/ui/MentorSideBubble';
import DodyStickyNote from './components/ui/DodyStickyNote';
import DevToolbar from './components/dev/DevToolbar';
import JourneyMap, { StudioMapTopBar } from './components/layout/JourneyMap';
import LevelStoryBubble from './components/ui/LevelStoryBubble';
import Page01_EngineStart from './levels/level1/pages/Page01_EngineStart';
import Page02_ReceiptFormatting from './levels/level1/pages/Page02_ReceiptFormatting';
import Page03_Identifiers from './levels/level1/pages/Page03_Identifiers';
import Page04_Comments from './levels/level1/pages/Page04_Comments';
import Page05_VariablesAndTypes from './levels/level1/pages/Page05_VariablesAndTypes';
import Page06_Operators from './levels/level1/pages/Page06_Operators';
import Page08_StringConcatenation from './levels/level1/pages/Page08_StringConcatenation';
import Page01_TalaatBank from './levels/level2/pages/Page01_TalaatBank';
import Page02_TicketCounter from './levels/level2/pages/Page02_TicketCounter';
import Page03_VaultCasting from './levels/level2/pages/Page03_VaultCasting';
import Page04_AsciiElevator from './levels/level2/pages/Page04_AsciiElevator';
import L3Station1 from './levels/level3/L3Station1';
import L3Station2 from './levels/level3/L3Station2';
import L3Station3 from './levels/level3/L3Station3';
import L3Station4 from './levels/level3/L3Station4';
import L4Station1 from './levels/level4/L4Station1';
import L4Station2 from './levels/level4/L4Station2';
import L4Station3 from './levels/level4/L4Station3';
import L4Station4 from './levels/level4/L4Station4';
import L5Station1 from './levels/level5/L5Station1';
import L5Station2 from './levels/level5/L5Station2';
import L5Station3 from './levels/level5/L5Station3';
import L5Station4 from './levels/level5/L5Station4';
import { useEffect, useState } from 'react';
import DodoCinematicIntro from './components/ui/DodoCinematicIntro';
import { useGameStore } from './store/useGameStore';
import { palette } from './theme/palette';

function ActivePageRenderer() {
  const activeLevelId = useGameStore((state) => state.activeLevelId);
  const activePageId = useGameStore((state) => state.activePageId);

  if (activeLevelId === 1 && activePageId === 1) {
    return <Page01_EngineStart />;
  }
  if (activeLevelId === 1 && activePageId === 2) {
    return <Page02_ReceiptFormatting />;
  }
  if (activeLevelId === 1 && activePageId === 3) {
    return <Page03_Identifiers />;
  }
  if (activeLevelId === 1 && activePageId === 4) {
    return <Page04_Comments />;
  }
  if (activeLevelId === 1 && activePageId === 5) {
    return <Page05_VariablesAndTypes />;
  }
  if (activeLevelId === 1 && activePageId === 6) {
    return <Page06_Operators />;
  }
  if (activeLevelId === 1 && activePageId === 8) {
    return <Page08_StringConcatenation />;
  }
  if (activeLevelId === 2 && activePageId === 201) {
    return <Page01_TalaatBank />;
  }
  if (activeLevelId === 2 && activePageId === 202) {
    return <Page02_TicketCounter />;
  }
  if (activeLevelId === 2 && activePageId === 203) {
    return <Page03_VaultCasting />;
  }
  if (activeLevelId === 2 && activePageId === 204) {
    return <Page04_AsciiElevator />;
  }
  if (activeLevelId === 3 && activePageId === 301) {
    return <L3Station1 />;
  }
  if (activeLevelId === 3 && activePageId === 302) {
    return <L3Station2 />;
  }
  if (activeLevelId === 3 && activePageId === 303) {
    return <L3Station3 />;
  }
  if (activeLevelId === 3 && activePageId === 304) {
    return <L3Station4 />;
  }
  if (activeLevelId === 4 && activePageId === 401) {
    return <L4Station1 />;
  }
  if (activeLevelId === 4 && activePageId === 402) {
    return <L4Station2 />;
  }
  if (activeLevelId === 4 && activePageId === 403) {
    return <L4Station3 />;
  }
  if (activeLevelId === 4 && activePageId === 404) {
    return <L4Station4 />;
  }
  if (activeLevelId === 5 && activePageId === 501) {
    return <L5Station1 />;
  }
  if (activeLevelId === 5 && activePageId === 502) {
    return <L5Station2 />;
  }
  if (activeLevelId === 5 && activePageId === 503) {
    return <L5Station3 />;
  }
  if (activeLevelId === 5 && activePageId === 504) {
    return <L5Station4 />;
  }

  return null;
}

export default function App() {
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    let wakeLock = null;
    const requestWakeLock = async () => {
      try {
        if ('wakeLock' in navigator) {
          wakeLock = await navigator.wakeLock.request('screen');
        }
      } catch {
        // Ignore if Wake Lock is unsupported or denied
      }
    };
    requestWakeLock();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') requestWakeLock();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      wakeLock?.release?.().catch(() => {});
    };
  }, []);

  const handleIntroEnter = () => {
    setShowIntro(false);
  };

  const isStarted = useGameStore((state) => state.isStarted);
  const viewMode = useGameStore((state) => state.viewMode);
  const mapComputerOpen = useGameStore((state) => state.mapComputerOpen);
  const laptopZoomed = useGameStore((state) => state.laptopZoomed);
  const setLaptopZoomed = useGameStore((state) => state.setLaptopZoomed);
  const studioFocusMode = useGameStore((state) => state.studioFocusMode);

  useEffect(() => {
    if (!laptopZoomed) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLaptopZoomed(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [laptopZoomed, setLaptopZoomed]);

  const showLessonOverlay = isStarted && viewMode === 'lesson' && !studioFocusMode;

  return (
    <div
      className="relative min-h-screen w-screen overflow-hidden"
      style={{ backgroundColor: palette.crust }}
    >
      {/* ── Cinematic Intro (every visit/refresh) ────────────────────── */}
      {showIntro && <DodoCinematicIntro onEnter={handleIntroEnter} />}
      {!showIntro && (
        <div className="fixed inset-0 z-0 h-screen w-screen">
          <Scene inWorldUI={null} />
        </div>
      )}

      {/* Top HUD Bar & Hover Story Bubble during Studio Map or Lesson Mode */}
      {isStarted && viewMode === 'map' && !mapComputerOpen && <StudioMapTopBar />}
      {isStarted && viewMode === 'map' && !mapComputerOpen && !laptopZoomed && <LevelStoryBubble />}
      {isStarted && viewMode === 'map' && !mapComputerOpen && laptopZoomed && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4">
          <button
            type="button"
            onClick={() => setLaptopZoomed(false)}
            className="coddy-btn-primary pointer-events-auto cursor-pointer px-5 py-2.5 text-xs sm:text-sm"
          >
            ✕ إغلاق عرض اللابتوب والعودة للخريطة
          </button>
        </div>
      )}
      {isStarted && viewMode === 'lesson' && <LevelNavigator />}

      {/* JourneyMap Glass Drawer (opens when clicking a 3D island or Map button) */}
      {isStarted && viewMode === 'map' && mapComputerOpen && <JourneyMap />}

      {/* Onboarding or Native HiDPI 2D Lesson Overlays */}
      {!isStarted ? <Onboarding /> : showLessonOverlay && <ActivePageRenderer />}

      {/* Persistent Knowledge Vault & Lectures Notes Modals */}
      {isStarted && <KnowledgeVaultModal />}
      {isStarted && <LecturesNotesModal />}

      {/* Isolated Side Speech Bubble for Eng. Mohamed */}
      <MentorSideBubble />

      {/* 3D Floating Voxel Avatar Cursor Layer */}
      {isStarted && <AvatarCursorLayer />}

      {/* Level 1, Level 2 & Level 3 Completion Cinema Videos */}
      <Level1FinaleModal />
      <Level2FinaleModal />
      <Level3FinaleModal />
      <Level4FinaleModal />
      <Level5FinaleModal />

      {/* Rewards & Certificates Showcase */}
      <RewardsGalleryPage />

      {/* Floating Microsoft Sticky Notes ("Dody sticky note") */}
      {!showIntro && <DodyStickyNote />}

      {/* Developer Toolbar (enabled in production by explicit exception) */}
      <DevToolbar />
    </div>
  );
}
