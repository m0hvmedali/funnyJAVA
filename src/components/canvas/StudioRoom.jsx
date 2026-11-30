import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import * as THREE from 'three';
import { palette } from '../../theme/palette';
import { useGameStore } from '../../store/useGameStore';

function createCarvedWoodTexture(label) {
  const w = 512;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Oak wood background matching desk
  ctx.fillStyle = '#9E6F3E';
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal wood grain streaks
  ctx.fillStyle = 'rgba(58, 36, 18, 0.16)';
  for (let y = 14; y < h; y += 22) {
    ctx.fillRect(0, y, w, 4);
  }

  // Carved inner groove border
  ctx.strokeStyle = '#4B2E16';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.strokeStyle = '#C99B63';
  ctx.lineWidth = 3;
  ctx.strokeRect(16, 16, w - 32, h - 32);

  // Carved Arabic text (highlight bevel + deep burned-wood groove)
  ctx.font = 'bold 82px Tahoma, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#CFA068';
  ctx.fillText(label, w / 2 + 3, h / 2 + 4);

  ctx.fillStyle = '#2B180A';
  ctx.fillText(label, w / 2, h / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  return tex;
}

function CarvedDeskNameplate({ position, label }) {
  const texture = useMemo(() => createCarvedWoodTexture(label), [label]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  if (!texture) return null;

  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[0.74, 0.23]} />
      <meshStandardMaterial map={texture} roughness={0.85} />
    </mesh>
  );
}

function VoxelBlock({
  position,
  args,
  color,
  emissive,
  emissiveIntensity = 0,
  rotation = [0, 0, 0],
  castShadow = true,
  receiveShadow = true,
  edgeColor = palette.crust,
}) {
  return (
    <mesh
      position={position}
      rotation={rotation}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      <boxGeometry args={args} />
      <meshToonMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
      />
      <Edges threshold={15} color={edgeColor} />
    </mesh>
  );
}

function VoxelGridFloor() {
  return (
    <group>
      {/* Expanded Luxury Dark Plum-Obsidian Floor (blends seamlessly into fog) */}
      <mesh position={[0, -0.05, 0.5]} receiveShadow>
        <boxGeometry args={[28, 0.1, 28]} />
        <meshStandardMaterial color="#130E1D" roughness={0.85} metalness={0.1} />
      </mesh>
      {/* Subtle Pink-Tinted Grid Lines */}
      <gridHelper
        args={[28, 42, '#F472B6', '#F472B6']}
        position={[0, 0.002, 0.5]}
        onUpdate={(self) => {
          const mats = Array.isArray(self.material) ? self.material : [self.material];
          mats.forEach((m) => {
            m.transparent = true;
            m.opacity = 0.12;
          });
        }}
      />
    </group>
  );
}

function VoxelBrickWalls() {
  const backBricks = useMemo(() => {
    const list = [];
    for (let row = 0; row < 4; row += 1) {
      for (let col = -3; col <= 4; col += 1) {
        const isAlt = (row + col) % 2 === 0;
        list.push({
          key: `b_${row}_${col}`,
          position: [col, 0.5 + row * 1.0, -3.6],
          color: isAlt ? palette.base : palette.surface0,
        });
      }
    }
    return list;
  }, []);

  const leftBricks = useMemo(() => {
    const list = [];
    for (let row = 0; row < 4; row += 1) {
      for (let col = -3; col <= 4; col += 1) {
        const isAlt = (row + col) % 2 === 0;
        list.push({
          key: `l_${row}_${col}`,
          position: [-3.6, 0.5 + row * 1.0, col],
          color: isAlt ? palette.mantle : palette.base,
        });
      }
    }
    return list;
  }, []);

  return (
    <group>
      {backBricks.map((b) => (
        <VoxelBlock
          key={b.key}
          position={b.position}
          args={[0.98, 0.98, 0.24]}
          color={b.color}
          castShadow={false}
        />
      ))}
      {leftBricks.map((b) => (
        <VoxelBlock
          key={b.key}
          position={b.position}
          args={[0.24, 0.98, 0.98]}
          color={b.color}
          castShadow={false}
        />
      ))}
    </group>
  );
}

