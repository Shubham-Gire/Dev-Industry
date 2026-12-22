import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export interface ScrollState {
  progress: number; // 0..1 continuous across the 6-scene story
  mouseX: number;
  mouseY: number;
  overrideFinish: "auto" | "gi" | "brass" | "copper" | "steel";
}

interface WireCoilProps {
  scrollState: React.MutableRefObject<ScrollState>;
}

const FINISH_COLORS = {
  gi: { color: new THREE.Color("#b8c3ce"), metalness: 0.92, roughness: 0.24 },
  brass: { color: new THREE.Color("#c99a4a"), metalness: 0.9, roughness: 0.22 },
  copper: { color: new THREE.Color("#c86d4b"), metalness: 0.9, roughness: 0.24 },
  steel: { color: new THREE.Color("#dfe5ec"), metalness: 0.96, roughness: 0.14 }
};

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function WireCoil({ scrollState }: WireCoilProps) {
  const groupRef = useRef<THREE.Group>(null);
  const topFlangeRef = useRef<THREE.Mesh>(null);
  const botFlangeRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const coilsRef = useRef<THREE.Group>(null);
  const wireMatRef = useRef<THREE.MeshPhysicalMaterial>(null);

  // Build crisp helical stacked wire rings once and reuse shared geometry + material
  const wireRings = useMemo(() => {
    const count = 26;
    const rings: { y: number; r: number; scaleY: number; idx: number }[] = [];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      rings.push({
        y: (t - 0.5) * 1.92,
        r: 1.48 + Math.sin(t * Math.PI) * 0.035,
        scaleY: 0.95,
        idx: i
      });
    }
    return rings;
  }, []);

  const ringGeo = useMemo(() => new THREE.TorusGeometry(1.48, 0.044, 16, 96), []);
  const flangeGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 1.92, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.72, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.045,
      bevelSegments: 4,
      curveSegments: 64
    });
    geo.center();
    return geo;
  }, []);

  const tempColor = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    const p = scrollState.current.progress;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // Scene 01 (0-0.18): Hero coil prominent
    // Scene 02 (0.18-0.36): Coil opens slightly & lifts
    // Scene 03 (0.36-0.54): Material shift showcase
    // Scene 04 (0.54-0.72): Shifts slightly left as industrial rollers take focus
    // Scene 05 (0.72-0.86): Recedes softly while clay forms foreground
    // Scene 06 (0.86-1.0): Reforms into complete finished coil centered!
    const unfold = smoothstep(0.14, 0.32, p) * (1 - smoothstep(0.8, 0.94, p));
    const industrialShift = smoothstep(0.5, 0.66, p) * (1 - smoothstep(0.78, 0.9, p));
    const clayRecede = smoothstep(0.68, 0.78, p) * (1 - smoothstep(0.85, 0.95, p));
    const finalReform = smoothstep(0.84, 0.98, p);

    if (groupRef.current) {
      const targetX =
        -industrialShift * 2.15 +
        clayRecede * 1.45 +
        (p < 0.18 ? 1.85 : 0) * (1 - smoothstep(0.1, 0.24, p));
      const targetY =
        Math.sin(t * 0.7) * 0.08 +
        unfold * 0.15 -
        industrialShift * 0.25 +
        finalReform * 0.05;
      const targetZ = -clayRecede * 1.8 - industrialShift * 0.6;
      const targetScale = 1.0 - clayRecede * 0.28 + finalReform * 0.06;

      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetX, dt * 4.5);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, dt * 4.5);
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, dt * 4.5);
      groupRef.current.scale.setScalar(THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, dt * 4.5));

      const mouseRotY = scrollState.current.mouseX * 0.28;
      const mouseRotX = scrollState.current.mouseY * 0.16;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        t * 0.18 + p * Math.PI * 2.8 + mouseRotY,
        dt * 4
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        0.42 + unfold * 0.22 - finalReform * 0.08 + mouseRotX,
        dt * 4
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        -0.18 + industrialShift * 0.32,
        dt * 4
      );
    }

    // Separate top & bottom flanges slightly when unfolding
    if (topFlangeRef.current && botFlangeRef.current) {
      const spread = 1.12 + unfold * 0.38;
      topFlangeRef.current.position.y = THREE.MathUtils.lerp(topFlangeRef.current.position.y, spread, dt * 5);
      botFlangeRef.current.position.y = THREE.MathUtils.lerp(botFlangeRef.current.position.y, -spread, dt * 5);
    }

    // Expand outer wire coils radially during unfold
    if (coilsRef.current) {
      coilsRef.current.children.forEach((child, i) => {
        const meta = wireRings[i];
        if (!meta) return;
        const wave = Math.sin(meta.idx * 0.55 + p * 12) * 0.08;
        const expand = 1 + unfold * (0.14 + wave * 0.45);
        child.scale.set(expand, meta.scaleY, expand);
        child.position.y = meta.y * (1 + unfold * 0.28);
      });
    }

    // Smooth PBR material transformation across Scene 03 or user override
    if (wireMatRef.current) {
      const ov = scrollState.current.overrideFinish;
      let target = FINISH_COLORS.gi;
      if (ov !== "auto") {
        target = FINISH_COLORS[ov];
      } else {
        if (p < 0.34) {
          target = FINISH_COLORS.gi;
        } else if (p < 0.44) {
          const k = smoothstep(0.34, 0.42, p);
          tempColor.copy(FINISH_COLORS.gi.color).lerp(FINISH_COLORS.brass.color, k);
          wireMatRef.current.color.lerp(tempColor, dt * 5);
          wireMatRef.current.metalness = THREE.MathUtils.lerp(wireMatRef.current.metalness, 0.9, dt * 5);
          wireMatRef.current.roughness = THREE.MathUtils.lerp(wireMatRef.current.roughness, 0.22, dt * 5);
          return;
        } else if (p < 0.54) {
          const k = smoothstep(0.44, 0.52, p);
          tempColor.copy(FINISH_COLORS.brass.color).lerp(FINISH_COLORS.copper.color, k);
          wireMatRef.current.color.lerp(tempColor, dt * 5);
          wireMatRef.current.metalness = THREE.MathUtils.lerp(wireMatRef.current.metalness, 0.9, dt * 5);
          wireMatRef.current.roughness = THREE.MathUtils.lerp(wireMatRef.current.roughness, 0.24, dt * 5);
          return;
        } else if (p < 0.66) {
          const k = smoothstep(0.54, 0.62, p);
          tempColor.copy(FINISH_COLORS.copper.color).lerp(FINISH_COLORS.steel.color, k);
          wireMatRef.current.color.lerp(tempColor, dt * 5);
          wireMatRef.current.metalness = THREE.MathUtils.lerp(wireMatRef.current.metalness, 0.95, dt * 5);
          wireMatRef.current.roughness = THREE.MathUtils.lerp(wireMatRef.current.roughness, 0.16, dt * 5);
          return;
        } else {
          target = FINISH_COLORS.gi;
        }
      }
      wireMatRef.current.color.lerp(target.color, dt * 5);
      wireMatRef.current.metalness = THREE.MathUtils.lerp(wireMatRef.current.metalness, target.metalness, dt * 5);
      wireMatRef.current.roughness = THREE.MathUtils.lerp(wireMatRef.current.roughness, target.roughness, dt * 5);
    }
  });

  return (
    <group ref={groupRef} position={[1.85, 0, 0]} rotation={[0.42, 0.5, -0.18]}>
      {/* Metallic End Flanges */}
      <mesh ref={topFlangeRef} geometry={flangeGeo} position={[0, 1.12, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#3b4c60" metalness={0.78} roughness={0.28} clearcoat={0.35} />
      </mesh>
      <mesh ref={botFlangeRef} geometry={flangeGeo} position={[0, -1.12, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#3b4c60" metalness={0.78} roughness={0.28} clearcoat={0.35} />
      </mesh>

      {/* Inner Steel Barrel Core */}
      <mesh ref={coreRef} castShadow receiveShadow>
        <cylinderGeometry args={[0.92, 0.92, 2.22, 48, 1, true]} />
        <meshStandardMaterial color="#273647" metalness={0.72} roughness={0.42} side={THREE.DoubleSide} />
      </mesh>

      {/* Precision Electric-Blue Machined Accent Ring on Top Flange */}
      <mesh position={[0, 1.21, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.3, 0.014, 12, 80]} />
        <meshStandardMaterial color="#248BFF" emissive="#248BFF" emissiveIntensity={1.15} metalness={0.2} roughness={0.2} />
      </mesh>

      {/* Layered Metallic Wire Windings */}
      <group ref={coilsRef}>
        {wireRings.map((ring) => (
          <mesh key={ring.idx} geometry={ringGeo} position={[0, ring.y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
            <meshPhysicalMaterial
              ref={ring.idx === 0 ? wireMatRef : undefined}
              color="#b8c3ce"
              metalness={0.92}
              roughness={0.24}
              clearcoat={0.32}
              clearcoatRoughness={0.2}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
