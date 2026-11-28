import { Component, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Edges, Environment, Html } from '@react-three/drei';
import { palette } from '../../theme/palette';
import { useGameStore } from '../../store/useGameStore';
import StudioRoom from './StudioRoom';
import StudioWallMap from './StudioWallMap';
import Avatars from './Avatars';
import CameraRig from './CameraRig';

function InWorldVoxelScreen({ children }) {
  if (!children) return null;

  const handleWheel = (e) => {
    e.stopPropagation();
    if (e.defaultPrevented) return;

    let node = e.target instanceof Element ? e.target : null;
    const boundary = e.currentTarget;

    while (node && node !== boundary.parentElement) {
      if (node.classList?.contains('monaco-editor')) {
        return;
      }

      const style = window.getComputedStyle(node);
      const canScrollY =
        (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
        node.scrollHeight > node.clientHeight + 1;

      if (canScrollY && e.deltaY !== 0) {
        const before = node.scrollTop;
        node.scrollTop += e.deltaY;
        if (node.scrollTop !== before) {
          return;
        }
      }

      const canScrollX =
        (style.overflowX === 'auto' || style.overflowX === 'scroll') &&
        node.scrollWidth > node.clientWidth + 1;

      if (canScrollX && e.deltaX !== 0) {
        const beforeX = node.scrollLeft;
        node.scrollLeft += e.deltaX;
        if (node.scrollLeft !== beforeX) {
          return;
        }
      }

      if (node === boundary) break;
      node = node.parentElement;
    }
  };

  return (
    <group position={[0, 1.72, -1.65]}>
      {/* Chunky Oak Wood Voxel Monitor / Board Frame */}
      <mesh position={[0, 0, -0.04]} castShadow receiveShadow>
        <boxGeometry args={[3.86, 2.34, 0.1]} />
        <meshToonMaterial color={palette.wood} />
        <Edges threshold={15} color={palette.crust} />
      </mesh>

      {/* Grass Top Cap on Voxel Board */}
      <mesh position={[0, 1.21, -0.02]}>
        <boxGeometry args={[3.92, 0.1, 0.14]} />
        <meshToonMaterial color={palette.grass} />
        <Edges threshold={15} color={palette.crust} />
      </mesh>

      {/* Backing Stone Screen */}
      <mesh position={[0, 0, 0.02]}>
        <boxGeometry args={[3.6, 2.1, 0.02]} />
        <meshToonMaterial color={palette.crust} />
      </mesh>

      {/* In-World HTML Transform Surface */}
      <Html
        transform
        distanceFactor={1.42}
        position={[0, 0, 0.05]}
        style={{ pointerEvents: 'auto' }}
      >
        <div
          onWheel={handleWheel}
          className="h-[600px] w-[1020px] overflow-hidden border-4 shadow-2xl"
          style={{
            backgroundColor: palette.crust,
            borderColor: palette.darkStone,
          }}
        >
          {children}
        </div>
      </Html>
    </group>
  );
}

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="flex h-full w-full items-center justify-center p-6 text-center"
          style={{ backgroundColor: palette.crust, color: palette.text }}
        >
          <div className="mc-panel max-w-md p-5 space-y-2">
            <p className="text-sm font-bold" style={{ color: palette.gold }}>
              وضع الأداء الخفيف (2D)
            </p>
            <p className="text-xs leading-relaxed" style={{ color: palette.subtext }}>
              تعذّر تشغيل المشهد ثلاثي الأبعاد على هذا المتصفح، بس كل الدروس والألعاب شغالة طبيعي.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function Scene({ inWorldUI = null }) {
  const isLevel1FinaleOpen = useGameStore((state) => state.isLevel1FinaleOpen);
  const lightFactor = isLevel1FinaleOpen ? 0.08 : 1;

  return (
    <SceneErrorBoundary>
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ antialias: true }}
        camera={{ position: [4.2, 3.3, 4.2], fov: 42, near: 0.1, far: 50 }}
      >
        <color attach="background" args={[isLevel1FinaleOpen ? '#050605' : palette.sky]} />
        <fog attach="fog" args={[isLevel1FinaleOpen ? '#050605' : palette.sky, 11, 24]} />

        <Suspense fallback={null}>
          <Environment environmentIntensity={0.45 * lightFactor} preset="city" />
        </Suspense>

        <hemisphereLight args={[palette.text, palette.mantle, 0.85 * lightFactor]} />
        <ambientLight intensity={0.4 * lightFactor} color={palette.text} />

        <directionalLight
          position={[5, 7, 5]}
          intensity={1.6 * lightFactor}
          color={palette.text}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-near={1}
          shadow-camera-far={20}
          shadow-camera-left={-5}
          shadow-camera-right={5}
          shadow-camera-top={5}
          shadow-camera-bottom={-5}
          shadow-bias={-0.0005}
        />

        <pointLight position={[0, 1.9, -0.8]} intensity={2.2 * lightFactor} distance={6.5} color={palette.blue} />
        <pointLight position={[2.8, 2.4, 2.2]} intensity={0.95 * lightFactor} distance={8} color={palette.mauve} />

        <StudioRoom />
        <StudioWallMap />
        <Avatars />
        <InWorldVoxelScreen>{inWorldUI}</InWorldVoxelScreen>
        <CameraRig />
      </Canvas>
    </SceneErrorBoundary>
  );
}
