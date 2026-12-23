import { useRef, useMemo, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export interface ScrollState {
  progress: number; // 0..1 continuous across the scroll story
  mouseX: number;
  mouseY: number;
  dragRotY?: number;
  dragRotX?: number;
  dragVelY?: number;
  dragVelX?: number;
  isDragging?: boolean;
  overrideFinish: "auto" | "gi" | "brass" | "copper" | "steel";
}

interface WireCoilProps {
  scrollState: React.MutableRefObject<ScrollState>;
}

// Calibrated directly from https://devaaindustriesmwire.com/ hero wire coils
const FINISH_COLORS = {
  copper: {
    color: new THREE.Color("#B86B43"),
    emissive: new THREE.Color("#3a1508"),
    emissiveIntensity: 0.14,
    metalness: 0.94,
    roughness: 0.16
  },
  brass: {
    color: new THREE.Color("#C8A84E"),
    emissive: new THREE.Color("#382806"),
    emissiveIntensity: 0.14,
    metalness: 0.94,
    roughness: 0.16
  },
  gi: {
    color: new THREE.Color("#B8BEC4"),
    emissive: new THREE.Color("#14191f"),
    emissiveIntensity: 0.08,
    metalness: 0.95,
    roughness: 0.15
  },
  steel: {
    color: new THREE.Color("#DCE3EA"),
    emissive: new THREE.Color("#161d26"),
    emissiveIntensity: 0.06,
    metalness: 0.97,
    roughness: 0.12
  }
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
  const { size } = useThree();
  const isMobile = size.width < 768;
  const isTablet = size.width >= 768 && size.width < 1024;

  // Build stacked wire windings once and reuse a single shared PBR material across ALL rings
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

  const ringGeo = useMemo(() => new THREE.TorusGeometry(1.48, 0.046, 18, 96), []);

  const sharedWireMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: FINISH_COLORS.copper.color.clone(),
        emissive: FINISH_COLORS.copper.emissive.clone(),
        emissiveIntensity: FINISH_COLORS.copper.emissiveIntensity,
        metalness: FINISH_COLORS.copper.metalness,
        roughness: FINISH_COLORS.copper.roughness,
        clearcoat: 0.45,
        clearcoatRoughness: 0.16,
        envMapIntensity: 1.45
      }),
    []
  );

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

  const flangeMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#2b3746",
        metalness: 0.78,
        roughness: 0.28,
        clearcoat: 0.35
      }),
    []
  );

  useEffect(() => {
    return () => {
      ringGeo.dispose();
      flangeGeo.dispose();
      sharedWireMat.dispose();
      flangeMat.dispose();
    };
  }, [ringGeo, flangeGeo, sharedWireMat, flangeMat]);

  const tempColor = useMemo(() => new THREE.Color(), []);
  const tempEmissive = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    const p = scrollState.current.progress;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const w = state.size.width;
    const mobile = w < 768;
    const tablet = w >= 768 && w < 1024;

    const unfold = smoothstep(0.14, 0.32, p) * (1 - smoothstep(0.8, 0.94, p));
    const industrialShift = smoothstep(0.5, 0.66, p) * (1 - smoothstep(0.78, 0.9, p));
    const clayRecede = smoothstep(0.68, 0.78, p) * (1 - smoothstep(0.85, 0.95, p));
    const finalReform = smoothstep(0.84, 0.98, p);

    if (groupRef.current) {
      const desktopX =
        -industrialShift * 2.15 +
        clayRecede * 1.45 +
        (p < 0.18 ? 1.85 : 0) * (1 - smoothstep(0.1, 0.24, p));
      const targetX = mobile ? 0 : tablet ? 0 : desktopX;
      const baseY = mobile ? 0 : tablet ? 0 : 0;
      const targetY =
        baseY +
        Math.sin(t * 0.7) * 0.06 +
        unfold * 0.1 -
        industrialShift * 0.18 +
        finalReform * 0.04;
      const targetZ = mobile ? 0 : tablet ? 0 : -clayRecede * 1.8 - industrialShift * 0.6;
      const heroShrink = 1 - smoothstep(0.05, 0.2, p);
      const targetScale = mobile
        ? 0.8
        : tablet
          ? 0.76
          : 0.86 - heroShrink * 0.18 - clayRecede * 0.24 + finalReform * 0.04;

      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetX, dt * 4.5);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, dt * 4.5);
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, dt * 4.5);
      groupRef.current.scale.setScalar(THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, dt * 4.5));

      const st = scrollState.current;
      if (!st.isDragging) {
        st.dragRotY = (st.dragRotY ?? 0) + (st.dragVelY ?? 0);
        st.dragRotX = THREE.MathUtils.clamp((st.dragRotX ?? 0) + (st.dragVelX ?? 0), -0.95, 0.95);
        st.dragVelY = (st.dragVelY ?? 0) * 0.93;
        st.dragVelX = (st.dragVelX ?? 0) * 0.93;
      }

      const mouseRotY = st.mouseX * 0.28;
      const mouseRotX = st.mouseY * 0.16;
      const targetRotY = t * 0.18 + p * Math.PI * 2.8 + mouseRotY + (st.dragRotY ?? 0);
      const targetRotX = 0.42 + unfold * 0.22 - finalReform * 0.08 + mouseRotX + (st.dragRotX ?? 0);

      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        dt * (st.isDragging ? 14 : 4.5)
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        dt * (st.isDragging ? 14 : 4.5)
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        -0.18 + industrialShift * 0.32,
        dt * 4
      );
    }

    if (topFlangeRef.current && botFlangeRef.current) {
      const spread = 1.12 + unfold * 0.38;
      topFlangeRef.current.position.y = THREE.MathUtils.lerp(topFlangeRef.current.position.y, spread, dt * 5);
      botFlangeRef.current.position.y = THREE.MathUtils.lerp(botFlangeRef.current.position.y, -spread, dt * 5);
    }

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

    // Update ALL 26 rings uniformly via the shared material instance
    const ov = scrollState.current.overrideFinish;
    if (ov !== "auto") {
      const target = FINISH_COLORS[ov];
      sharedWireMat.color.lerp(target.color, dt * 6);
      sharedWireMat.emissive.lerp(target.emissive, dt * 6);
      sharedWireMat.emissiveIntensity = THREE.MathUtils.lerp(
        sharedWireMat.emissiveIntensity,
        target.emissiveIntensity,
        dt * 6
      );
      sharedWireMat.metalness = THREE.MathUtils.lerp(sharedWireMat.metalness, target.metalness, dt * 6);
      sharedWireMat.roughness = THREE.MathUtils.lerp(sharedWireMat.roughness, target.roughness, dt * 6);
    } else {
      let target = FINISH_COLORS.copper;
      if (p < 0.28) {
        target = FINISH_COLORS.copper;
      } else if (p < 0.44) {
        const k = smoothstep(0.28, 0.4, p);
        tempColor.copy(FINISH_COLORS.copper.color).lerp(FINISH_COLORS.brass.color, k);
        tempEmissive.copy(FINISH_COLORS.copper.emissive).lerp(FINISH_COLORS.brass.emissive, k);
        sharedWireMat.color.lerp(tempColor, dt * 5);
        sharedWireMat.emissive.lerp(tempEmissive, dt * 5);
        return;
      } else if (p < 0.62) {
        const k = smoothstep(0.44, 0.56, p);
        tempColor.copy(FINISH_COLORS.brass.color).lerp(FINISH_COLORS.gi.color, k);
        tempEmissive.copy(FINISH_COLORS.brass.emissive).lerp(FINISH_COLORS.gi.emissive, k);
        sharedWireMat.color.lerp(tempColor, dt * 5);
        sharedWireMat.emissive.lerp(tempEmissive, dt * 5);
        return;
      } else {
        target = FINISH_COLORS.copper;
      }
      sharedWireMat.color.lerp(target.color, dt * 5);
      sharedWireMat.emissive.lerp(target.emissive, dt * 5);
      sharedWireMat.emissiveIntensity = THREE.MathUtils.lerp(
        sharedWireMat.emissiveIntensity,
        target.emissiveIntensity,
        dt * 5
      );
      sharedWireMat.metalness = THREE.MathUtils.lerp(sharedWireMat.metalness, target.metalness, dt * 5);
      sharedWireMat.roughness = THREE.MathUtils.lerp(sharedWireMat.roughness, target.roughness, dt * 5);
    }
  });

  return (
    <group
      ref={groupRef}
      position={[isMobile || isTablet ? 0 : 1.85, 0, 0]}
      rotation={[0.42, 0.5, -0.18]}
      scale={isMobile ? 0.8 : isTablet ? 0.76 : 0.68}
    >
      {/* Metallic End Flanges */}
      <mesh ref={topFlangeRef} geometry={flangeGeo} material={flangeMat} position={[0, 1.12, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow />
      <mesh ref={botFlangeRef} geometry={flangeGeo} material={flangeMat} position={[0, -1.12, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow />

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

      {/* ALL 26 Wire Windings sharing the exact Devaa hero metallic PBR material */}
      <group ref={coilsRef}>
        {wireRings.map((ring) => (
          <mesh
            key={ring.idx}
            geometry={ringGeo}
            material={sharedWireMat}
            position={[0, ring.y, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
            receiveShadow
          />
        ))}
      </group>
    </group>
  );
}
