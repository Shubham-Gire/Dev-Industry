import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { PROCESS_STAGES } from "../data/devaaData";

const STATION_SPACING = 1.9;

function ProcessMachine({
  index,
  active
}: {
  index: number;
  active: boolean;
}) {
  const machineRef = useRef<THREE.Group>(null);
  const drawingRollersRef = useRef<THREE.Group>(null);
  const flatteningRollersRef = useRef<THREE.Group>(null);
  const windingSpoolsRef = useRef<Array<THREE.Group | null>>([]);

  useFrame((state, delta) => {
    if (!machineRef.current) return;
    const targetScale = active ? 1.06 : 1;
    machineRef.current.scale.setScalar(
      THREE.MathUtils.lerp(machineRef.current.scale.x, targetScale, Math.min(delta * 4, 1))
    );
    machineRef.current.position.y =
      -0.02 + (active ? Math.sin(state.clock.elapsedTime * 2.2) * 0.025 : 0);

    drawingRollersRef.current?.children.forEach((roller) => {
      roller.rotation.z += delta * 1.1;
    });
    flatteningRollersRef.current?.children.forEach((roller) => {
      roller.rotation.z += delta * 0.9;
    });
    windingSpoolsRef.current.forEach((spool) => {
      if (spool) spool.rotation.z += delta * (active ? 0.8 : 0.35);
    });
  });

  return (
    <group
      ref={machineRef}
      position={[(index - 3) * STATION_SPACING, -0.02, 0]}
    >
      <mesh position={[0, 0.07, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.42, 0.16, 1.25]} />
        <meshStandardMaterial color="#30445a" metalness={0.55} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.66, 0.018, 8, 40]} />
        <meshStandardMaterial
          color={active ? "#80c9ff" : "#536c83"}
          emissive={active ? "#287cb3" : "#101c28"}
          emissiveIntensity={active ? 1.1 : 0.15}
          metalness={0.45}
          roughness={0.35}
        />
      </mesh>

      {index === 0 && (
        <group>
          <group ref={drawingRollersRef}>
            {[-0.36, 0, 0.36].map((x, rollerIndex) => (
              <mesh
                key={rollerIndex}
                position={[x, 0.48, 0]}
                rotation={[Math.PI / 2, 0, 0]}
                castShadow
              >
                <cylinderGeometry args={[0.19, 0.19, 0.7, 24]} />
                <meshStandardMaterial color="#aebdca" metalness={0.82} roughness={0.24} />
              </mesh>
            ))}
          </group>
          {[-0.52, 0.52].map((x) => (
            <mesh key={x} position={[x, 0.53, 0]} castShadow>
              <boxGeometry args={[0.09, 0.88, 0.92]} />
              <meshStandardMaterial color="#526a80" metalness={0.55} roughness={0.34} />
            </mesh>
          ))}
          <mesh position={[0, 0.9, 0]} castShadow>
            <boxGeometry args={[1.12, 0.1, 0.95]} />
            <meshStandardMaterial color="#647b91" metalness={0.6} roughness={0.32} />
          </mesh>
          {[-0.4, 0, 0.4].map((x, dieIndex) => (
            <mesh
              key={dieIndex}
              position={[x, 0.83, 0.5]}
              rotation={[0, Math.PI / 2, 0]}
              castShadow
            >
              <torusGeometry args={[0.14 - dieIndex * 0.025, 0.035, 10, 28]} />
              <meshStandardMaterial color="#9eafbd" metalness={0.9} roughness={0.22} />
            </mesh>
          ))}
        </group>
      )}

      {index === 1 && (
        <group>
          {[-0.32, 0.32].map((z) => (
            <group key={z} position={[0, 0, z]}>
              <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.39, 0.46, 0.7, 28]} />
                <meshStandardMaterial color="#596d80" metalness={0.62} roughness={0.34} />
              </mesh>
              <mesh position={[0, 0.91, 0]}>
                <cylinderGeometry args={[0.42, 0.39, 0.1, 28]} />
                <meshStandardMaterial color="#8193a1" metalness={0.74} roughness={0.28} />
              </mesh>
              <mesh position={[0, 0.53, 0.405]}>
                <planeGeometry args={[0.38, 0.32]} />
                <meshStandardMaterial
                  color="#f0a36f"
                  emissive="#d45c24"
                  emissiveIntensity={active ? 1.8 : 0.65}
                  roughness={0.4}
                />
              </mesh>
              <mesh position={[0.32, 1.08, -0.16]} castShadow>
                <cylinderGeometry args={[0.11, 0.15, 0.32, 16]} />
                <meshStandardMaterial color="#6e8090" metalness={0.65} roughness={0.32} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {index === 2 && (
        <group>
          {[-0.39, 0, 0.39].map((x, tankIndex) => (
            <group key={tankIndex} position={[x, 0, 0]}>
              <mesh position={[0, 0.38, 0]} castShadow>
                <boxGeometry args={[0.32, 0.53, 0.8]} />
                <meshStandardMaterial color="#587185" metalness={0.42} roughness={0.32} />
              </mesh>
              <mesh position={[0, 0.66, 0]}>
                <boxGeometry args={[0.28, 0.035, 0.73]} />
                <meshStandardMaterial color="#76c1db" metalness={0.2} roughness={0.22} />
              </mesh>
              <mesh position={[0, 0.69, 0]} castShadow>
                <boxGeometry args={[0.37, 0.055, 0.86]} />
                <meshStandardMaterial color="#8193a1" metalness={0.72} roughness={0.28} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.9, 0]} castShadow>
            <boxGeometry args={[1.04, 0.07, 0.08]} />
            <meshStandardMaterial color="#788b99" metalness={0.76} roughness={0.26} />
          </mesh>
          {[-0.48, 0.48].map((x) => (
            <mesh key={x} position={[x, 0.77, 0]} castShadow>
              <boxGeometry args={[0.06, 0.32, 0.08]} />
              <meshStandardMaterial color="#788b99" metalness={0.76} roughness={0.26} />
            </mesh>
          ))}
        </group>
      )}

      {index === 3 && (
        <group>
          {[-0.37, 0.37].map((z, plantIndex) => (
            <group key={z} position={[0, 0, z]}>
              <mesh position={[0, 0.34, 0]} castShadow>
                <boxGeometry args={[1.08, 0.43, 0.48]} />
                <meshStandardMaterial color="#596c7a" metalness={0.64} roughness={0.32} />
              </mesh>
              <mesh position={[0, 0.58, 0.02]}>
                <boxGeometry args={[0.85, 0.08, 0.4]} />
                <meshStandardMaterial
                  color={plantIndex === 0 ? "#d9a875" : "#c2ccd1"}
                  emissive={active ? "#8f542b" : "#503521"}
                  emissiveIntensity={active ? 0.9 : 0.25}
                  metalness={0.72}
                  roughness={0.27}
                />
              </mesh>
              {[-0.42, 0.42].map((x) => (
                <mesh key={x} position={[x, 0.92, -0.22]} castShadow>
                  <boxGeometry args={[0.08, 0.68, 0.08]} />
                  <meshStandardMaterial color="#8497a7" metalness={0.75} roughness={0.25} />
                </mesh>
              ))}
              <mesh position={[0, 1.26, -0.22]} castShadow>
                <boxGeometry args={[0.92, 0.08, 0.08]} />
                <meshStandardMaterial color="#8497a7" metalness={0.75} roughness={0.25} />
              </mesh>
              {[-0.34, 0.34].map((x) => (
                <mesh
                  key={x}
                  position={[x, 0.82, 0.02]}
                  rotation={[Math.PI / 2, 0, 0]}
                  castShadow
                >
                  <cylinderGeometry args={[0.12, 0.12, 0.48, 20]} />
                  <meshStandardMaterial color="#aebbc4" metalness={0.85} roughness={0.23} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      )}

      {index === 4 && (
        <group>
          <group ref={flatteningRollersRef}>
            {[-0.48, -0.16, 0.16, 0.48].flatMap((x) =>
              [-0.16, 0.16].map((y) => (
                <mesh
                  key={`${x}-${y}`}
                  position={[x, 0.43 + y, 0]}
                  rotation={[Math.PI / 2, 0, 0]}
                  castShadow
                >
                  <cylinderGeometry args={[0.15, 0.15, 0.84, 28]} />
                  <meshStandardMaterial color="#b4c1cc" metalness={0.88} roughness={0.2} />
                </mesh>
              ))
            )}
          </group>
          {[-0.38, 0.38].map((z) => (
            <mesh key={z} position={[0, 0.43, z]} castShadow>
              <boxGeometry args={[1.15, 0.08, 0.1]} />
              <meshStandardMaterial color="#637b8f" metalness={0.68} roughness={0.3} />
            </mesh>
          ))}
          <mesh position={[0, 1, -0.24]} castShadow>
            <boxGeometry args={[0.78, 0.1, 0.1]} />
            <meshStandardMaterial color="#637b8f" metalness={0.68} roughness={0.3} />
          </mesh>
        </group>
      )}

      {index === 5 && (
        <group>
          <mesh position={[0, 0.54, -0.34]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.055, 0.055, 1.28, 24]} />
            <meshStandardMaterial color="#7c8e9c" metalness={0.86} roughness={0.24} />
          </mesh>
          {Array.from({ length: 8 }, (_, spoolIndex) => {
            const x = -0.48 + (spoolIndex % 4) * 0.32;
            const y = spoolIndex < 4 ? 0.36 : 0.78;
            return (
              <group
                key={spoolIndex}
                ref={(spool) => {
                  windingSpoolsRef.current[spoolIndex] = spool;
                }}
                position={[x, y, 0.08]}
              >
                <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.04, 0.04, 0.26, 20]} />
                  <meshStandardMaterial color="#34495c" metalness={0.72} roughness={0.26} />
                </mesh>
                {[-0.16, 0.16].map((z) => (
                  <mesh key={z} position={[0, 0, z]} castShadow>
                    <torusGeometry args={[0.135, 0.015, 8, 28]} />
                    <meshStandardMaterial color="#9aaab5" metalness={0.84} roughness={0.25} />
                  </mesh>
                ))}
                {Array.from({ length: 6 }, (_, index) => (
                  <mesh key={index} position={[0, 0, 0.105]}>
                    <torusGeometry args={[0.07 + index * 0.01, 0.009, 8, 28]} />
                    <meshStandardMaterial color="#c99b66" metalness={0.88} roughness={0.2} />
                  </mesh>
                ))}
              </group>
            );
          })}
          {[-0.55, 0.55].map((x) => (
            <mesh key={x} position={[x, 0.56, -0.24]} castShadow>
              <boxGeometry args={[0.1, 0.72, 0.16]} />
              <meshStandardMaterial color="#40576c" metalness={0.72} roughness={0.3} />
            </mesh>
          ))}
          <mesh position={[0.55, 0.96, 0.35]} castShadow>
            <boxGeometry args={[0.3, 0.34, 0.12]} />
            <meshStandardMaterial color="#40576c" metalness={0.72} roughness={0.3} />
          </mesh>
          <mesh position={[0.55, 0.96, 0.42]}>
            <planeGeometry args={[0.16, 0.11]} />
            <meshStandardMaterial
              color="#86d5c7"
              emissive="#2b8a78"
              emissiveIntensity={0.7}
              roughness={0.35}
            />
          </mesh>
        </group>
      )}

      {index === 6 && (
        <group>
          <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.86, 0.68, 0.78]} />
            <meshStandardMaterial color="#b39268" roughness={0.72} />
          </mesh>
          {[-0.22, 0.22].map((x) => (
            <mesh key={x} position={[x, 0.49, 0.397]}>
              <boxGeometry args={[0.055, 0.7, 0.025]} />
              <meshStandardMaterial color="#e5c992" roughness={0.58} />
            </mesh>
          ))}
          <mesh position={[0, 0.49, 0.415]}>
            <boxGeometry args={[0.86, 0.055, 0.025]} />
            <meshStandardMaterial color="#e5c992" roughness={0.58} />
          </mesh>
          <mesh position={[0, 0.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.23, 0.045, 10, 28]} />
            <meshStandardMaterial color="#c4ccd2" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.48, 0]} castShadow>
            <boxGeometry args={[0.94, 0.76, 0.86]} />
            <meshStandardMaterial
              color="#b6d2dc"
              transparent
              opacity={0.16}
              roughness={0.22}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

function TravelingStrand({ curve, offset }: { curve: THREE.CatmullRomCurve3; offset: number }) {
  const pulseRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!pulseRef.current) return;
    const progress = (clock.elapsedTime * 0.045 + offset) % 1;
    pulseRef.current.position.copy(curve.getPointAt(progress));
  });

  return (
    <mesh ref={pulseRef}>
      <sphereGeometry args={[0.055, 12, 8]} />
      <meshStandardMaterial
        color="#ffd19a"
        emissive="#dd7d36"
        emissiveIntensity={2.2}
        toneMapped={false}
      />
    </mesh>
  );
}

function ProcessStrand() {
  const controlPoints = useMemo(
    () => [
      [-5.58, 1.22, 0.62],
      [-5.82, 0.96, 0.62],
      [-5.92, 0.7, 0.62],
      [-5.72, 0.52, 0.62],
      [-5.48, 0.76, 0.62],
      [-5.32, 1.15, 0.62],
      [-4.72, 1.18, 0.62],
      [-4.22, 0.94, 0.62],
      [-3.96, 0.68, 0.62],
      [-3.72, 0.56, 0.62],
      [-3.46, 0.72, 0.62],
      [-3.14, 1.12, 0.62],
      [-2.68, 1.12, 0.62],
      [-2.36, 0.78, 0.62],
      [-2.25, 0.56, 0.62],
      [-1.9, 0.55, 0.62],
      [-1.55, 0.56, 0.62],
      [-1.42, 0.8, 0.62],
      [-1.08, 1.14, 0.62],
      [-0.5, 1.12, 0.62],
      [-0.23, 0.76, 0.62],
      [0, 0.56, 0.62],
      [0.23, 0.76, 0.62],
      [0.5, 1.12, 0.62],
      [1.2, 1.12, 0.62],
      [1.54, 0.75, 0.62],
      [1.78, 0.52, 0.62],
      [2.02, 0.52, 0.62],
      [2.26, 0.75, 0.62],
      [2.6, 1.14, 0.62],
      [3.08, 1.12, 0.62],
      [3.34, 0.92, 0.42],
      [3.52, 0.78, 0.3],
      [3.8, 0.66, 0.3],
      [4.08, 0.78, 0.3],
      [4.3, 0.96, 0.42],
      [4.8, 1.12, 0.62],
      [5.4, 1.05, 0.62],
      [5.72, 0.86, 0.62],
      [6.05, 0.7, 0.62]
    ],
    []
  );
  const curves = useMemo(
    () =>
      [-0.045, 0, 0.045].map(
        (offset) =>
          new THREE.CatmullRomCurve3(
            controlPoints.map(([x, y, z]) => new THREE.Vector3(x, y, z + offset))
          )
      ),
    [controlPoints]
  );
  const strandGeometries = useMemo(
    () => curves.map((curve) => new THREE.TubeGeometry(curve, 360, 0.018, 8, false)),
    [curves]
  );

  return (
    <group>
      {curves.map((curve, index) => (
        <mesh key={index} geometry={strandGeometries[index]} castShadow>
          <meshStandardMaterial
            color={index === 1 ? "#d28a53" : "#b96e3d"}
            emissive="#482514"
            emissiveIntensity={0.32}
            metalness={0.82}
            roughness={0.24}
          />
        </mesh>
      ))}
      {[0, 0.34, 0.68].map((offset) => (
        <TravelingStrand key={offset} curve={curves[1]} offset={offset} />
      ))}
    </group>
  );
}

function WireReel() {
  const reelRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (reelRef.current) reelRef.current.rotation.z -= delta * 0.42;
  });

  return (
    <group position={[-6.65, 0.05, 0.12]}>
      <mesh position={[0, 0.09, 0]} receiveShadow>
        <boxGeometry args={[2.75, 0.18, 1.5]} />
        <meshStandardMaterial color="#283d50" metalness={0.68} roughness={0.32} />
      </mesh>
      {[-1.12, 1.12].map((x) => (
        <mesh key={x} position={[x, 0.67, 0]} castShadow>
          <boxGeometry args={[0.13, 1.18, 0.15]} />
          <meshStandardMaterial color="#607589" metalness={0.72} roughness={0.29} />
        </mesh>
      ))}
      <group ref={reelRef} position={[0, 1.32, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 1.04, 32]} />
          <meshStandardMaterial color="#8294a4" metalness={0.88} roughness={0.22} />
        </mesh>
        {[-0.46, 0.46].map((z) => (
          <mesh key={z} position={[0, 0, z]} castShadow>
            <torusGeometry args={[1.08, 0.055, 12, 56]} />
            <meshStandardMaterial color="#8899a6" metalness={0.84} roughness={0.24} />
          </mesh>
        ))}
        {[-0.4, 0.4].map((z) => (
          <group key={z} position={[0, 0, z]}>
            {Array.from({ length: 6 }, (_, index) => {
              const angle = (index / 6) * Math.PI * 2;
              return (
                <mesh
                  key={index}
                  position={[Math.cos(angle) * 0.54, Math.sin(angle) * 0.54, 0]}
                  rotation={[0, 0, angle]}
                  castShadow
                >
                  <boxGeometry args={[1.02, 0.065, 0.065]} />
                  <meshStandardMaterial color="#8c9aa4" metalness={0.85} roughness={0.25} />
                </mesh>
              );
            })}
          </group>
        ))}
        {Array.from({ length: 11 }, (_, index) => (
          <mesh key={index} position={[0, 0, 0.31]}>
            <torusGeometry args={[0.58 + index * 0.043, 0.018, 8, 56]} />
            <meshStandardMaterial
              color="#cd7944"
              emissive="#6e3014"
              emissiveIntensity={0.42}
              metalness={0.84}
              roughness={0.22}
            />
          </mesh>
        ))}
        <mesh position={[0, 0, 0.34]}>
          <torusGeometry args={[0.22, 0.04, 10, 40]} />
          <meshStandardMaterial color="#9aabb7" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

function ProcessSceneCamera() {
  const { camera, size } = useThree();

  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const compact = size.width < 600;
    const processColumn = size.width < 1000;
    const targetX = compact ? -4.8 : processColumn ? -0.5 : 0;
    camera.position.set(
      targetX,
      compact ? 7 : processColumn ? 9 : 8,
      compact ? 9.5 : processColumn ? 19.5 : 11
    );
    camera.fov = compact ? 46 : processColumn ? 36 : 38;
    camera.lookAt(targetX, 0.35, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width]);

  return null;
}

function ProcessFactory({ activeStage }: { activeStage: number }) {
  const factoryRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!factoryRef.current) return;
    const targetRotation = state.pointer.x * 0.09;
    factoryRef.current.rotation.y = THREE.MathUtils.lerp(
      factoryRef.current.rotation.y,
      targetRotation,
      Math.min(delta * 2, 1)
    );
  });

  return (
    <group ref={factoryRef}>
      <mesh position={[0, -0.23, 0]} receiveShadow>
        <boxGeometry args={[13.75, 0.22, 2.75]} />
        <meshStandardMaterial color="#1e3042" metalness={0.36} roughness={0.58} />
      </mesh>
      <mesh position={[0, -0.35, 0]} receiveShadow>
        <boxGeometry args={[16.1, 0.06, 3.05]} />
        <meshStandardMaterial color="#536577" metalness={0.58} roughness={0.46} />
      </mesh>

      {[-0.78, 0.78].map((z) => (
        <mesh key={z} position={[0, 0.025, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.035, 0.035, 12.9, 12]} />
          <meshStandardMaterial color="#b8c5cf" metalness={0.92} roughness={0.2} />
        </mesh>
      ))}

      {PROCESS_STAGES.map((stage, index) => (
        <ProcessMachine
          key={stage.num}
          index={index}
          active={activeStage === index}
        />
      ))}

      <WireReel />
      <ProcessStrand />
    </group>
  );
}

