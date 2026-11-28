import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../store/useGameStore';

const CAMERA_PRESETS = {
  wide: {
    position: new THREE.Vector3(4.2, 3.3, 4.2),
    target: new THREE.Vector3(0, 1.0, -0.5),
  },
  studioMap: {
    position: new THREE.Vector3(0.3, 2.02, 3.08),
    target: new THREE.Vector3(0, 1.56, -1.75),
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
  const workspaceMode = useGameStore((state) => state.workspaceMode);
  const studioFocusMode = useGameStore((state) => state.studioFocusMode);

  const { camera } = useThree();
  const currentTargetRef = useRef(new THREE.Vector3(0, 1.0, -0.5));
  const isTransitioningRef = useRef(true);

  const activePresetKey =
    !isStarted || studioFocusMode
      ? 'wide'
      : viewMode === 'map'
        ? mapComputerOpen
          ? 'map'
          : 'studioMap'
        : workspaceMode === 'desk'
          ? 'desk'
          : 'wide';

  useEffect(() => {
    isTransitioningRef.current = true;
  }, [activePresetKey]);

  useFrame((_, delta) => {
    const preset = CAMERA_PRESETS[activePresetKey] || CAMERA_PRESETS.wide;

    if (!isTransitioningRef.current) {
      camera.position.copy(preset.position);
      camera.lookAt(preset.target);
      return;
    }

    const step = 1 - Math.exp(-6 * delta);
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

  return null;
}
