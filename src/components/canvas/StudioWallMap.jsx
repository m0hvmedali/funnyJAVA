import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import * as THREE from 'three';
import { LEVELS_REGISTRY } from '../../levels/levelsRegistry';
import { useGameStore } from '../../store/useGameStore';

const MAP_W = 4.6;
const MAP_H = 2.5875; // 16:9

const MOUNTAIN_PINS = [
  { id: 1, x: 18, y: 69 },
  { id: 2, x: 50, y: 74 },
  { id: 3, x: 16, y: 31 },
  { id: 4, x: 40, y: 40 },
  { id: 5, x: 78, y: 55 },
  { id: 6, x: 64, y: 20 },
  { id: 7, x: 90, y: 20 },
];

const DARK_BEIGE = {
  boxOpen: '#5C452E',
  boxLocked: '#443424',
  faceOpen: '#4E3B27',
  faceLocked: '#3B2D1F',
  highlightOpen: '#967652',
  highlightLocked: '#6E563E',
  shadow: '#1E160E',
  borderOpen: '#FFD97D',
  borderLocked: '#755C43',
  badgeOpen: '#7D5F3D',
  badgeLocked: '#2A1F15',
  textOpen: '#FFFFFF',
  textLocked: '#FFF5E4',
  subOpen: '#FFE27A',
  subLocked: '#E6C79C',
};

function createLevelBoxTexture(level, completedCount, totalCount) {
  const scale = 3;
  const w = 320 * scale; // 960px ultra-sharp canvas
  const h = 128 * scale; // 384px
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const isOpen = level.unlocked;

  // Base Dark Beige Fill
  ctx.fillStyle = isOpen ? DARK_BEIGE.faceOpen : DARK_BEIGE.faceLocked;
  ctx.fillRect(0, 0, w, h);

  // Crisp 3D Pixel Bevel Highlights & Shadows
  ctx.fillStyle = isOpen ? DARK_BEIGE.highlightOpen : DARK_BEIGE.highlightLocked;
  ctx.fillRect(0, 0, w, 18);
  ctx.fillRect(0, 0, 18, h);

  ctx.fillStyle = DARK_BEIGE.shadow;
  ctx.fillRect(0, h - 18, w, 18);
  ctx.fillRect(w - 18, 0, 18, h);

  // Inner Frame
  ctx.strokeStyle = isOpen ? DARK_BEIGE.borderOpen : DARK_BEIGE.borderLocked;
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  // Top Pill Badge: LVL X
  ctx.fillStyle = isOpen ? DARK_BEIGE.badgeOpen : DARK_BEIGE.badgeLocked;
  ctx.fillRect(46, 46, 260, 96);
  ctx.strokeStyle = DARK_BEIGE.shadow;
  ctx.lineWidth = 6;
  ctx.strokeRect(46, 46, 260, 96);

  // Strong crisp pixel drop-shadow for all text
  ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 4;

  ctx.fillStyle = isOpen ? DARK_BEIGE.textOpen : DARK_BEIGE.textLocked;
  ctx.font = 'bold 56px Consolas, "Courier New", monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText(`LVL ${level.id}`, 176, 96);

  // Top-right Status
  ctx.fillStyle = isOpen ? DARK_BEIGE.subOpen : DARK_BEIGE.subLocked;
  ctx.font = 'bold 50px Consolas, "Courier New", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(isOpen ? `OPEN ${completedCount}/${totalCount}` : 'LOCKED', w - 52, 96);

  // Bottom Title (bright white/warm cream for instant readability)
  ctx.textAlign = 'left';
  ctx.fillStyle = isOpen ? DARK_BEIGE.textOpen : DARK_BEIGE.textLocked;
  ctx.font = 'bold 62px "Segoe UI", Tahoma, sans-serif';
  const shortTitle = level.title.replace(/^Level \d+:\s*/, '');
  ctx.fillText(shortTitle, 50, 260);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  return texture;
}