function VoxelLaptop({ position = [0, 0.84, 0.14], monitorStatus = 'offline' }) {
  const screenMatRef = useRef(null);
  const isOffline = monitorStatus === 'offline';
  const isError = monitorStatus === 'error';

  const screenColor = isOffline
    ? palette.surface0
    : isError
      ? palette.red
      : monitorStatus === 'online'
        ? palette.green
        : palette.blue;
  const baseIntensity = isOffline ? 0.15 : isError ? 0.9 : 0.75;

  useFrame((state) => {
    if (!screenMatRef.current) return;
    const { combo } = useGameStore.getState();
    const boost = combo >= 8 ? 0.35 + Math.sin(state.clock.elapsedTime * 8) * 0.2 : 0;
    screenMatRef.current.emissiveIntensity = baseIntensity + boost;
  });

  return (
    <group position={position}>
      <VoxelBlock position={[0, 0.02, 0]} args={[0.52, 0.04, 0.36]} color={palette.surface2} />
      <VoxelBlock
        position={[0, 0.045, 0.02]}
        args={[0.42, 0.015, 0.18]}
        color={palette.crust}
        emissive={palette.blue}
        emissiveIntensity={0.35}
      />
      <group position={[0, 0.04, -0.16]} rotation={[-0.28, 0, 0]}>
        <VoxelBlock position={[0, 0.18, 0]} args={[0.52, 0.36, 0.035]} color={palette.surface1} />
        <mesh position={[0, 0.18, 0.02]}>
          <boxGeometry args={[0.44, 0.28, 0.01]} />
          <meshToonMaterial
            ref={screenMatRef}
            color={screenColor}
            emissive={screenColor}
            emissiveIntensity={baseIntensity}
          />
          <Edges threshold={15} color={palette.crust} />
        </mesh>
      </group>
    </group>
  );
}

function VoxelShelfWithJars({ position }) {
  const jars = [
    { x: -0.75, color: palette.mauve, lid: palette.yellow },
    { x: -0.35, color: palette.blue, lid: palette.sky },
    { x: 0.05, color: palette.green, lid: palette.yellow },
    { x: 0.45, color: palette.sky, lid: palette.blue },
    { x: 0.85, color: palette.yellow, lid: palette.mauve },
  ];

  return (
    <group position={position}>
      <VoxelBlock position={[0, 0, 0]} args={[2.2, 0.08, 0.36]} color={palette.surface1} />
      <VoxelBlock position={[-0.85, -0.1, -0.1]} args={[0.1, 0.14, 0.12]} color={palette.surface0} />
      <VoxelBlock position={[0.85, -0.1, -0.1]} args={[0.1, 0.14, 0.12]} color={palette.surface0} />

      {jars.map((jar, idx) => (
        <group key={idx} position={[jar.x, 0.16, 0]}>
          <VoxelBlock position={[0, 0, 0]} args={[0.22, 0.24, 0.22]} color={jar.color} />
          <VoxelBlock position={[0, 0.14, 0]} args={[0.25, 0.06, 0.25]} color={jar.lid} />
          <VoxelBlock position={[0, 0.02, 0.12]} args={[0.12, 0.08, 0.02]} color={palette.text} />
        </group>
      ))}
    </group>
  );
}

function VoxelChair({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <VoxelBlock position={[0, 0.04, 0]} args={[0.48, 0.08, 0.48]} color={palette.surface2} />
      <VoxelBlock position={[0, 0.24, 0]} args={[0.12, 0.32, 0.12]} color={palette.surface1} />
      <VoxelBlock position={[0, 0.44, 0]} args={[0.52, 0.1, 0.52]} color={palette.surface0} />
      <VoxelBlock position={[0, 0.74, -0.21]} args={[0.52, 0.52, 0.1]} color={palette.surface0} />
    </group>
  );
}

export default function StudioRoom() {
  const monitorStatus = useGameStore((state) => state.monitorStatus);

  return (
    <group>
      <VoxelGridFloor />
      <VoxelBrickWalls />

      {/* Voxel Area Rug behind characters */}
      <VoxelBlock
        position={[0, 0.02, -1.65]}
        args={[4.4, 0.04, 2.3]}
        color={palette.sand}
        castShadow={false}
      />

      {/* Back Voxel Shelves positioned to frame the background studio */}
      <VoxelShelfWithJars position={[-2.45, 1.95, -3.25]} />
      <VoxelShelfWithJars position={[2.45, 1.95, -3.25]} />

      {/* Wooden Voxel Cashier Desk moved to background behind avatars */}
      <group position={[0, 0, -2.35]}>
        <VoxelBlock position={[0, 0.78, 0]} args={[3.1, 0.12, 1.1]} color={palette.wood} />
        <VoxelBlock
          position={[0, 0.68, 0.51]}
          args={[3.1, 0.08, 0.08]}
          color={palette.studioBar}
          emissive={palette.pink}
          emissiveIntensity={0.22}
        />
        <VoxelBlock position={[-1.38, 0.36, 0]} args={[0.18, 0.72, 0.92]} color={palette.dirt} />
        <VoxelBlock position={[1.38, 0.36, 0]} args={[0.18, 0.72, 0.92]} color={palette.dirt} />

        <VoxelLaptop position={[0, 0.84, 0.08]} monitorStatus={monitorStatus} />
        <CarvedDeskNameplate position={[-0.84, 0.842, 0.02]} label="جودي" />
        <CarvedDeskNameplate position={[0.92, 0.842, 0.02]} label="محمد" />
      </group>

      {/* Voxel Chairs tucked neatly at background desk */}
      <VoxelChair position={[-0.65, 0, -1.78]} rotation={[0, Math.PI + 0.2, 0]} />
      <VoxelChair position={[1.05, 0, -1.72]} rotation={[0, Math.PI - 0.3, 0]} />
    </group>
  );
}
