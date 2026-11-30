import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Edges, Float, Sparkles, Text } from '@react-three/drei';
import * as THREE from 'three';
import { LEVELS_REGISTRY } from '../../levels/levelsRegistry';
import { useGameStore } from '../../store/useGameStore';
import IslandGLBModel from './IslandGLBModel';

const NO_RAYCAST = () => null;

// Wide S-Curve / Horseshoe Arc positions so no island occludes another
const ISLAND_ARC = {
  1: { x: -2.5, y: 0.48, z: 1.55, deck: '#34D399', rock: '#352849', rim: '#F472B6' },
  2: { x: -1.32, y: 0.58, z: 0.42, deck: '#FBBF24', rock: '#2A1F3D', rim: '#FBBF24' },
  3: { x: 0.0, y: 0.5, z: 1.5, deck: '#BAE6FD', rock: '#334155', rim: '#38BDF8' },
  4: { x: 1.32, y: 0.58, z: 0.42, deck: '#4C1D2E', rock: '#2A1F3D', rim: '#F43F5E' },
  5: { x: 2.5, y: 0.48, z: 1.55, deck: '#D97706', rock: '#352849', rim: '#FBBF24' },
};

function VoxelPadlock({ position }) {
  const ref = useRef(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2.2) * 0.025;
    ref.current.rotation.y = state.clock.elapsedTime * 0.7;
  });

  return (
    <group ref={ref} position={position} scale={0.78} raycast={NO_RAYCAST}>
      <mesh position={[0, 0, 0]} castShadow raycast={NO_RAYCAST}>
        <boxGeometry args={[0.18, 0.15, 0.09]} />
        <meshStandardMaterial color="#64748B" roughness={0.55} />
        <Edges threshold={15} color="#16111C" raycast={NO_RAYCAST} />
      </mesh>
      <mesh position={[-0.05, 0.11, 0]} raycast={NO_RAYCAST}>
        <boxGeometry args={[0.035, 0.09, 0.04]} />
        <meshStandardMaterial color="#94A3B8" />
      </mesh>
      <mesh position={[0.05, 0.11, 0]} raycast={NO_RAYCAST}>
        <boxGeometry args={[0.035, 0.09, 0.04]} />
        <meshStandardMaterial color="#94A3B8" />
      </mesh>
      <mesh position={[0, 0.15, 0]} raycast={NO_RAYCAST}>
        <boxGeometry args={[0.135, 0.035, 0.04]} />
        <meshStandardMaterial color="#94A3B8" />
      </mesh>
    </group>
  );
}

function LiveEnergyPath() {
  const orb1Ref = useRef(null);
  const orb2Ref = useRef(null);

  const { activeGeo, activeCurve, lockedGeo } = useMemo(() => {
    const p1 = new THREE.Vector3(ISLAND_ARC[1].x, ISLAND_ARC[1].y, ISLAND_ARC[1].z);
    const p2 = new THREE.Vector3(ISLAND_ARC[2].x, ISLAND_ARC[2].y, ISLAND_ARC[2].z);
    const p3 = new THREE.Vector3(ISLAND_ARC[3].x, ISLAND_ARC[3].y, ISLAND_ARC[3].z);
    const p4 = new THREE.Vector3(ISLAND_ARC[4].x, ISLAND_ARC[4].y, ISLAND_ARC[4].z);
    const p5 = new THREE.Vector3(ISLAND_ARC[5].x, ISLAND_ARC[5].y, ISLAND_ARC[5].z);

    const mid12 = p1.clone().lerp(p2, 0.5).add(new THREE.Vector3(-0.15, 0.16, 0.05));
    const cActive = new THREE.CatmullRomCurve3([p1, mid12, p2]);
    const gActive = new THREE.TubeGeometry(cActive, 32, 0.035, 8, false);

    const cLocked = new THREE.CatmullRomCurve3([p2, p3, p4, p5]);
    const gLocked = new THREE.TubeGeometry(cLocked, 64, 0.024, 8, false);

    return { activeGeo: gActive, activeCurve: cActive, lockedGeo: gLocked };
  }, []);

  useEffect(() => {
    return () => {
      activeGeo.dispose();
      lockedGeo.dispose();
    };
  }, [activeGeo, lockedGeo]);

  useFrame((state) => {
    const t = (state.clock.elapsedTime * 0.35) % 1;
    const t2 = (t + 0.5) % 1;
    if (orb1Ref.current) {
      orb1Ref.current.position.copy(activeCurve.getPointAt(t));
    }
    if (orb2Ref.current) {
      orb2Ref.current.position.copy(activeCurve.getPointAt(t2));
    }
  });

  return (
    <group raycast={NO_RAYCAST}>
      {/* Active Neon Pink Path (LVL 1 -> LVL 2) */}
      <mesh geometry={activeGeo} raycast={NO_RAYCAST}>
        <meshStandardMaterial
          color="#F472B6"
          emissive="#F472B6"
          emissiveIntensity={1.5}
          toneMapped={false}
          roughness={0.2}
        />
      </mesh>

      {/* Moving Light Orbs along Active Path */}
      <mesh ref={orb1Ref} raycast={NO_RAYCAST}>
        <sphereGeometry args={[0.065, 12, 12]} />
        <meshBasicMaterial color="#FFF5FA" toneMapped={false} />
      </mesh>
      <mesh ref={orb2Ref} raycast={NO_RAYCAST}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshBasicMaterial color="#FBCFE8" toneMapped={false} />
      </mesh>

      {/* Faint Waiting Path (LVL 2 -> LVL 5) */}
      <mesh geometry={lockedGeo} raycast={NO_RAYCAST}>
        <meshStandardMaterial
          color="#94A3B8"
          transparent
          opacity={0.25}
          roughness={0.6}
        />
      </mesh>
    </group>
  );
}

