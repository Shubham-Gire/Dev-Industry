import { useRef, useMemo, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export type FinishId = "auto" | "gi" | "brass" | "copper" | "steel";

export interface ScrollState {
  progress: number;
  mouseX: number;
  mouseY: number;
  dragRotY?: number;
  dragRotX?: number;
  dragVelY?: number;
  dragVelX?: number;
  isDragging?: boolean;
  overrideFinish: FinishId;
}

interface WireCoilProps {
  scrollState: React.MutableRefObject<ScrollState>;
  labelRefs?: React.MutableRefObject<Array<HTMLElement | null>>;
}

export interface BundleLabelMeta {
  id: Exclude<FinishId, "auto">;
  name: string;
  sub: string;
  swatch: string;
  placement: "top" | "bottom";
}

export const HERO_BUNDLE_LABELS: BundleLabelMeta[] = [
  { id: "copper", name: "CCMS Copper", sub: "Flat Stitching Wire", swatch: "#B86B43", placement: "top" },
  { id: "brass", name: "NTBC Brass", sub: "Brass Plated Flat Wire", swatch: "#C8A84E", placement: "top" },
  { id: "gi", name: "HDGI Zinc", sub: "Hot Dip Galvanized", swatch: "#8E99A4", placement: "bottom" },
  { id: "steel", name: "Stainless Steel", sub: "Spool / Book Stitching", swatch: "#008CC2", placement: "bottom" }
];

interface BundleConfig {
  id: Exclude<FinishId, "auto">;
  pos: [number, number, number];
  baseRot: [number, number, number];
  isSpool: boolean;
  spinSpeed: number;
}

// 4 real Devaa Industries (M Wire) wire types arranged in a 2×2 3D showcase cluster
const BUNDLES: BundleConfig[] = [
  { id: "copper", pos: [-1.06, 0.84, 0.28], baseRot: [0.22, 0.42, -0.14], isSpool: false, spinSpeed: 0.28 },
  { id: "brass", pos: [1.06, 0.84, -0.22], baseRot: [0.28, -0.35, 0.1], isSpool: false, spinSpeed: -0.24 },
  { id: "gi", pos: [-1.06, -0.86, -0.2], baseRot: [0.18, 0.25, 0.08], isSpool: false, spinSpeed: -0.22 },
  { id: "steel", pos: [1.06, -0.86, 0.28], baseRot: [0.32, -0.38, -0.1], isSpool: true, spinSpeed: 0.3 }
];

// Calibrated directly from https://devaaindustriesmwire.com/ hero wire coils
const FINISH_SPEC = {
  copper: {
    color: "#B86B43",
    emissive: "#3a1508",
    emissiveIntensity: 0.14,
    metalness: 0.94,
    roughness: 0.16,
    strap: "#d68d66"
  },
  brass: {
    color: "#C8A84E",
    emissive: "#382806",
    emissiveIntensity: 0.14,
    metalness: 0.94,
    roughness: 0.16,
    strap: "#e3c572"
  },
  gi: {
    color: "#B8BEC4",
    emissive: "#14191f",
    emissiveIntensity: 0.08,
    metalness: 0.95,
    roughness: 0.15,
    strap: "#dbe2ea"
  },
  steel: {
    color: "#DCE3EA",
    emissive: "#161d26",
    emissiveIntensity: 0.08,
    metalness: 0.97,
    roughness: 0.12,
    strap: "#f1f5f9"
  }
} as const;

const RING_COUNT = 16;
const RING_OFFSETS = Array.from({ length: RING_COUNT }, (_, i) => (i / (RING_COUNT - 1) - 0.5) * 0.62);
const STRAP_ANGLES = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

export function WireCoil({ scrollState, labelRefs }: WireCoilProps) {
  const clusterRef = useRef<THREE.Group>(null);
  const bundleRefs = useRef<Array<THREE.Group | null>>([]);
  const tempWorld = useMemo(() => new THREE.Vector3(), []);
  const { size } = useThree();
  const isMobile = size.width <= 640;
  const isTablet = size.width > 640 && size.width <= 1100;

  // Shared geometries across all 4 wire bundles for crisp 60fps performance
  const geometries = useMemo(() => {
    const ringOuter = new THREE.TorusGeometry(0.55, 0.024, 12, 60);
    const ringMid = new THREE.TorusGeometry(0.49, 0.024, 10, 56);
    const ringInner = new THREE.TorusGeometry(0.43, 0.024, 10, 52);
    const spoolWire = new THREE.TorusGeometry(0.47, 0.022, 12, 56);
    const innerCore = new THREE.CylinderGeometry(0.26, 0.26, 0.62, 32, 1, true);
    const strap = new THREE.TorusGeometry(0.32, 0.012, 8, 28);

    const flangeShape = new THREE.Shape();
    flangeShape.absarc(0, 0, 0.68, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.24, 0, Math.PI * 2, true);
    flangeShape.holes.push(hole);
    const flange = new THREE.ExtrudeGeometry(flangeShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 3,
      curveSegments: 48
    });
    flange.center();

    const accentRing = new THREE.TorusGeometry(0.48, 0.009, 8, 48);
    return { ringOuter, ringMid, ringInner, spoolWire, innerCore, strap, flange, accentRing };
  }, []);

  // Dedicated PBR material per wire finish + shared spool flange/core materials
  const materials = useMemo(() => {
    const makeWireMat = (id: keyof typeof FINISH_SPEC) =>
      new THREE.MeshPhysicalMaterial({
        color: FINISH_SPEC[id].color,
        emissive: FINISH_SPEC[id].emissive,
        emissiveIntensity: FINISH_SPEC[id].emissiveIntensity,
        metalness: FINISH_SPEC[id].metalness,
        roughness: FINISH_SPEC[id].roughness,
        clearcoat: 0.48,
        clearcoatRoughness: 0.14,
        envMapIntensity: 1.5
      });

    return {
      copper: makeWireMat("copper"),
      brass: makeWireMat("brass"),
      gi: makeWireMat("gi"),
      steel: makeWireMat("steel"),
      strapCopper: new THREE.MeshStandardMaterial({ color: FINISH_SPEC.copper.strap, metalness: 0.9, roughness: 0.2 }),
      strapBrass: new THREE.MeshStandardMaterial({ color: FINISH_SPEC.brass.strap, metalness: 0.9, roughness: 0.2 }),
      strapGi: new THREE.MeshStandardMaterial({ color: FINISH_SPEC.gi.strap, metalness: 0.9, roughness: 0.2 }),
      flange: new THREE.MeshPhysicalMaterial({
        color: "#222b36",
        metalness: 0.72,
        roughness: 0.3,
        clearcoat: 0.3
      }),
      core: new THREE.MeshStandardMaterial({
        color: "#1e2733",
        metalness: 0.75,
        roughness: 0.42,
        side: THREE.DoubleSide
      }),
      accentBlue: new THREE.MeshStandardMaterial({
        color: "#008cc2",
        emissive: "#008cc2",
        emissiveIntensity: 0.9,
        metalness: 0.2,
        roughness: 0.2
      })
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [geometries, materials]);

  useFrame((state, delta) => {
    const st = scrollState.current;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const w = state.size.width;
    const h = state.size.height;
    const vpW = typeof window !== "undefined" ? window.innerWidth : w;
    const mobile = vpW <= 640;
    const tablet = vpW > 640 && vpW <= 1100;

    if (clusterRef.current) {
      // Scale smoothly for both narrow AND short desktop viewports (e.g. 1280×720 laptops)
      // so top downward-arrow labels never collide with the corner tag or headline.
      const heightSafeScale = mobile
        ? 0.78
        : tablet
          ? 0.82
          : Math.min(0.8, Math.max(0.58, ((h - 275) / Math.max(360, h)) * 4.568 / 3.35));
      const widthSafeScale = mobile || tablet ? 1 : Math.min(1, Math.max(0.7, (vpW - 560) / 800));
      const targetScale = mobile || tablet ? heightSafeScale : Math.min(heightSafeScale, widthSafeScale * 0.82);

      const targetX = mobile || tablet ? 0 : vpW < 1360 ? 1.88 : 1.72;
      const targetY =
        Math.sin(t * 0.65) * 0.035 +
        (mobile || tablet ? 0 : h < 820 ? -0.18 : -0.12);

      clusterRef.current.position.x = THREE.MathUtils.lerp(clusterRef.current.position.x, targetX, dt * 4.5);
      clusterRef.current.position.y = THREE.MathUtils.lerp(clusterRef.current.position.y, targetY, dt * 4.5);
      clusterRef.current.scale.setScalar(THREE.MathUtils.lerp(clusterRef.current.scale.x, targetScale, dt * 4.5));

      // Inertial mouse/touch drag rotation for the entire 4-bundle cluster
      if (!st.isDragging) {
        st.dragRotY = (st.dragRotY ?? 0) + (st.dragVelY ?? 0);
        st.dragRotX = THREE.MathUtils.clamp((st.dragRotX ?? 0) + (st.dragVelX ?? 0), -0.85, 0.85);
        st.dragVelY = (st.dragVelY ?? 0) * 0.93;
        st.dragVelX = (st.dragVelX ?? 0) * 0.93;
      }

      const targetRotY = Math.sin(t * 0.25) * 0.16 + st.mouseX * 0.2 + (st.dragRotY ?? 0);
      const targetRotX = 0.08 + st.mouseY * 0.12 + (st.dragRotX ?? 0);

      clusterRef.current.rotation.y = THREE.MathUtils.lerp(
        clusterRef.current.rotation.y,
        targetRotY,
        dt * (st.isDragging ? 14 : 4.2)
      );
      clusterRef.current.rotation.x = THREE.MathUtils.lerp(
        clusterRef.current.rotation.x,
        targetRotX,
        dt * (st.isDragging ? 14 : 4.2)
      );
    }

    // Individual coil rotation + active selection highlight pop
    const selected = st.overrideFinish;
    BUNDLES.forEach((b, i) => {
      const grp = bundleRefs.current[i];
      if (!grp) return;

      const isActive = selected === "auto" || selected === b.id;
      const targetS = selected === "auto" ? 1 : selected === b.id ? 1.24 : 0.78;
      const targetZ = b.pos[2] + (selected === b.id ? 0.52 : selected === "auto" ? 0 : -0.25);

      grp.scale.setScalar(THREE.MathUtils.lerp(grp.scale.x, targetS, dt * 6));
      grp.position.z = THREE.MathUtils.lerp(grp.position.z, targetZ, dt * 6);
      grp.rotation.y = b.baseRot[1] + t * b.spinSpeed;
      grp.rotation.x = b.baseRot[0] + Math.sin(t * 0.5 + i * 1.4) * 0.06;

      // Subtle emissive lift when highlighted
      const wireMat = materials[b.id];
      const baseEmissive = FINISH_SPEC[b.id].emissiveIntensity;
      wireMat.emissiveIntensity = THREE.MathUtils.lerp(
        wireMat.emissiveIntensity,
        selected === b.id ? baseEmissive + 0.18 : isActive ? baseEmissive : baseEmissive * 0.3,
        dt * 6
      );

      // Live-project 3D world position to its floating arrow + product name (zero React re-renders)
      const labelEl = labelRefs?.current[i];
      if (labelEl && clusterRef.current) {
        const isTop = HERO_BUNDLE_LABELS[i].placement === "top";
        grp.getWorldPosition(tempWorld);
        const worldScale = clusterRef.current.scale.x * grp.scale.x;
        const offset = isTop
          ? mobile ? 0.64 : 0.72
          : b.isSpool
            ? mobile ? 0.76 : 0.86
            : mobile ? 0.64 : 0.72;
        tempWorld.y += isTop ? offset * worldScale : -offset * worldScale;
        tempWorld.project(state.camera);

        if (tempWorld.z > 1) {
          labelEl.style.opacity = "0";
        } else {
          const halfPad = mobile ? 50 : 72;
          const rawX = (tempWorld.x * 0.5 + 0.5) * state.size.width;
          const rawY = (-tempWorld.y * 0.5 + 0.5) * state.size.height;
          const px = THREE.MathUtils.clamp(rawX, halfPad, Math.max(halfPad, state.size.width - halfPad));
          // Keep full top-label height (text + gap + arrow ~56px) strictly below the corner tag (~116px) on side-by-side desktop
          const minY = isTop ? (mobile || tablet ? 56 : 186) : 20;
          const maxY = isTop
            ? Math.max(minY, state.size.height - 90)
            : Math.max(minY, state.size.height - (mobile ? 38 : 66));
          const py = THREE.MathUtils.clamp(rawY, minY, maxY);

          labelEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, ${isTop ? "-100%" : "0%"})`;
          labelEl.style.opacity = selected === b.id || isActive ? "1" : "0.35";
          labelEl.style.zIndex = selected === b.id ? "10" : String(Math.max(1, Math.round((1 - tempWorld.z) * 5)));
          labelEl.classList.toggle("is-selected", selected === b.id);
        }
      }
    });
  });

  const strapFor = (id: BundleConfig["id"]) =>
    id === "copper" ? materials.strapCopper : id === "brass" ? materials.strapBrass : materials.strapGi;

  return (
    <group
      ref={clusterRef}
      position={[isMobile || isTablet ? 0 : 1.68, 0, 0]}
      scale={isMobile ? 0.9 : isTablet ? 0.88 : 0.82}
    >
      {BUNDLES.map((bundle, idx) => (
        <group
          key={bundle.id}
          ref={(el) => {
            bundleRefs.current[idx] = el;
          }}
          position={bundle.pos}
          rotation={bundle.baseRot}
        >
          {bundle.isSpool ? (
            /* 4th Bundle: Stainless / Book Stitching Wire wound upright on a sleek dark flanged spool */
            <group>
              <mesh geometry={geometries.flange} material={materials.flange} position={[0, 0, 0.34]} castShadow receiveShadow />
              <mesh geometry={geometries.flange} material={materials.flange} position={[0, 0, -0.34]} castShadow receiveShadow />
              <mesh geometry={geometries.accentRing} material={materials.accentBlue} position={[0, 0, 0.388]} />
              <mesh geometry={geometries.innerCore} material={materials.core} rotation={[Math.PI / 2, 0, 0]} />
              {RING_OFFSETS.map((offset, rIdx) => (
                <mesh
                  key={rIdx}
                  geometry={geometries.spoolWire}
                  material={materials.steel}
                  position={[0, 0, offset * 0.96]}
                  castShadow
                  receiveShadow
                />
              ))}
            </group>
          ) : (
            /* Bundles 1–3: Thick upright strapped flat wire coils matching Devaa Industries' real hero banner */
            <group>
              {RING_OFFSETS.map((offset, rIdx) => (
                <group key={rIdx} position={[0, 0, offset]}>
                  <mesh geometry={geometries.ringOuter} material={materials[bundle.id]} castShadow receiveShadow />
                  <mesh geometry={geometries.ringMid} material={materials[bundle.id]} />
                  <mesh geometry={geometries.ringInner} material={materials[bundle.id]} />
                </group>
              ))}
              {STRAP_ANGLES.map((ang, sIdx) => (
                <group key={sIdx} rotation={[0, 0, ang]}>
                  <mesh
                    geometry={geometries.strap}
                    material={strapFor(bundle.id)}
                    position={[0.49, 0, 0]}
                    rotation={[Math.PI / 2, 0, 0]}
                    scale={[0.31, 1.04, 1.04]}
                  />
                </group>
              ))}
            </group>
          )}
        </group>
      ))}
    </group>
  );
}
