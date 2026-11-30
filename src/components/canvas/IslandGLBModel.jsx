import { Component, Suspense, useEffect, useMemo, useState } from 'react';
import { Edges, RoundedBox, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

const NO_RAYCAST = () => null;

function FallbackBox({ pos, args, color, emissive, emissiveIntensity = 0, radius = 0.02 }) {
  return (
    <RoundedBox
      args={args}
      radius={radius}
      smoothness={2}
      position={pos}
      castShadow
      receiveShadow
      raycast={NO_RAYCAST}
    >
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        roughness={0.65}
        metalness={0.1}
      />
      <Edges threshold={15} color="#16111C" raycast={NO_RAYCAST} />
    </RoundedBox>
  );
}

function ThemedFallbackModel({ levelId, isOpen }) {
  if (levelId === 1) {
    // Cafe: Pink awning + counter + coffee cup
    return (
      <group>
        <FallbackBox pos={[0, 0.22, 0]} args={[0.72, 0.44, 0.56]} color={isOpen ? '#FBCFE8' : '#94A3B8'} />
        <FallbackBox pos={[0, 0.49, 0.06]} args={[0.82, 0.1, 0.68]} color={isOpen ? '#DB2777' : '#64748B'} />
        <FallbackBox pos={[0, 0.61, 0]} args={[0.42, 0.14, 0.36]} color="#F472B6" emissive="#F472B6" emissiveIntensity={0.45} />
        <FallbackBox pos={[0, 0.16, 0.3]} args={[0.38, 0.16, 0.06]} color="#5C4033" />
      </group>
    );
  }

  if (levelId === 2) {
    // Bank: Marble columns + gold pediment + bullion
    return (
      <group>
        <FallbackBox pos={[0, 0.06, 0]} args={[0.8, 0.12, 0.64]} color="#CBD5E1" />
        <FallbackBox pos={[-0.26, 0.32, 0.18]} args={[0.1, 0.4, 0.1]} color="#F8FAFC" />
        <FallbackBox pos={[0, 0.32, 0.18]} args={[0.1, 0.4, 0.1]} color="#F8FAFC" />
        <FallbackBox pos={[0.26, 0.32, 0.18]} args={[0.1, 0.4, 0.1]} color="#F8FAFC" />
        <FallbackBox pos={[0, 0.32, -0.1]} args={[0.66, 0.4, 0.36]} color="#E2E8F0" />
        <FallbackBox pos={[0, 0.58, 0.02]} args={[0.82, 0.12, 0.64]} color="#FBBF24" emissive="#F59E0B" emissiveIntensity={0.35} />
      </group>
    );
  }

  if (levelId === 3) {
    // Hospital: White/sky building + glowing cross
    return (
      <group>
        <FallbackBox pos={[0, 0.28, 0]} args={[0.74, 0.56, 0.54]} color="#E0F2FE" />
        <FallbackBox pos={[0, 0.6, 0]} args={[0.8, 0.08, 0.6]} color="#38BDF8" />
        <FallbackBox pos={[0, 0.34, 0.29]} args={[0.24, 0.08, 0.04]} color="#F43F5E" emissive="#F43F5E" emissiveIntensity={0.5} />
        <FallbackBox pos={[0, 0.34, 0.29]} args={[0.08, 0.24, 0.04]} color="#F43F5E" emissive="#F43F5E" emissiveIntensity={0.5} />
      </group>
    );
  }

  if (levelId === 4) {
    // Justice / Detective: Dark obsidian & crimson + golden scales
    return (
      <group>
        <FallbackBox pos={[0, 0.22, 0]} args={[0.72, 0.44, 0.52]} color="#2A1F3D" />
        <FallbackBox pos={[0, 0.48, 0]} args={[0.78, 0.08, 0.58]} color="#9F1239" />
        {/* Golden Scales */}
        <FallbackBox pos={[0, 0.64, 0]} args={[0.06, 0.28, 0.06]} color="#FBBF24" />
        <FallbackBox pos={[0, 0.78, 0]} args={[0.42, 0.04, 0.04]} color="#FBBF24" />
        <FallbackBox pos={[-0.19, 0.68, 0]} args={[0.12, 0.04, 0.12]} color="#FDE68A" />
        <FallbackBox pos={[0.19, 0.68, 0]} args={[0.12, 0.04, 0.12]} color="#FDE68A" />
      </group>
    );
  }

  // Level 5: Antiques Workshop archway + amber lantern
  return (
    <group>
      <FallbackBox pos={[-0.24, 0.28, 0]} args={[0.18, 0.56, 0.44]} color="#78350F" />
      <FallbackBox pos={[0.24, 0.28, 0]} args={[0.18, 0.56, 0.44]} color="#78350F" />
      <FallbackBox pos={[0, 0.58, 0]} args={[0.74, 0.14, 0.5]} color="#B45309" />
      <FallbackBox pos={[0, 0.22, 0]} args={[0.18, 0.22, 0.18]} color="#FBBF24" emissive="#F59E0B" emissiveIntensity={0.4} />
    </group>
  );
}

function GLBLoadedMesh({ url }) {
  const { scene } = useGLTF(url);

  const normalizedScene = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = 1.02 / maxDim;
    clone.scale.setScalar(scale);

    const scaledBox = new THREE.Box3().setFromObject(clone);
    const scaledCenter = new THREE.Vector3();
    scaledBox.getCenter(scaledCenter);

    clone.position.x -= scaledCenter.x;
    clone.position.z -= scaledCenter.z;
    clone.position.y -= scaledBox.min.y;

    clone.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.raycast = NO_RAYCAST;
      }
    });

    return clone;
  }, [scene]);

  return <primitive object={normalizedScene} raycast={NO_RAYCAST} />;
}

class GLBErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default function IslandGLBModel({ url, levelId, isOpen }) {
  const [status, setStatus] = useState(() => (url ? 'checking' : 'missing')); // 'checking' | 'ready' | 'missing'

  useEffect(() => {
    if (!url) return undefined;
    let active = true;

    fetch(url, { method: 'HEAD' })
      .then((res) => {
        if (!active) return;
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (res.ok && !ct.includes('text/html')) {
          setStatus('ready');
        } else {
          setStatus('missing');
        }
      })
      .catch(() => {
        if (active) setStatus('missing');
      });

    return () => {
      active = false;
    };
  }, [url]);

  const fallback = (
    <group scale={0.85} raycast={NO_RAYCAST}>
      <ThemedFallbackModel levelId={levelId} isOpen={isOpen} />
    </group>
  );

  if (status !== 'ready') {
    return fallback;
  }

  return (
    <GLBErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <GLBLoadedMesh url={url} />
      </Suspense>
    </GLBErrorBoundary>
  );
}