function FloatingEnchantedIsland({
  level,
  idx,
  cfg,
  isOpen,
  isInteractive,
  onSelect,
  onHoverChange,
}) {
  const floatGroupRef = useRef(null);
  const ringMatRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!isInteractive || !hovered) return undefined;
    document.body.style.cursor = isOpen ? 'pointer' : 'not-allowed';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered, isInteractive, isOpen]);

  useFrame((state, delta) => {
    if (!floatGroupRef.current) return;
    const t = state.clock.elapsedTime;
    const step = 1 - Math.exp(-9 * delta);

    const idleBreath = Math.sin(t * 1.6 + idx * 1.2) * 0.045;
    const hoverLift = hovered && isInteractive ? 0.16 : 0;
    const targetY = cfg.y + idleBreath + hoverLift;
    floatGroupRef.current.position.y = THREE.MathUtils.lerp(
      floatGroupRef.current.position.y,
      targetY,
      step
    );

    if (ringMatRef.current) {
      const targetEmissive = hovered && isInteractive ? 2.4 : isOpen ? 1.6 : 0.15;
      ringMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        ringMatRef.current.emissiveIntensity,
        targetEmissive,
        step
      );
    }
  });

  return (
    <group position={[cfg.x, 0, cfg.z]}>
      {/* Single Invisible Cylinder Hitbox (ONLY raycastable object per island!) */}
      <mesh
        position={[0, cfg.y + 0.55, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (!isInteractive) return;
          setHovered(true);
          onHoverChange(level.id);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          if (!isInteractive) return;
          setHovered(false);
          onHoverChange(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (!isInteractive || !isOpen) return;
          onSelect(level.id);
        }}
      >
        <cylinderGeometry args={[0.88, 0.88, 2.2, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Decorative Floating Island & Model (raycast disabled) */}
      <group ref={floatGroupRef} position={[0, cfg.y, 0]} raycast={NO_RAYCAST}>
        {/* Inverted Faceted Low-Poly Rocky Cone */}
        <mesh position={[0, -0.34, 0]} rotation={[Math.PI, 0, 0]} castShadow receiveShadow raycast={NO_RAYCAST}>
          <coneGeometry args={[0.84, 0.72, 7]} />
          <meshStandardMaterial color={cfg.rock} flatShading roughness={0.85} />
          <Edges threshold={20} color="#16111C" raycast={NO_RAYCAST} />
        </mesh>

        {/* Top Themed Deck */}
        <mesh position={[0, 0.04, 0]} castShadow receiveShadow raycast={NO_RAYCAST}>
          <cylinderGeometry args={[0.86, 0.84, 0.12, 7]} />
          <meshStandardMaterial
            color={isOpen ? cfg.deck : '#475569'}
            roughness={0.7}
            flatShading
          />
          <Edges threshold={20} color="#16111C" raycast={NO_RAYCAST} />
        </mesh>

        {/* Hologram Glowing Rim Ring (Blooms on Open Islands) */}
        <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={NO_RAYCAST}>
          <ringGeometry args={[0.78, 0.88, 28]} />
          <meshStandardMaterial
            ref={ringMatRef}
            color={isOpen ? cfg.rim : '#64748B'}
            emissive={isOpen ? cfg.rim : '#334155'}
            emissiveIntensity={isOpen ? 1.6 : 0.15}
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* GLB Model or Artistic Fallback resting on top of the deck */}
        <group position={[0, 0.1, 0]} raycast={NO_RAYCAST}>
          <IslandGLBModel url={level.modelUrl} levelId={level.id} isOpen={isOpen} />
        </group>

        {/* Tilted Stone Plaque with Carved <Text> on Front Edge (NO <Html>) */}
        <group position={[0, -0.06, 0.92]} rotation={[-0.28, 0, 0]} raycast={NO_RAYCAST}>
          <mesh raycast={NO_RAYCAST}>
            <boxGeometry args={[0.74, 0.35, 0.05]} />
            <meshStandardMaterial color="#16111C" roughness={0.85} />
            <Edges threshold={15} color={isOpen ? '#F472B6' : '#475569'} raycast={NO_RAYCAST} />
          </mesh>
          <Text
            position={[0, 0.06, 0.03]}
            fontSize={0.11}
            fontWeight={800}
            anchorX="center"
            anchorY="middle"
            color={isOpen ? '#FBCFE8' : '#94A3B8'}
            outlineWidth={0.01}
            outlineColor={isOpen ? '#DB2777' : '#0B0810'}
            raycast={NO_RAYCAST}
          >
            {`LVL ${level.id}`}
          </Text>
          <Text
            position={[0, -0.065, 0.03]}
            fontSize={0.068}
            fontWeight={700}
            anchorX="center"
            anchorY="middle"
            color={isOpen ? '#FFF5FA' : '#94A3B8'}
            outlineWidth={0.004}
            outlineColor="#0B0810"
            raycast={NO_RAYCAST}
          >
            {level.shortName}
          </Text>
        </group>

        {/* Open Level: Floating Crystal + Sparkles | Locked Level: Centered Voxel Padlock */}
        {isOpen ? (
          <group position={[0, 1.28, 0]} raycast={NO_RAYCAST}>
            <Float speed={2.5} rotationIntensity={0.25} floatIntensity={0.22}>
              <mesh castShadow raycast={NO_RAYCAST}>
                <octahedronGeometry args={[0.13, 0]} />
                <meshStandardMaterial
                  color={cfg.rim}
                  emissive={cfg.rim}
                  emissiveIntensity={1.6}
                  toneMapped={false}
                />
                <Edges threshold={15} color="#FFF5FA" raycast={NO_RAYCAST} />
              </mesh>
            </Float>
            <Sparkles count={16} scale={0.75} size={2.4} speed={0.4} color="#F472B6" raycast={NO_RAYCAST} />
          </group>
        ) : (
          <VoxelPadlock position={[0, 1.32, 0]} />
        )}
      </group>
    </group>
  );
}

