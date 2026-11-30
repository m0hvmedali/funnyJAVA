import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Edges, Text } from '@react-three/drei';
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

// ─── Mechanical Key Click Synth (Web Audio API - Zero External Files) ────────
let sharedAudioCtx = null;

function playKeyClick() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
    if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume();

    const now = sharedAudioCtx.currentTime;

    // 1. Crisp switch click (short bandpass noise burst)
    const bufferSize = Math.floor(sharedAudioCtx.sampleRate * 0.018);
    const noiseBuffer = sharedAudioCtx.createBuffer(1, bufferSize, sharedAudioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }
    const noise = sharedAudioCtx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = sharedAudioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.Q.setValueAtTime(1.4, now);

    const noiseGain = sharedAudioCtx.createGain();
    noiseGain.gain.setValueAtTime(0.28, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);

    noise.connect(filter).connect(noiseGain).connect(sharedAudioCtx.destination);
    noise.start(now);

    // 2. Soft keycap "thock" body
    const osc = sharedAudioCtx.createOscillator();
    const oscGain = sharedAudioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.035);

    oscGain.gain.setValueAtTime(0.18, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

    osc.connect(oscGain).connect(sharedAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.038);
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

function LaptopMarqueeScreen({ typedText = '' }) {
  const { canvas, texture } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 320;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return { canvas: c, texture: tex };
  }, []);

  const lastDrawRef = useRef(0);
  const texRef = useRef(texture);
  const typedTextRef = useRef(typedText);

  useEffect(() => {
    typedTextRef.current = typedText;
  }, [typedText]);

  useEffect(() => {
    texRef.current = texture;
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useFrame((state) => {
    const now = state.clock.elapsedTime;
    if (now - lastDrawRef.current < 0.033) return; // ~30 FPS throttle
    lastDrawRef.current = now;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 512;
    const H = 320;

    // 1. Dark LED background
    ctx.fillStyle = '#120B1C';
    ctx.fillRect(0, 0, W, H);

    // 2. Subtle horizontal scanlines (opacity 0.08)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    for (let y = 0; y < H; y += 6) {
      ctx.fillRect(0, y, W, 1);
    }

    // 3. Thin pink inner border
    ctx.strokeStyle = '#F472B6';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, W - 16, H - 16);

    // 4. Top Marquee Row (leftward)
    const topText = '  دودو ......   ★   دودو ......   ★  ';
    ctx.font = 'bold 34px Cairo, Tajawal, Tahoma, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#F472B6';
    const topW = ctx.measureText(topText).width;
    const topOffset = (now * 75) % topW;
    for (let x = -topOffset; x < W + topW; x += topW) {
      ctx.fillText(topText, x, 64);
    }

    // 5. Middle Row: Live Typed Output OR "loading....."
    const currentText = typedTextRef.current;
    if (currentText.length > 0) {
      const boxW = 420;
      const boxH = 74;
      const boxX = (W - boxW) / 2;
      const boxY = 123;

      ctx.fillStyle = '#1E1430';
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.strokeStyle = '#F472B6';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      const blink = Math.floor(now * 2.5) % 2 === 0 ? '|' : ' ';
      const isJudy = currentText.toLowerCase().includes('judy');
      const displayStr = isJudy ? `> ${currentText} 🩷${blink}` : `> ${currentText}${blink}`;

      ctx.font = 'bold 40px ui-monospace, Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = isJudy ? '#F472B6' : '#34D399';
      ctx.fillText(displayStr, W / 2, boxY + boxH / 2 + 2);
    } else {
      const dotCount = (Math.floor(now * 3) % 5) + 1;
      const dots = '.'.repeat(dotCount);
      ctx.font = 'bold 32px ui-monospace, Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#34D399';
      ctx.fillText(`loading${dots}`, W / 2, 152);

      const barW = 280;
      const barH = 10;
      const barX = (W - barW) / 2;
      const barY = 186;
      ctx.fillStyle = '#2A1B3D';
      ctx.fillRect(barX, barY, barW, barH);
      const prog = (now * 0.45) % 1;
      ctx.fillStyle = '#34D399';
      ctx.fillRect(barX, barY, barW * prog, barH);
    }

    // 6. Bottom Marquee Row (opposite direction: rightward)
    const botText = '  دودو    دودو    🩷    دودو    دودو    🩷  ';
    ctx.font = 'bold 32px Cairo, Tajawal, Tahoma, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FDF2F8';
    const botW = ctx.measureText(botText).width;
    const botOffset = (now * 75) % botW;
    for (let x = botOffset - botW; x < W + botW; x += botW) {
      ctx.fillText(botText, x, 252);
    }

    if (texRef.current) {
      texRef.current.needsUpdate = true;
    }
  });

  return (
    <mesh position={[0, 0.18, 0.026]} raycast={() => null}>
      <planeGeometry args={[0.44, 0.28]} />
      <meshStandardMaterial
        map={texture}
        emissiveMap={texture}
        emissive="#ffffff"
        emissiveIntensity={1.35}
        toneMapped={false}
        roughness={0.3}
      />
    </mesh>
  );
}

