import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../../store/useGameStore';
import { palette } from '../../theme/palette';

const JUDY_PINK = {
  hair: '#C04878',
  hairBow: '#FF99C8',
  skin: '#FAD4C0',
  blush: '#FF85B3',
  hoodie: '#FF6FA8',
  pants: '#D9468F',
  eye: '#3B0A2A',
  edge: '#2A101E',
};

function CursorVoxelUser({ pointerRef, userPositionRef }) {
  const userImage = useGameStore((state) => state.userImage);

  const rootRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);
  const [textureEntry, setTextureEntry] = useState(null);

  useEffect(() => {
    if (!userImage) return;
    let active = true;
    let loadedTexture = null;
    const loader = new THREE.TextureLoader();

    loader.load(userImage, (texture) => {
      if (!active) {
        texture.dispose();
        return;
      }
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.needsUpdate = true;
      loadedTexture = texture;
      setTextureEntry({ url: userImage, texture });
    });

    return () => {
      active = false;
      if (loadedTexture) loadedTexture.dispose();
    };
  }, [userImage]);

  const faceTexture =
    userImage && textureEntry?.url === userImage ? textureEntry.texture : null;

  useFrame(({ clock, viewport }, delta) => {
    if (!rootRef.current) return;
    const t = clock.elapsedTime;
    const step = 1 - Math.exp(-12 * delta);
    const { lastKeystrokeTime } = useGameStore.getState();
    const isTyping = Date.now() - lastKeystrokeTime < 450;

    const targetX = (pointerRef.current.x * viewport.width) / 2 + 0.24;
    const targetY =
      (pointerRef.current.y * viewport.height) / 2 - 0.34 + Math.sin(t * 2.5) * 0.025;

    const dx = targetX - rootRef.current.position.x;
    rootRef.current.position.x = THREE.MathUtils.lerp(rootRef.current.position.x, targetX, 0.35);
    rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, targetY, 0.35);
    rootRef.current.rotation.z = THREE.MathUtils.lerp(
      rootRef.current.rotation.z,
      THREE.MathUtils.clamp(-dx * 0.45, -0.35, 0.35),
      step
    );

    userPositionRef.current.copy(rootRef.current.position);

    const swing = isTyping ? Math.sin(t * 24) * 0.45 : 0;
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
        leftArmRef.current.rotation.x,
        isTyping ? -0.9 + swing : 0,
        step * 1.4
      );
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
        rightArmRef.current.rotation.x,
        isTyping ? -0.9 - swing : 0,
        step * 1.4
      );
    }
  });

  return (
    <group ref={rootRef} scale={0.3}>
      <mesh position={[-0.12, -0.25, 0]}>
        <boxGeometry args={[0.2, 0.45, 0.2]} />
        <meshToonMaterial color={JUDY_PINK.pants} />
        <Edges threshold={15} color={JUDY_PINK.edge} />
      </mesh>
      <mesh position={[0.12, -0.25, 0]}>
        <boxGeometry args={[0.2, 0.45, 0.2]} />
        <meshToonMaterial color={JUDY_PINK.pants} />
        <Edges threshold={15} color={JUDY_PINK.edge} />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[0.46, 0.56, 0.26]} />
        <meshToonMaterial color={JUDY_PINK.hoodie} />
        <Edges threshold={15} color={JUDY_PINK.edge} />
      </mesh>
      <mesh ref={leftArmRef} position={[-0.34, 0.2, 0]}>
        <boxGeometry args={[0.18, 0.48, 0.2]} />
        <meshToonMaterial color={JUDY_PINK.hoodie} />
        <Edges threshold={15} color={JUDY_PINK.edge} />
      </mesh>
      <mesh ref={rightArmRef} position={[0.34, 0.2, 0]}>
        <boxGeometry args={[0.18, 0.48, 0.2]} />
        <meshToonMaterial color={JUDY_PINK.hoodie} />
        <Edges threshold={15} color={JUDY_PINK.edge} />
      </mesh>
      <group position={[0, 0.74, 0]}>
        <mesh>
          <boxGeometry args={[0.46, 0.46, 0.46]} />
          <meshToonMaterial color={JUDY_PINK.skin} />
          <Edges threshold={15} color={JUDY_PINK.edge} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[0.5, 0.14, 0.5]} />
          <meshToonMaterial color={JUDY_PINK.hair} />
          <Edges threshold={15} color={JUDY_PINK.edge} />
        </mesh>
        <mesh position={[0, -0.02, -0.2]}>
          <boxGeometry args={[0.5, 0.5, 0.14]} />
          <meshToonMaterial color={JUDY_PINK.hair} />
          <Edges threshold={15} color={JUDY_PINK.edge} />
        </mesh>
        <mesh position={[0.16, 0.3, 0.08]}>
          <boxGeometry args={[0.22, 0.09, 0.08]} />
          <meshToonMaterial color={JUDY_PINK.hairBow} />
          <Edges threshold={15} color={JUDY_PINK.edge} />
        </mesh>
        {faceTexture ? (
          <mesh position={[0, 0, 0.235]}>
            <planeGeometry args={[0.38, 0.38]} />
            <meshBasicMaterial map={faceTexture} toneMapped={false} />
          </mesh>
        ) : (
          <group position={[0, 0, 0.235]}>
            <mesh position={[-0.09, 0.04, 0]}>
              <boxGeometry args={[0.07, 0.08, 0.01]} />
              <meshBasicMaterial color={JUDY_PINK.eye} />
            </mesh>
            <mesh position={[0.09, 0.04, 0]}>
              <boxGeometry args={[0.07, 0.08, 0.01]} />
              <meshBasicMaterial color={JUDY_PINK.eye} />
            </mesh>
            <mesh position={[-0.13, -0.04, 0]}>
              <boxGeometry args={[0.06, 0.04, 0.01]} />
              <meshBasicMaterial color={JUDY_PINK.blush} />
            </mesh>
            <mesh position={[0.13, -0.04, 0]}>
              <boxGeometry args={[0.06, 0.04, 0.01]} />
              <meshBasicMaterial color={JUDY_PINK.blush} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}

export default function AvatarCursorLayer() {
  const reticleRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const userPositionRef = useRef(new THREE.Vector3(0, 0, 0));

  useEffect(() => {
    const handlePointerMove = (e) => {
      if (reticleRef.current) {
        reticleRef.current.style.transform = `translate3d(${e.clientX - 6}px, ${e.clientY - 6}px, 0) rotate(45deg)`;
      }
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden [&_*]:pointer-events-none">
      {/* Voxel Brick Cursor Reticle */}
      <div
        ref={reticleRef}
        className="pointer-events-none fixed left-0 top-0 h-3.5 w-3.5 border-2"
        style={{
          backgroundColor: JUDY_PINK.hoodie,
          borderColor: palette.text,
          boxShadow: `2px 2px 0px ${JUDY_PINK.edge}`,
          transform: 'translate3d(-24px, -24px, 0)',
        }}
      />

      {/* Transparent 3D Orthographic Voxel Cursor Canvas (Judy only — isolated from Mohamed) */}
      <Canvas
        gl={{ alpha: true, antialias: true }}
        orthographic
        camera={{ zoom: 100, position: [0, 0, 10] }}
        style={{ pointerEvents: 'none', background: 'transparent' }}
      >
        <ambientLight intensity={1.2} color={palette.text} />
        <directionalLight position={[3, 5, 6]} intensity={1.4} color={palette.text} />

        <CursorVoxelUser pointerRef={pointerRef} userPositionRef={userPositionRef} />
      </Canvas>
    </div>
  );
}
