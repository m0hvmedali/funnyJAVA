import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../../store/useGameStore';

const CAMERA_PRESETS = {
  wide: {
    position: new THREE.Vector3(4.2, 3.3, 4.2),
    target: new THREE.Vector3(0, 1.0, -0.5),
  },
  studioMap: {
    position: new THREE.Vector3(0, 5.0, 6.05),
    target: new THREE.Vector3(0, 0.35, 0.78),
  },
  laptopZoom: {
    position: new THREE.Vector3(0, 1.18, -1.32),
    target: new THREE.Vector3(0, 1.0, -2.38),
  },
  map: {
    position: new THREE.Vector3(0, 1.74, 2.05),
    target: new THREE.Vector3(0, 1.72, -1.65),
  },
  desk: {
    position: new THREE.Vector3(0, 1.72, 1.96),
    target: new THREE.Vector3(0, 1.72, -1.65),
  },
};

export default function CameraRig() {
  const isStarted = useGameStore((state) => state.isStarted);
  const viewMode = useGameStore((state) => state.viewMode);
  const mapComputerOpen = useGameStore((state) => state.mapComputerOpen);
  const laptopZoomed = useGameStore((state) => state.laptopZoomed);
  const workspaceMode = useGameStore((state) => state.workspaceMode);
  const studioFocusMode = useGameStore((state) => state.studioFocusMode);

  const { camera } = useThree();
  const orbitRef = useRef(null);
  const currentTargetRef = useRef(new THREE.Vector3(0, 1.0, -0.5));
  const isTransitioningRef = useRef(true);
  const parallaxOffsetRef = useRef(new THREE.Vector2(0, 0));

  const activePresetKey =
    !isStarted || studioFocusMode
      ? 'wide'
      : viewMode === 'map'
        ? mapComputerOpen
          ? 'map'
          : laptopZoomed
            ? 'laptopZoom'
            : 'studioMap'
        : workspaceMode === 'desk'
          ? 'desk'
          : 'wide';

  const isMapOrbitActive = activePresetKey === 'studioMap';

  useEffect(() => {
    isTransitioningRef.current = true;
    parallaxOffsetRef.current.set(0, 0);
  }, [activePresetKey]);

  useFrame((state, delta) => {
    const preset = CAMERA_PRESETS[activePresetKey] || CAMERA_PRESETS.wide;
    const step = 1 - Math.exp(-6 * delta);

    if (isMapOrbitActive) {
      // Smooth transition into Map View first
      if (isTransitioningRef.current) {
        camera.position.lerp(preset.position, step);
        currentTargetRef.current.lerp(preset.target, step);
        if (orbitRef.current) {
          orbitRef.current.target.copy(currentTargetRef.current);
          orbitRef.current.update();
        } else {
          camera.lookAt(currentTargetRef.current);
        }

        if (
          camera.position.distanceTo(preset.position) < 0.04 &&
          currentTargetRef.current.distanceTo(preset.target) < 0.04
        ) {
          camera.position.copy(preset.position);
          currentTargetRef.current.copy(preset.target);
          isTransitioningRef.current = false;
        }
        return;
      }

      // Gentle Mouse Parallax (±0.8 X, ±0.35 Y) harmonious with OrbitControls
      const targetPx = state.pointer.x * 0.8;
      const targetPy = state.pointer.y * 0.35;
      parallaxOffsetRef.current.x = THREE.MathUtils.lerp(parallaxOffsetRef.current.x, targetPx, step * 0.8);
      parallaxOffsetRef.current.y = THREE.MathUtils.lerp(parallaxOffsetRef.current.y, targetPy, step * 0.8);

      if (orbitRef.current) {
        orbitRef.current.target.set(
          preset.target.x + parallaxOffsetRef.current.x * 0.45,
          preset.target.y + parallaxOffsetRef.current.y * 0.45,
          preset.target.z
        );
        orbitRef.current.update();
      }
      return;
    }

    // Lesson / Desk / Wide Modes: 100% locked & stable camera
    if (!isTransitioningRef.current) {
      camera.position.copy(preset.position);
      camera.lookAt(preset.target);
      return;
    }

    camera.position.lerp(preset.position, step);
    currentTargetRef.current.lerp(preset.target, step);
    camera.lookAt(currentTargetRef.current);

    if (
      camera.position.distanceTo(preset.position) < 0.015 &&
      currentTargetRef.current.distanceTo(preset.target) < 0.015
    ) {
      camera.position.copy(preset.position);
      currentTargetRef.current.copy(preset.target);
      camera.lookAt(preset.target);
      isTransitioningRef.current = false;
    }
  });

  if (!isMapOrbitActive) {
    return null;
  }

  return (
    <OrbitControls
      ref={orbitRef}
      makeDefault
      enableDamping
      dampingFactor={0.06}
      enablePan={false}
      minPolarAngle={Math.PI / 6}
      maxPolarAngle={Math.PI / 2.35}
      minAzimuthAngle={-Math.PI / 4}
      maxAzimuthAngle={Math.PI / 4}
      minDistance={6.5}
      maxDistance={14}
      target={[
        CAMERA_PRESETS.studioMap.target.x,
        CAMERA_PRESETS.studioMap.target.y,
        CAMERA_PRESETS.studioMap.target.z,
      ]}
    />
  );
}
