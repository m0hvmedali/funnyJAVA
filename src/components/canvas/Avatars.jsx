import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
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
  hoodieLight: '#FFB3D1',
  pants: '#D9468F',
  shoes: '#FFE4F0',
  eye: '#3B0A2A',
  edge: '#2A101E',
};

function BlockyUserAvatar({ userPositionRef }) {
  const userImage = useGameStore((state) => state.userImage);

  const rootRef = useRef(null);
  const bodyRef = useRef(null);
  const headRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);
  const leftLegRef = useRef(null);
  const rightLegRef = useRef(null);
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
      if (loadedTexture) {
        loadedTexture.dispose();
      }
    };
  }, [userImage]);

  const faceTexture =
    userImage && textureEntry?.url === userImage ? textureEntry.texture : null;

  useFrame((state, delta) => {
    if (!rootRef.current) return;

    const t = state.clock.elapsedTime;
    const step = 1 - Math.exp(-8 * delta);
    const { lastKeystrokeTime, workspaceMode } = useGameStore.getState();
    const isTyping = Date.now() - lastKeystrokeTime < 450;

    // Move toward cashier counter when typing or in desk mode
    const targetX = isTyping || workspaceMode === 'desk' ? -0.25 : -0.55;
    const targetZ = isTyping || workspaceMode === 'desk' ? -0.35 : 0.25;

    const dx = targetX - rootRef.current.position.x;
    const dz = targetZ - rootRef.current.position.z;
    const isWalking = Math.hypot(dx, dz) > 0.04;

    rootRef.current.position.x = THREE.MathUtils.lerp(rootRef.current.position.x, targetX, step);
    rootRef.current.position.z = THREE.MathUtils.lerp(rootRef.current.position.z, targetZ, step);

    // Steppy blocky bounce on keystroke or walking (applied to bodyRef so nameplate stays steady)
    const steppyBounce = isTyping
      ? Math.abs(Math.sin(t * 18)) * 0.04
      : isWalking
        ? Math.abs(Math.sin(t * 10)) * 0.06
        : 0;
    if (bodyRef.current) {
      bodyRef.current.position.y = THREE.MathUtils.lerp(
        bodyRef.current.position.y,
        steppyBounce,
        step * 1.5
      );
    }

    const targetRotY = isTyping || workspaceMode === 'desk' ? Math.PI : Math.PI + 0.35;
    rootRef.current.rotation.y = THREE.MathUtils.lerp(
      rootRef.current.rotation.y,
      targetRotY,
      step
    );

    userPositionRef.current.copy(rootRef.current.position);

    // Articulated blocky limbs (Steppy Animation)
    const swing = isTyping
      ? Math.sin(t * 22) * 0.55
      : isWalking
        ? Math.sin(t * 10) * 0.5
        : 0;

    if (leftArmRef.current && rightArmRef.current) {
      const baseArmX = isTyping ? -0.95 : 0;
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
        leftArmRef.current.rotation.x,
        baseArmX + swing,
        step * 1.5
      );
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
        rightArmRef.current.rotation.x,
        baseArmX - swing,
        step * 1.5
      );
    }

    if (leftLegRef.current && rightLegRef.current) {
      const legSwing = isWalking ? Math.sin(t * 10) * 0.45 : 0;
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(
        leftLegRef.current.rotation.x,
        legSwing,
        step
      );
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(
        rightLegRef.current.rotation.x,
        -legSwing,
        step
      );
    }

    if (headRef.current) {
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        isTyping ? 0.14 : 0,
        step
      );
    }
  });

  return (
    <group ref={rootRef} position={[-0.55, 0, 0.25]} scale={0.62}>
      <group ref={bodyRef}>
        {/* Blocky Legs & Pink Sneakers */}
        <group ref={leftLegRef} position={[-0.12, 0.55, 0]}>
          <mesh position={[0, -0.19, 0]} castShadow>
            <boxGeometry args={[0.2, 0.38, 0.2]} />
            <meshToonMaterial color={JUDY_PINK.pants} />
            <Edges threshold={15} color={JUDY_PINK.edge} />
          </mesh>
          <mesh position={[0, -0.44, 0.02]} castShadow>
            <boxGeometry args={[0.21, 0.12, 0.24]} />
            <meshToonMaterial color={JUDY_PINK.shoes} />
            <Edges threshold={15} color={JUDY_PINK.edge} />
          </mesh>
        </group>
        <group ref={rightLegRef} position={[0.12, 0.55, 0]}>
          <mesh position={[0, -0.19, 0]} castShadow>
            <boxGeometry args={[0.2, 0.38, 0.2]} />
            <meshToonMaterial color={JUDY_PINK.pants} />
            <Edges threshold={15} color={JUDY_PINK.edge} />
          </mesh>
          <mesh position={[0, -0.44, 0.02]} castShadow>
            <boxGeometry args={[0.21, 0.12, 0.24]} />
            <meshToonMaterial color={JUDY_PINK.shoes} />
            <Edges threshold={15} color={JUDY_PINK.edge} />
          </mesh>
        </group>

        {/* Pink Hoodie Torso + Pocket + Hood Collar */}
        <mesh position={[0, 0.85, 0]} castShadow>
          <boxGeometry args={[0.46, 0.58, 0.26]} />
          <meshToonMaterial color={JUDY_PINK.hoodie} />
          <Edges threshold={15} color={JUDY_PINK.edge} />
        </mesh>
        <mesh position={[0, 0.72, 0.14]} castShadow>
          <boxGeometry args={[0.3, 0.18, 0.03]} />
          <meshToonMaterial color={JUDY_PINK.hoodieLight} />
          <Edges threshold={15} color={JUDY_PINK.edge} />
        </mesh>
        <mesh position={[0, 1.12, -0.11]} castShadow>
          <boxGeometry args={[0.48, 0.14, 0.12]} />
          <meshToonMaterial color={JUDY_PINK.hoodieLight} />
          <Edges threshold={15} color={JUDY_PINK.edge} />
        </mesh>

        {/* Blocky Pink Sleeves + Hands */}
        <group ref={leftArmRef} position={[-0.34, 1.05, 0]}>
          <mesh position={[0, -0.14, 0]} castShadow>
            <boxGeometry args={[0.18, 0.36, 0.2]} />
            <meshToonMaterial color={JUDY_PINK.hoodie} />
            <Edges threshold={15} color={JUDY_PINK.edge} />
          </mesh>
          <mesh position={[0, -0.4, 0]} castShadow>
            <boxGeometry args={[0.16, 0.16, 0.18]} />
            <meshToonMaterial color={JUDY_PINK.skin} />
            <Edges threshold={15} color={JUDY_PINK.edge} />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.34, 1.05, 0]}>
          <mesh position={[0, -0.14, 0]} castShadow>
            <boxGeometry args={[0.18, 0.36, 0.2]} />
            <meshToonMaterial color={JUDY_PINK.hoodie} />
            <Edges threshold={15} color={JUDY_PINK.edge} />
          </mesh>
          <mesh position={[0, -0.4, 0]} castShadow>
            <boxGeometry args={[0.16, 0.16, 0.18]} />
            <meshToonMaterial color={JUDY_PINK.skin} />
            <Edges threshold={15} color={JUDY_PINK.edge} />
          </mesh>
        </group>

        {/* Blocky Head + Voxel Hair & Pink Bow */}
        <group ref={headRef} position={[0, 1.42, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.46, 0.46, 0.46]} />
            <meshToonMaterial color={JUDY_PINK.skin} />
            <Edges threshold={15} color={JUDY_PINK.edge} />
          </mesh>

          {/* Voxel Hair Cap, Bangs, Side Locks & Long Back Hair */}
          <mesh position={[0, 0.2, 0]} castShadow>
            <boxGeometry args={[0.5, 0.14, 0.5]} />
            <meshToonMaterial color={JUDY_PINK.hair} />
            <Edges threshold={15} color={JUDY_PINK.edge} />
          </mesh>
          <mesh position={[0, -0.02, -0.2]} castShadow>
            <boxGeometry args={[0.5, 0.52, 0.14]} />
            <meshToonMaterial color={JUDY_PINK.hair} />
            <Edges threshold={15} color={JUDY_PINK.edge} />
          </mesh>
          <mesh position={[-0.24, -0.02, -0.02]} castShadow>
            <boxGeometry args={[0.1, 0.48, 0.36]} />
            <meshToonMaterial color={JUDY_PINK.hair} />
            <Edges threshold={15} color={JUDY_PINK.edge} />
          </mesh>
          <mesh position={[0.24, -0.02, -0.02]} castShadow>
            <boxGeometry args={[0.1, 0.48, 0.36]} />
            <meshToonMaterial color={JUDY_PINK.hair} />
            <Edges threshold={15} color={JUDY_PINK.edge} />
          </mesh>
          <mesh position={[0, 0.16, 0.22]} castShadow>
            <boxGeometry args={[0.46, 0.12, 0.06]} />
            <meshToonMaterial color={JUDY_PINK.hair} />
            <Edges threshold={15} color={JUDY_PINK.edge} />
          </mesh>

          {/* Cute Pink Voxel Hair Bow */}
          <group position={[0.16, 0.3, 0.08]}>
            <mesh position={[-0.08, 0, 0]}>
              <boxGeometry args={[0.11, 0.09, 0.07]} />
              <meshToonMaterial color={JUDY_PINK.hairBow} />
              <Edges threshold={15} color={JUDY_PINK.edge} />
            </mesh>
            <mesh position={[0.08, 0, 0]}>
              <boxGeometry args={[0.11, 0.09, 0.07]} />
              <meshToonMaterial color={JUDY_PINK.hairBow} />
              <Edges threshold={15} color={JUDY_PINK.edge} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.06, 0.06, 0.09]} />
              <meshToonMaterial color={JUDY_PINK.hoodie} />
            </mesh>
          </group>

          {faceTexture ? (
            <mesh position={[0, 0, 0.235]}>
              <planeGeometry args={[0.38, 0.38]} />
              <meshBasicMaterial map={faceTexture} toneMapped={false} />
            </mesh>
          ) : (
            <group position={[0, 0, 0.235]}>
              <mesh position={[-0.1, 0.03, 0]}>
                <boxGeometry args={[0.08, 0.09, 0.01]} />
                <meshBasicMaterial color={JUDY_PINK.eye} />
              </mesh>
              <mesh position={[0.1, 0.03, 0]}>
                <boxGeometry args={[0.08, 0.09, 0.01]} />
                <meshBasicMaterial color={JUDY_PINK.eye} />
              </mesh>
              <mesh position={[-0.08, 0.05, 0.008]}>
                <boxGeometry args={[0.03, 0.03, 0.01]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
              <mesh position={[0.12, 0.05, 0.008]}>
                <boxGeometry args={[0.03, 0.03, 0.01]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
              <mesh position={[-0.14, -0.05, 0]}>
                <boxGeometry args={[0.07, 0.04, 0.01]} />
                <meshBasicMaterial color={JUDY_PINK.blush} />
              </mesh>
              <mesh position={[0.14, -0.05, 0]}>
                <boxGeometry args={[0.07, 0.04, 0.01]} />
                <meshBasicMaterial color={JUDY_PINK.blush} />
              </mesh>
              <mesh position={[0, -0.09, 0]}>
                <boxGeometry args={[0.12, 0.04, 0.01]} />
                <meshBasicMaterial color={JUDY_PINK.pants} />
              </mesh>
            </group>
          )}
        </group>
      </group>
    </group>
  );
}

