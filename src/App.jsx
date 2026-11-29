import Scene from './components/canvas/Scene';
import AvatarCursorLayer from './components/canvas/AvatarCursorLayer';
import LevelNavigator from './components/layout/LevelNavigator';
import Onboarding from './components/ui/Onboarding';
import KnowledgeVaultModal from './components/ui/KnowledgeVaultModal';
import Level1FinaleModal from './components/ui/Level1FinaleModal';
import MentorSideBubble from './components/ui/MentorSideBubble';
import BackgroundMusic from './components/audio/BackgroundMusic';
import DevToolbar from './components/dev/DevToolbar';
import JourneyMap, { StudioMapTopBar } from './components/layout/JourneyMap';
import Page01_EngineStart from './levels/level1/pages/Page01_EngineStart';
import Page02_ReceiptFormatting from './levels/level1/pages/Page02_ReceiptFormatting';
import Page03_Identifiers from './levels/level1/pages/Page03_Identifiers';
import Page04_Comments from './levels/level1/pages/Page04_Comments';
import Page05_VariablesAndTypes from './levels/level1/pages/Page05_VariablesAndTypes';
import Page06_Operators from './levels/level1/pages/Page06_Operators';
import Page08_StringConcatenation from './levels/level1/pages/Page08_StringConcatenation';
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

  return null;
}

export default function App() {
  const isStarted = useGameStore((state) => state.isStarted);
  const viewMode = useGameStore((state) => state.viewMode);
  const mapComputerOpen = useGameStore((state) => state.mapComputerOpen);
  const workspaceMode = useGameStore((state) => state.workspaceMode);
  const studioFocusMode = useGameStore((state) => state.studioFocusMode);

  const showInWorldMap = isStarted && viewMode === 'map' && mapComputerOpen;
  const showInWorldDesk =
    isStarted && viewMode === 'lesson' && workspaceMode === 'desk' && !studioFocusMode;

  const inWorldUI = showInWorldMap ? (
    <JourneyMap />
  ) : showInWorldDesk ? (
    <ActivePageRenderer />
  ) : null;

  return (
    <div
      className={`relative min-h-screen w-screen overflow-hidden ${
        isStarted ? 'custom-avatar-cursor' : ''
      }`}
      style={{ backgroundColor: palette.crust }}
    >
      {/* Full-Screen Voxel 3D Studio with In-World <Html transform> Display */}
      <div className="fixed inset-0 z-0 h-screen w-screen">
        <Scene inWorldUI={inWorldUI} />
      </div>

      {/* Top HUD Bar during Studio Map or Lesson Mode */}
      {isStarted && viewMode === 'map' && !mapComputerOpen && <StudioMapTopBar />}
      {isStarted && viewMode === 'lesson' && <LevelNavigator />}

      {/* Onboarding or Wide-Mode Dialogue Overlays */}
      {!isStarted ? (
        <Onboarding />
      ) : (
        viewMode === 'lesson' && workspaceMode === 'wide' && <ActivePageRenderer />
      )}

      {/* Persistent Knowledge Vault Modal */}
      {isStarted && <KnowledgeVaultModal />}

      {/* Isolated Side Speech Bubble for Eng. Mohamed */}
      <MentorSideBubble />

      {/* 3D Floating Voxel Avatar Cursor Layer */}
      {isStarted && <AvatarCursorLayer />}

      {/* Level 1 Completion Cinema Video */}
      <Level1FinaleModal />

      {/* Continuous Looping Background Music (pauses while TTS speaks) */}
      <BackgroundMusic />

      {/* Developer Toolbar (enabled in production by explicit exception) */}
      <DevToolbar />
    </div>
  );
}