const JUDY_KEYS = [
  { label: 'j', x: -0.135 },
  { label: 'u', x: -0.045 },
  { label: 'd', x: 0.045 },
  { label: 'y', x: 0.135 },
];

const KEY_REST_Y = 0.048;
const KEY_PRESSED_Y = 0.039;

function VoxelKey({ label, x, isPressed, interactive, onPress }) {
  const groupRef = useRef(null);

  useFrame(() => {
    if (!groupRef.current) return;
    const targetY = isPressed ? KEY_PRESSED_Y : KEY_REST_Y;
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      0.38
    );
  });

  return (
    <group
      ref={groupRef}
      position={[x, KEY_REST_Y, 0.03]}
      onPointerOver={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        document.body.style.cursor = '';
      }}
      onPointerDown={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        onPress(label);
      }}
    >
      <mesh castShadow>
        <boxGeometry args={[0.072, 0.018, 0.082]} />
        <meshStandardMaterial
          color={isPressed ? '#4A2559' : '#2A1F3D'}
          emissive={isPressed ? '#F472B6' : '#000000'}
          emissiveIntensity={isPressed ? 0.55 : 0}
          roughness={0.55}
        />
        <Edges threshold={15} color="#F472B6" />
      </mesh>
      <Text
        position={[0, 0.011, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.042}
        fontWeight={800}
        anchorX="center"
        anchorY="middle"
        color={isPressed ? '#FBCFE8' : '#FFF5FA'}
        raycast={() => null}
      >
        {label}
      </Text>
    </group>
  );
}

function VoxelLaptop({ position = [0, 0.84, 0.14], monitorStatus = 'offline' }) {
  const laptopZoomed = useGameStore((state) => state.laptopZoomed);
  const setLaptopZoomed = useGameStore((state) => state.setLaptopZoomed);
  const viewMode = useGameStore((state) => state.viewMode);
  const mapComputerOpen = useGameStore((state) => state.mapComputerOpen);
  const [hovered, setHovered] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [pressedKey, setPressedKey] = useState(null);
  const releaseTimersRef = useRef({});

  const canZoom = viewMode === 'map' && !mapComputerOpen && !laptopZoomed;
  const canType = viewMode === 'map' && !mapComputerOpen;

  const triggerKeyPress = (char) => {
    playKeyClick();
    setPressedKey(char);

    if (releaseTimersRef.current[char]) {
      clearTimeout(releaseTimersRef.current[char]);
    }
    releaseTimersRef.current[char] = setTimeout(() => {
      setPressedKey((prev) => (prev === char ? null : prev));
    }, 140);

    setTypedText((prev) => {
      const next = prev + char;
      return next.length > 10 ? next.slice(-10) : next;
    });
  };

  useEffect(() => {
    const timers = releaseTimersRef.current;
    return () => {
      Object.values(timers).forEach(clearTimeout);
    };
  }, []);

  // Physical keyboard support while zoomed into the laptop
  useEffect(() => {
    if (!laptopZoomed) return undefined;

    const handleKeyDown = (e) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();

      if (key === 'backspace') {
        playKeyClick();
        setTypedText((prev) => prev.slice(0, -1));
        return;
      }

      if (['j', 'u', 'd', 'y'].includes(key)) {
        triggerKeyPress(key);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [laptopZoomed]);

  useEffect(() => {
    if (!canZoom || !hovered) return undefined;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = '';
    };
  }, [canZoom, hovered]);

  const isOffline = monitorStatus === 'offline';
  const isError = monitorStatus === 'error';

  const screenColor = isOffline
    ? palette.surface0
    : isError
      ? palette.red
      : monitorStatus === 'online'
        ? palette.green
        : palette.blue;

  return (
    <group
      position={position}
      onPointerOver={(e) => {
        if (!canZoom) return;
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={(e) => {
        if (!canZoom) return;
        e.stopPropagation();
        setHovered(false);
      }}
      onClick={(e) => {
        if (!canZoom) return;
        e.stopPropagation();
        setHovered(false);
        setLaptopZoomed(true);
      }}
    >
      <VoxelBlock position={[0, 0.02, 0]} args={[0.52, 0.04, 0.36]} color={palette.surface2} />

      {/* Real 3D Keyboard with 4 interactive keys: j u d y */}
      {JUDY_KEYS.map((k) => (
        <VoxelKey
          key={k.label}
          label={k.label}
          x={k.x}
          isPressed={pressedKey === k.label}
          interactive={laptopZoomed || canType}
          onPress={(char) => {
            if (canZoom) setLaptopZoomed(true);
            triggerKeyPress(char);
          }}
        />
      ))}

      <group position={[0, 0.04, -0.16]} rotation={[-0.28, 0, 0]}>
        <VoxelBlock position={[0, 0.18, 0]} args={[0.52, 0.36, 0.035]} color={palette.surface1} />
        <mesh position={[0, 0.18, 0.018]} raycast={() => null}>
          <boxGeometry args={[0.44, 0.28, 0.01]} />
          <meshToonMaterial color={screenColor} />
          <Edges threshold={15} color={palette.crust} />
        </mesh>
        <LaptopMarqueeScreen typedText={typedText} />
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