function VoxelLevelBox({ level, pin, completedCount, totalCount, isInteractive, onSelect }) {
  const groupRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const x = (pin.x / 100 - 0.5) * MAP_W;
  const y = (0.5 - pin.y / 100) * MAP_H;
  const isOpen = level.unlocked;

  const faceTexture = useMemo(
    () => createLevelBoxTexture(level, completedCount, totalCount),
    [level, completedCount, totalCount]
  );

  useEffect(() => {
    return () => {
      faceTexture?.dispose();
    };
  }, [faceTexture]);

  useEffect(() => {
    if (!isInteractive || !hovered) return undefined;
    document.body.style.cursor = isOpen ? 'pointer' : 'not-allowed';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered, isInteractive, isOpen]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const step = 1 - Math.exp(-10 * delta);
    const pulse = isOpen && isInteractive ? Math.sin(state.clock.elapsedTime * 3) * 0.015 : 0;
    const targetZ = (hovered && isOpen && isInteractive ? 0.15 : 0.09) + pulse;
    groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, step);
  });

  return (
    <group
      ref={groupRef}
      position={[x, y, 0.09]}
      onPointerOver={(e) => {
        if (!isInteractive) return;
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={(e) => {
        if (!isInteractive) return;
        e.stopPropagation();
        setHovered(false);
      }}
      onClick={(e) => {
        if (!isInteractive || !isOpen) return;
        e.stopPropagation();
        onSelect(level.id);
      }}
    >
      {/* 3D Extruded Dark Beige Voxel Block */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.84, 0.34, 0.1]} />
        <meshToonMaterial color={isOpen ? DARK_BEIGE.boxOpen : DARK_BEIGE.boxLocked} />
        <Edges threshold={15} color={DARK_BEIGE.shadow} />
      </mesh>

      {/* Ultra-Sharp Front Label Texture */}
      {faceTexture && (
        <mesh position={[0, 0, 0.052]}>
          <planeGeometry args={[0.81, 0.31]} />
          <meshBasicMaterial map={faceTexture} toneMapped={false} />
        </mesh>
      )}

      {/* 3D Voxel Beacon Flag on Unlocked Level 1 */}
      {isOpen && (
        <group position={[0.33, 0.25, 0]}>
          <mesh position={[0.04, 0, 0]}>
            <boxGeometry args={[0.03, 0.2, 0.03]} />
            <meshToonMaterial color={DARK_BEIGE.shadow} />
          </mesh>
          <mesh position={[-0.04, 0.05, 0]}>
            <boxGeometry args={[0.15, 0.09, 0.03]} />
            <meshToonMaterial
              color={DARK_BEIGE.borderOpen}
              emissive={DARK_BEIGE.borderOpen}
              emissiveIntensity={0.35}
            />
            <Edges threshold={15} color={DARK_BEIGE.shadow} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export default function StudioWallMap() {
  const isStarted = useGameStore((state) => state.isStarted);
  const viewMode = useGameStore((state) => state.viewMode);
  const mapComputerOpen = useGameStore((state) => state.mapComputerOpen);
  const completedPages = useGameStore((state) => state.completedPages);
  const setMapComputerOpen = useGameStore((state) => state.setMapComputerOpen);

  const [mapTexture, setMapTexture] = useState(null);

  useEffect(() => {
    let active = true;
    let loaded = null;
    const loader = new THREE.TextureLoader();

    loader.load('/minecraft-world-map.jpg', (tex) => {
      if (!active) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = 16;
      tex.needsUpdate = true;
      loaded = tex;
      setMapTexture(tex);
    });

    return () => {
      active = false;
      if (loaded) loaded.dispose();
    };
  }, []);

  const isInteractive = isStarted && viewMode === 'map' && !mapComputerOpen;

  return (
    <group position={[0, 2.26, -3.28]}>
      {/* Chunky Dark Oak & Beige 3D Wall Frame */}
      <mesh position={[0, 0, -0.02]} castShadow receiveShadow>
        <boxGeometry args={[MAP_W + 0.28, MAP_H + 0.28, 0.1]} />
        <meshToonMaterial color="#5C442E" />
        <Edges threshold={15} color={DARK_BEIGE.shadow} />
      </mesh>

      {/* Inner Dark Beige Trim */}
      <mesh position={[0, 0, 0.015]}>
        <boxGeometry args={[MAP_W + 0.1, MAP_H + 0.1, 0.05]} />
        <meshToonMaterial color={DARK_BEIGE.boxLocked} />
        <Edges threshold={15} color={DARK_BEIGE.shadow} />
      </mesh>

      {/* Real Minecraft Overworld Map Plane */}
      {mapTexture && (
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[MAP_W, MAP_H]} />
          <meshBasicMaterial map={mapTexture} toneMapped={false} />
        </mesh>
      )}

      {/* 7 Real 3D Dark Beige Level Boxes Over the Mountains */}
      {LEVELS_REGISTRY.map((level) => {
        const pin = MOUNTAIN_PINS.find((p) => p.id === level.id) || MOUNTAIN_PINS[0];
        const totalCount = level.pages.length;
        const completedCount = level.pages.filter((p) => completedPages.includes(p.id)).length;
        return (
          <VoxelLevelBox
            key={level.id}
            level={level}
            pin={pin}
            completedCount={completedCount}
            totalCount={totalCount}
            isInteractive={isInteractive}
            onSelect={() => setMapComputerOpen(true)}
          />
        );
      })}
    </group>
  );
}
