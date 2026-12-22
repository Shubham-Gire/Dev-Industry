import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { ScrollState } from "./WireCoil";

interface ClayModelsProps {
  scrollState: React.MutableRefObject<ScrollState>;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export function ClayModels({ scrollState }: ClayModelsProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const orbRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const p = scrollState.current.progress;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    const clayActive = smoothstep(0.66, 0.77, p) * (1 - smoothstep(0.87, 0.96, p));

    if (groupRef.current) {
      groupRef.current.visible = clayActive > 0.01;
      const targetScale = 0.5 + clayActive * 0.56;
      groupRef.current.scale.setScalar(THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, dt * 4.5));
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        (1 - clayActive) * -1.8 + Math.sin(t * 0.8) * 0.12,
        dt * 4.5
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        t * 0.24 + scrollState.current.mouseX * 0.25,
        dt * 4
      );
    }

    if (ringARef.current) {
      ringARef.current.rotation.x = 0.65 + Math.sin(t * 0.6) * 0.18;
      ringARef.current.rotation.z = t * 0.22;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.y = -t * 0.25;
      ringBRef.current.rotation.x = 1.15;
    }
    if (orbRef.current) {
      orbRef.current.position.y = 0.55 + Math.sin(t * 1.1) * 0.14;
    }
  });

  return (
    <group ref={groupRef} position={[-0.95, -1.8, 0.65]} visible={false}>
      {/* Sculpted matte pearl-white clay ring */}
      <mesh ref={ringARef} position={[-0.3, 0.1, 0]} castShadow receiveShadow>
        <torusGeometry args={[1.05, 0.24, 32, 80]} />
        <meshStandardMaterial color="#f2f4f6" roughness={0.82} metalness={0.04} />
      </mesh>

      {/* Secondary soft grey-blue clay torus */}
      <mesh ref={ringBRef} position={[0.65, -0.35, -0.35]} castShadow receiveShadow>
        <torusGeometry args={[0.72, 0.17, 28, 64]} />
        <meshStandardMaterial color="#c8d4e0" roughness={0.86} metalness={0.03} />
      </mesh>

      {/* Soft rounded pearl sphere */}
      <mesh ref={orbRef} position={[0.1, 0.55, 0.5]} castShadow receiveShadow>
        <sphereGeometry args={[0.38, 40, 40]} />
        <meshStandardMaterial color="#f4f6f8" roughness={0.78} metalness={0.02} />
      </mesh>

      {/* Subtle electric-blue clay accent bead */}
      <mesh position={[-1.05, 0.85, 0.25]} castShadow>
        <sphereGeometry args={[0.18, 32, 32]} />
        <meshStandardMaterial color="#248BFF" roughness={0.55} metalness={0.12} />
      </mesh>
    </group>
  );
}