export default function StudioWallMap() {
  const isStarted = useGameStore((state) => state.isStarted);
  const viewMode = useGameStore((state) => state.viewMode);
  const mapComputerOpen = useGameStore((state) => state.mapComputerOpen);
  const devUnlockAll = useGameStore((state) => state.devUnlockAll);
  const setActiveLevelId = useGameStore((state) => state.setActiveLevelId);
  const setMapComputerOpen = useGameStore((state) => state.setMapComputerOpen);
  const setHoveredLevelId = useGameStore((state) => state.setHoveredLevelId);

  const isInteractive = isStarted && viewMode === 'map' && !mapComputerOpen;

  const handleSelectIsland = (levelId) => {
    setHoveredLevelId(null);
    setActiveLevelId(levelId);
    setMapComputerOpen(true);
  };

  return (
    <group>
      {/* Soft Contact Shadows grounding all 5 floating islands */}
      <ContactShadows
        position={[0, 0.01, 1.0]}
        opacity={0.5}
        scale={7.8}
        blur={2.4}
        far={2.6}
        color="#050308"
      />

      <LiveEnergyPath />

      {LEVELS_REGISTRY.map((level, idx) => {
        const cfg = ISLAND_ARC[level.id] || ISLAND_ARC[1];
        const isOpen = level.unlocked || devUnlockAll;

        return (
          <FloatingEnchantedIsland
            key={level.id}
            level={level}
            idx={idx}
            cfg={cfg}
            isOpen={isOpen}
            isInteractive={isInteractive}
            onSelect={handleSelectIsland}
            onHoverChange={setHoveredLevelId}
          />
        );
      })}
    </group>
  );
}