function BlockyMentorAvatar() {
  const mentorState = useGameStore((state) => state.mentorState);
  const mentorSpeaking = useGameStore((state) => state.mentorSpeaking);

  const rootRef = useRef(null);
  const bodyRef = useRef(null);
  const headRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);
  const haloRef = useRef(null);
  const hintCubeRef = useRef(null);

  useFrame((state, delta) => {
    if (!rootRef.current) return;

    const t = state.clock.elapsedTime;
    const step = 1 - Math.exp(-8 * delta);
    const { combo, workspaceMode } = useGameStore.getState();

    // Independent station for Eng. Mohamed on the side (isolated from Judy's avatar)
    const targetX = workspaceMode === 'desk' ? 2.15 : 1.55;
    const targetY = workspaceMode === 'desk' ? 0.35 : 0;
    const targetZ = workspaceMode === 'desk' ? -0.75 : 0.25;

    rootRef.current.position.x = THREE.MathUtils.lerp(rootRef.current.position.x, targetX, step * 0.7);
    rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, targetY, step * 0.7);
    rootRef.current.position.z = THREE.MathUtils.lerp(rootRef.current.position.z, targetZ, step * 0.7);

    const bounce =
      mentorState === 'happy' || combo >= 10
        ? Math.abs(Math.sin(t * 5)) * 0.1
        : 0;
    if (bodyRef.current) {
      bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, bounce, step);
    }

    const targetRotY = workspaceMode === 'desk' ? -0.35 : Math.PI - 0.55;
    rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, step);

    // Stepped discrete head expressions + subtle speaking nod when audio plays
    if (headRef.current) {
      const steppedYaw =
        mentorState === 'thinking'
          ? Math.sin(t * 2.0) * 0.14
          : Math.round(Math.sin(t * 3.2) * 2) * 0.12;
      const targetHeadZ =
        mentorState === 'hint' ? 0.22 : mentorState === 'thinking' ? -0.18 : 0;
      const targetHeadX = mentorSpeaking ? Math.sin(t * 7.5) * 0.065 : 0;
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, steppedYaw, step);
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, targetHeadZ, step);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, targetHeadX, step);
    }

    if (leftArmRef.current && rightArmRef.current) {
      const cheer =
        mentorState === 'happy'
          ? -0.9 + Math.sin(t * 8) * 0.25
          : mentorState === 'thinking'
            ? -0.65
            : 0;
      const rightGesture =
        mentorState === 'thinking'
          ? 0
          : mentorSpeaking
            ? -0.28 + Math.sin(t * 5.5) * 0.12
            : -cheer * 0.5;
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, cheer, step);
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
        rightArmRef.current.rotation.x,
        rightGesture,
        step
      );
    }

    if (haloRef.current) {
      const targetScale = mentorState === 'happy' ? 1 : 0.001;
      haloRef.current.scale.setScalar(THREE.MathUtils.lerp(haloRef.current.scale.x, targetScale, step));
      haloRef.current.rotation.y = t * 2;
      haloRef.current.visible = haloRef.current.scale.x > 0.05;
    }

    if (hintCubeRef.current) {
      const showCube = mentorState === 'hint' || mentorState === 'thinking';
      const targetScale = showCube ? (mentorState === 'thinking' ? 0.78 + Math.sin(t * 5) * 0.12 : 1) : 0.001;
      hintCubeRef.current.scale.setScalar(THREE.MathUtils.lerp(hintCubeRef.current.scale.x, targetScale, step));
      hintCubeRef.current.rotation.y = t * (mentorState === 'thinking' ? 4.0 : 2.5);
      hintCubeRef.current.visible = hintCubeRef.current.scale.x > 0.05;
      const mat = hintCubeRef.current.material;
      if (mat) {
        const targetColor = mentorState === 'thinking' ? palette.sky : palette.yellow;
        mat.color.set(targetColor);
        mat.emissive.set(targetColor);
      }
    }
  });

  return (
    <group ref={rootRef} position={[0.45, 0, 0.3]} scale={0.62}>
      <group ref={bodyRef}>
        {/* Blocky Legs */}
        <mesh position={[-0.12, 0.3, 0]} castShadow>
          <boxGeometry args={[0.2, 0.5, 0.2]} />
          <meshToonMaterial color={palette.crust} />
          <Edges threshold={15} color={palette.surface0} />
        </mesh>
        <mesh position={[0.12, 0.3, 0]} castShadow>
          <boxGeometry args={[0.2, 0.5, 0.2]} />
          <meshToonMaterial color={palette.crust} />
          <Edges threshold={15} color={palette.surface0} />
        </mesh>

        {/* Blocky Torso */}
        <mesh position={[0, 0.85, 0]} castShadow>
          <boxGeometry args={[0.48, 0.58, 0.26]} />
          <meshToonMaterial color={palette.grass} />
          <Edges threshold={15} color={palette.crust} />
        </mesh>

        {/* Golden Voxel Tie / Badge */}
        <mesh position={[0, 0.9, 0.14]}>
          <boxGeometry args={[0.12, 0.28, 0.03]} />
          <meshToonMaterial color={palette.yellow} emissive={palette.yellow} emissiveIntensity={0.3} />
        </mesh>

        {/* Blocky Arms */}
        <group ref={leftArmRef} position={[-0.35, 1.05, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <boxGeometry args={[0.18, 0.52, 0.2]} />
            <meshToonMaterial color={palette.surface1} />
            <Edges threshold={15} color={palette.crust} />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.35, 1.05, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <boxGeometry args={[0.18, 0.52, 0.2]} />
            <meshToonMaterial color={palette.surface1} />
            <Edges threshold={15} color={palette.crust} />
          </mesh>
        </group>

        {/* Blocky Head */}
        <group ref={headRef} position={[0, 1.42, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.46, 0.46, 0.46]} />
            <meshToonMaterial color={palette.surface0} />
            <Edges threshold={15} color={palette.crust} />
          </mesh>
          <mesh position={[-0.09, 0.04, 0.235]}>
            <boxGeometry args={[0.07, 0.07, 0.01]} />
            <meshBasicMaterial color={palette.yellow} />
          </mesh>
          <mesh position={[0.09, 0.04, 0.235]}>
            <boxGeometry args={[0.07, 0.07, 0.01]} />
            <meshBasicMaterial color={palette.yellow} />
          </mesh>
        </group>

        {/* Happy Voxel Crown */}
        <mesh ref={haloRef} position={[0, 1.85, 0]} scale={0.001}>
          <boxGeometry args={[0.36, 0.08, 0.36]} />
          <meshToonMaterial color={palette.green} emissive={palette.green} emissiveIntensity={1.2} />
          <Edges threshold={15} color={palette.crust} />
        </mesh>

        {/* Hint Voxel Alert Cube */}
        <mesh ref={hintCubeRef} position={[0, 1.9, 0]} scale={0.001}>
          <boxGeometry args={[0.18, 0.18, 0.18]} />
          <meshToonMaterial color={palette.yellow} emissive={palette.yellow} emissiveIntensity={1.5} />
          <Edges threshold={15} color={palette.crust} />
        </mesh>
      </group>
    </group>
  );
}

export default function Avatars() {
  const userPositionRef = useRef(new THREE.Vector3(-0.55, 0, 0.25));

  return (
    <group>
      <BlockyUserAvatar userPositionRef={userPositionRef} />
      <BlockyMentorAvatar />
    </group>
  );
}