export function ProcessLine3D() {
  const [activeStage, setActiveStage] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const stage = PROCESS_STAGES[activeStage];

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    preference.addEventListener("change", updatePreference);

    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  return (
    <section className="section section-dark processline-section" aria-labelledby="processline-title">
      <div className="container">
        <div className="processline-heading">
          <span className="eyebrow-mono">M WIRE / MANUFACTURING FLOW</span>
          <div className="processline-heading-copy">
            <h2 className="display-h2 light" id="processline-title">
              Seven stages. One connected process.
            </h2>
            <p className="lead-text light-muted">
              Follow each documented step from wire drawing to a moisture-protected dispatch coil.
              Select a numbered step to inspect its input, operation, and output.
            </p>
            <p className="processline-accuracy-note">
              Illustrative 3D model, not to scale. Equipment and process labels follow the published
              inventory and process chart; unpublished temperatures, chemical recipes, and line
              settings are not assumed.
            </p>
          </div>
        </div>

        <nav className="processline-stepnav" aria-label="Manufacturing process steps">
          <ol className="processline-stepper">
            {PROCESS_STAGES.map((stage, index) => (
              <li key={stage.num}>
                <button
                  type="button"
                  aria-label={`Step ${stage.num}: ${stage.label}`}
                  aria-current={activeStage === index ? "step" : undefined}
                  onClick={() => setActiveStage(index)}
                >
                  <span className="processline-stepper-number">{stage.num}</span>
                  <span className="processline-stepper-label">{stage.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className="processline-layout">
          <div className="processline-visual">
            <div className="processline-visual-label">
              <span className="processline-live-dot" />
              3D PROCESS MODEL
            </div>
            <Canvas
              frameloop={reducedMotion ? "demand" : "always"}
              shadows
              dpr={[1, 1.25]}
              camera={{ position: [0, 8, 11], fov: 38, near: 0.1, far: 60 }}
              gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
              fallback={<div className="processline-no-webgl">3D process preview is unavailable in this browser.</div>}
            >
              <ProcessSceneCamera />
              <ambientLight intensity={0.9} color="#dbe8f3" />
              <hemisphereLight args={["#eef6ff", "#152434", 1.15]} />
              <directionalLight
                position={[3, 8, 5]}
                intensity={2.2}
                color="#fff4e5"
                castShadow
                shadow-mapSize={[1024, 1024]}
              />
              <pointLight position={[-6, 2, 3]} intensity={0.75} color="#54a9ff" />
              <ProcessFactory activeStage={activeStage} />
              <mesh
                position={[0, -0.52, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                receiveShadow
              >
                <planeGeometry args={[200, 200]} />
                <shadowMaterial transparent opacity={0.32} />
              </mesh>
            </Canvas>
            <div className="processline-model-caption" aria-live="polite">
              <span>STAGE {PROCESS_STAGES[activeStage].num} / 07</span>
              <strong>{PROCESS_STAGES[activeStage].label}</strong>
            </div>
          </div>

          <aside className="processline-sidebar" aria-labelledby="processline-active-title">
            <div className="processline-sidebar-header" aria-live="polite">
              <span className="processline-sidebar-count">STEP {stage.num} / 07 · {stage.note}</span>
              <h3 id="processline-active-title">{stage.label}</h3>
              <p>{stage.description}</p>
            </div>
            <dl className="processline-detail-list">
              <div>
                <dt>INPUT</dt>
                <dd>{stage.input}</dd>
              </div>
              <div>
                <dt>PROCESS</dt>
                <dd>{stage.operation}</dd>
              </div>
              <div>
                <dt>OUTPUT</dt>
                <dd>{stage.output}</dd>
              </div>
            </dl>
            <div className="processline-sidebar-controls">
              <button
                type="button"
                disabled={activeStage === 0}
                onClick={() => setActiveStage((current) => Math.max(0, current - 1))}
              >
                <span aria-hidden="true">←</span> Previous
              </button>
              <span>{stage.num} / 07</span>
              <button
                type="button"
                disabled={activeStage === PROCESS_STAGES.length - 1}
                onClick={() =>
                  setActiveStage((current) => Math.min(PROCESS_STAGES.length - 1, current + 1))
                }
              >
                Next <span aria-hidden="true">→</span>
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
