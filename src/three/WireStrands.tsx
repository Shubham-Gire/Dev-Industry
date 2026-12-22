import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { ScrollState } from "./WireCoil";

interface WireStrandsProps {
  scrollState: React.MutableRefObject<ScrollState>;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export function WireStrands({ scrollState }: WireStrandsProps) {
  const groupRef = useRef<THREE.Group>(null);
  const rollersRef = useRef<THREE.Group>(null);

  const strandGeoA = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.5, -0.6, -1.2),
      new THREE.Vector3(-2.1, -0.15, 0.2),
      new THREE.Vector3(0.0, 0.4, 1.35),
      new THREE.Vector3(2.2, 0.05, 0.35),
      new THREE.Vector3(4.8, 0.75, -0.8)
    ]);
    return new THREE.TubeGeometry(curve, 96, 0.045, 14, false);
  }, []);

  const strandGeoB = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.8, 0.45, -0.4),
      new THREE.Vector3(-2.2, 0.7, 0.8),
      new THREE.Vector3(0.2, -0.25, 1.15),
      new THREE.Vector3(2.5, 0.55, -0.2),
      new THREE.Vector3(5.0, -0.35, -1.1)
    ]);
    return new THREE.TubeGeometry(curve, 96, 0.032, 12, false);
  }, []);

  const rollerPositions = useMemo(
    () => [
      [-1.1, 0.65, 0.35],
      [0.25, -0.35, 0.85],
      [1.6, 0.55, 0.15],
      [2.85, -0.25, -0.4]
    ],
    []
  );

  useFrame((state, delta) => {
    const p = scrollState.current.progress;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    const strandVis = smoothstep(0.15, 0.28, p) * (1 - smoothstep(0.84, 0.96, p));
    const rollerVis = smoothstep(0.49, 0.61, p) * (1 - smoothstep(0.72, 0.83, p));

    if (groupRef.current) {
      groupRef.current.visible = strandVis > 0.01;
      groupRef.current.scale.setScalar(0.82 + strandVis * 0.22);
      groupRef.current.rotation.y = Math.sin(t * 0.3 + p * 4) * 0.12;
      groupRef.current.position.y = Math.sin(t * 0.6) * 0.08;
    }

    if (rollersRef.current) {
      rollersRef.current.visible = rollerVis > 0.01;
      rollersRef.current.position.y = THREE.MathUtils.lerp(
        rollersRef.current.position.y,
        (1 - rollerVis) * -1.4,
        dt * 5
      );
      rollersRef.current.children.forEach((child, idx) => {
        child.rotation.z = t * (idx % 2 === 0 ? 1.4 : -1.4) + p * 8;
      });
    }
  });

  return (
    <>
      {/* Unfolding flowing metallic wire strands */}
      <group ref={groupRef} visible={false}>
        <mesh geometry={strandGeoA}>
          <meshPhysicalMaterial color="#c99a4a" metalness={0.92} roughness={0.22} clearcoat={0.35} />
        </mesh>
        <mesh geometry={strandGeoB}>
          <meshPhysicalMaterial color="#c7ced5" metalness={0.94} roughness={0.2} clearcoat={0.35} />
        </mesh>
      </group>

      {/* Illustrative industrial roller arrangement (Scene 04) */}
      <group ref={rollersRef} position={[0.4, -1.4, 0]} visible={false}>
        {rollerPositions.map(([x, y, z], i) => (
          <group key={i} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[0.42, 0.42, 0.62, 36]} />
              <meshStandardMaterial color="#1f2630" metalness={0.85} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0.32, 0]}>
              <torusGeometry args={[0.36, 0.018, 10, 48]} />
              <meshStandardMaterial color="#248BFF" emissive="#248BFF" emissiveIntensity={0.8} />
            </mesh>
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.14, 0.14, 0.74, 24]} />
              <meshStandardMaterial color="#c7ced5" metalness={0.9} roughness={0.25} />
            </mesh>
          </group>
        ))}
      </group>
    </>
  );
}
