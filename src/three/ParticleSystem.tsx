import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { ScrollState } from "./WireCoil";

interface ParticleSystemProps {
  scrollState: React.MutableRefObject<ScrollState>;
}

export function ParticleSystem({ scrollState }: ParticleSystemProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const count = useMemo(() => (typeof window !== "undefined" && window.innerWidth < 768 ? 24 : 42), []);

  const { positions, basePositions } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const base = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.6 + Math.random() * 8.5;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 9.5;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r - 2.2;
      pos[i * 3] = base[i * 3] = x;
      pos[i * 3 + 1] = base[i * 3 + 1] = y;
      pos[i * 3 + 2] = base[i * 3 + 2] = z;
    }
    return { positions: pos, basePositions: base };
  }, [count]);

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return g;
  }, [positions]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const t = state.clock.elapsedTime;
    const p = scrollState.current.progress;
    const dt = Math.min(delta, 0.05);

    pointsRef.current.rotation.y = THREE.MathUtils.lerp(
      pointsRef.current.rotation.y,
      t * 0.025 + p * 1.15 + scrollState.current.mouseX * 0.14,
      dt * 3
    );
    pointsRef.current.rotation.x = THREE.MathUtils.lerp(
      pointsRef.current.rotation.x,
      scrollState.current.mouseY * 0.08 + p * 0.2,
      dt * 3
    );
    pointsRef.current.position.y = Math.sin(t * 0.22) * 0.18 + (p - 0.5) * 0.85;

    // Gentle individual breathing float
    const attr = geo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < count; i += 3) {
      attr.array[i * 3 + 1] = basePositions[i * 3 + 1] + Math.sin(t * 0.5 + i) * 0.12;
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={geo}>
      <pointsMaterial
        color="#ffffff"
        size={0.042}
        sizeAttenuation
        transparent
        opacity={0.45}
        depthWrite={false}
      />
    </points>
  );
}
