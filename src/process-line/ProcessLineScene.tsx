import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { LINE_STAGES, OVERVIEW_CAMERA } from "./processStages";

interface SceneProps {
  progressRef: React.MutableRefObject<number>;
  playingRef: React.MutableRefObject<boolean>;
  isMobile: boolean;
  onCameraTelemetry: (x: number, y: number, z: number) => void;
}

/* ---------- Procedural Environment (zero external network fetches) ---------- */
function FactoryEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const rt = pmrem.fromScene(room, 0.04);
    scene.environment = rt.texture;
    scene.environmentIntensity = 1.05;
    return () => {
      scene.environment = null;
      rt.dispose();
      room.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

/* ---------- Live Animated Inspection Monitor CanvasTexture ---------- */
function useInspectionScreenTexture(playingRef: React.MutableRefObject<boolean>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 320;
    canvasRef.current = canvas;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);

  const draw = (t: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#081421";
    ctx.fillRect(0, 0, 512, 320);

    // Subtle grid
    ctx.strokeStyle = "rgba(0, 163, 224, 0.16)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 320);
      ctx.stroke();
    }
    for (let y = 0; y <= 320; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Left waveform panel (no fake numeric claims)
    ctx.fillStyle = "rgba(0, 163, 224, 0.1)";
    ctx.fillRect(24, 62, 188, 220);
    ctx.strokeStyle = "rgba(0, 163, 224, 0.5)";
    ctx.strokeRect(24, 62, 188, 220);

    ctx.fillStyle = "#7dd3fc";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("FLAT PROFILE SCAN", 38, 92);

    // Live animated flat wire cross-section bars
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= 150; i += 4) {
      const y = 162 + Math.sin((i * 0.08) + t * 3) * 6;
      if (i === 0) ctx.moveTo(42 + i, y);
      else ctx.lineTo(42 + i, y);
    }
    ctx.stroke();

    // Flat rectangular ribbon preview inside left panel
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(52, 210, 130, 18);
    ctx.strokeStyle = "#00a3e0";
    ctx.lineWidth = 2;
    ctx.strokeRect(52, 210, 130, 18);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px monospace";
    ctx.fillText("STATUS: ACTIVE", 38, 260);

    // Right circular optical scan ring
    const cx = 365;
    const cy = 175;
    ctx.strokeStyle = "rgba(0, 163, 224, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 86, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 5;
    ctx.beginPath();
    const angle = (playingRef.current ? t : 1.2) * 1.6;
    ctx.arc(cx, cy, 70, angle, angle + Math.PI * 1.15);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 44, 0, Math.PI * 2);
    ctx.stroke();

    // Center rectangular flat cross-section symbol
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(cx - 26, cy - 8, 52, 16);

    // Header
    ctx.fillStyle = "#0f2942";
    ctx.fillRect(0, 0, 512, 42);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("DEVAA INDUSTRIES — IN-HOUSE LAB CHECK", 24, 27);

    texture.needsUpdate = true;
  };

  return { texture, draw };
}

/* ---------- Reusable Safety Guardrail ---------- */
function SafetyRail({ position, length = 2.6, rotationY = 0 }: { position: [number, number, number]; length?: number; rotationY?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.05, 0]}>
        <boxGeometry args={[length, 0.055, 0.055]} />
        <meshStandardMaterial color="#e0ad20" roughness={0.38} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.56, 0]}>
        <boxGeometry args={[length, 0.045, 0.045]} />
        <meshStandardMaterial color="#e0ad20" roughness={0.38} metalness={0.35} />
      </mesh>
      {[-length * 0.45, 0, length * 0.45].map((px) => (
        <mesh key={px} position={[px, 0.52, 0]}>
          <boxGeometry args={[0.055, 1.05, 0.055]} />
          <meshStandardMaterial color="#d49f16" roughness={0.42} metalness={0.35} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- Reusable Wound Galvanized Coil ---------- */
function SteelCoilBundle({
  position,
  rotation = [0, 0, 0],
  radius = 0.95,
  width = 1.05,
  rings = 14
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  radius?: number;
  width?: number;
  rings?: number;
}) {
  const offsets = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < rings; i++) {
      arr.push((i / (rings - 1) - 0.5) * width);
    }
    return arr;
  }, [rings, width]);

  return (
    <group position={position} rotation={rotation}>
      {offsets.map((y, idx) => (
        <mesh key={idx} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <torusGeometry args={[radius, 0.05, 10, 40]} />
          <meshStandardMaterial color="#cad3dc" metalness={0.92} roughness={0.22} />
        </mesh>
      ))}
      <mesh>
        <cylinderGeometry args={[radius * 0.94, radius * 0.94, width, 32, 1, true]} />
        <meshStandardMaterial color="#6d7b89" metalness={0.8} roughness={0.38} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* ---------- Industrial Factory Hall ---------- */
function FactoryHall() {
  const columnsX = [-22, -13, -4, 5, 14, 23];

  return (
    <group>
      {/* Polished Dark Industrial Concrete Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[84, 46]} />
        <meshStandardMaterial color="#18202c" metalness={0.3} roughness={0.52} />
      </mesh>

      {/* Painted Safety Floor Aisle Lines */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 3.6]}>
        <planeGeometry args={[46, 0.14]} />
        <meshStandardMaterial color="#d4a020" roughness={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -3.6]}>
        <planeGeometry args={[46, 0.14]} />
        <meshStandardMaterial color="#d4a020" roughness={0.6} />
      </mesh>

      {/* Continuous Raised Concrete Machine Plinth */}
      <mesh position={[0.2, 0.08, 0]} receiveShadow>
        <boxGeometry args={[37.5, 0.16, 4.6]} />
        <meshStandardMaterial color="#232d3b" metalness={0.28} roughness={0.62} />
      </mesh>

      {/* Back Factory Wall */}
      <mesh position={[0, 7.5, -13]}>
        <boxGeometry args={[84, 16, 0.6]} />
        <meshStandardMaterial color="#121923" roughness={0.85} metalness={0.2} />
      </mesh>

      {/* Structural Steel Columns & Overhead Trusses */}
      {columnsX.map((cx) => (
        <group key={cx}>
          <mesh position={[cx, 6.2, -11.5]}>
            <boxGeometry args={[0.55, 13, 0.55]} />
            <meshStandardMaterial color="#212c3c" metalness={0.55} roughness={0.5} />
          </mesh>
          <mesh position={[cx, 11.4, -2]}>
            <boxGeometry args={[0.35, 0.55, 20]} />
            <meshStandardMaterial color="#1f2937" metalness={0.5} roughness={0.55} />
          </mesh>
          {/* High-Bay Ceiling LED Light Fixtures */}
          <mesh position={[cx + 2, 10.7, -1]}>
            <boxGeometry args={[1.9, 0.14, 0.65]} />
            <meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={1.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ---------- Animated Glowing Floor Chevron Arrows ---------- */
function FlowArrows({ playingRef }: { playingRef: React.MutableRefObject<boolean> }) {
  const groupRef = useRef<THREE.Group>(null);
  const count = 14;

  const arrowGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.35, -0.22);
    shape.lineTo(0.1, 0);
    shape.lineTo(-0.35, 0.22);
    shape.lineTo(-0.18, 0.22);
    shape.lineTo(0.32, 0);
    shape.lineTo(-0.18, -0.22);
    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }, []);

  useEffect(() => () => arrowGeo.dispose(), [arrowGeo]);

  useFrame((_, delta) => {
    if (!groupRef.current || !playingRef.current) return;
    groupRef.current.children.forEach((child) => {
      child.position.x += delta * 2.2;
      if (child.position.x > 18.5) child.position.x = -18.5;
    });
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: count }).map((_, i) => (
        <mesh
          key={i}
          geometry={arrowGeo}
          position={[-18.5 + (i / count) * 37, 0.025, 3.0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <meshBasicMaterial color="#00b4ff" transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- Complete 7-Station Production Line World ---------- */
function ProductionLineWorld({ progressRef, playingRef, isMobile, onCameraTelemetry }: SceneProps) {
  const coil1Ref = useRef<THREE.Group>(null);
  const coil2Ref = useRef<THREE.Group>(null);
  const drawRollersRef = useRef<THREE.Group>(null);
  const flatRollersRef = useRef<THREE.Group>(null);
  const windingSpoolRef = useRef<THREE.Group>(null);
  const bathGlowRef = useRef<THREE.MeshStandardMaterial>(null);
  const scanArchRef = useRef<THREE.Mesh>(null);
  const wirePulseRef = useRef<THREE.Mesh>(null);

  const screen = useInspectionScreenTexture(playingRef);
  const lastTelemetryRef = useRef(0);
  const targetCamPos = useMemo(() => new THREE.Vector3(), []);
  const targetLookAt = useMemo(() => new THREE.Vector3(), []);
  const currentLook = useMemo(() => new THREE.Vector3(...OVERVIEW_CAMERA.target), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const p = progressRef.current;

    // Mechanical motion across active line
    const speed = playingRef.current ? 1 : 0.08;
    if (coil1Ref.current) coil1Ref.current.rotation.z -= dt * 0.45 * speed;
    if (coil2Ref.current) coil2Ref.current.rotation.z -= dt * 0.45 * speed;
    if (drawRollersRef.current) {
      drawRollersRef.current.children.forEach((r, idx) => {
        r.rotation.z += dt * (idx % 2 === 0 ? 2.4 : -2.4) * speed;
      });
    }
    if (flatRollersRef.current) {
      flatRollersRef.current.children.forEach((r, idx) => {
        if (idx === 4) r.rotation.y += dt * 3.0 * speed; // vertical edging roller spins around Y
        else r.rotation.z += dt * (idx % 2 === 0 ? -2.8 : 2.8) * speed;
      });
    }
    if (windingSpoolRef.current) {
      windingSpoolRef.current.rotation.z -= dt * 0.9 * speed;
    }
    if (bathGlowRef.current) {
      bathGlowRef.current.emissiveIntensity = 0.65 + Math.sin(t * 2.4) * 0.18;
    }
    if (scanArchRef.current) {
      scanArchRef.current.position.y = 1.66 + Math.sin(t * 3.0) * 0.08;
    }
    if (wirePulseRef.current) {
      wirePulseRef.current.position.x = -15.2 + ((t * 4.5) % 27.6);
    }

    // Update live inspection screen texture at moderate cadence (~10fps)
    if (Math.floor(t * 10) !== Math.floor((t - dt) * 10)) {
      screen.draw(t);
    }

    // Smooth cinematic camera choreography along 0..1 progress
    if (p < 0.04) {
      targetCamPos.set(...OVERVIEW_CAMERA.pos);
      targetLookAt.set(...OVERVIEW_CAMERA.target);
    } else if (p > 0.95) {
      targetCamPos.set(0.3, isMobile ? 11.2 : 8.4, isMobile ? 42 : 32.5);
      targetLookAt.set(0.2, 1.65, 0);
    } else {
      // Smoothly interpolate between consecutive stage keyframes
      let activeIdx = 0;
      for (let i = 0; i < LINE_STAGES.length; i++) {
        if (p <= LINE_STAGES[i].rangeEnd) {
          activeIdx = i;
          break;
        }
      }
      const st = LINE_STAGES[activeIdx];
      const next = LINE_STAGES[Math.min(activeIdx + 1, LINE_STAGES.length - 1)];
      const localT = (p - st.rangeStart) / Math.max(0.01, st.rangeEnd - st.rangeStart);
      const blend = Math.max(0, Math.min(1, (localT - 0.62) / 0.38));
      const smooth = blend * blend * (3 - 2 * blend);

      const mobileZoom = isMobile ? 1.48 : 1.0;
      targetCamPos.set(
        THREE.MathUtils.lerp(st.camPos[0], next.camPos[0], smooth),
        THREE.MathUtils.lerp(st.camPos[1], next.camPos[1], smooth) * (isMobile ? 1.15 : 1),
        THREE.MathUtils.lerp(st.camPos[2], next.camPos[2], smooth) * mobileZoom
      );
      targetLookAt.set(
        THREE.MathUtils.lerp(st.camTarget[0], next.camTarget[0], smooth),
        THREE.MathUtils.lerp(st.camTarget[1], next.camTarget[1], smooth),
        THREE.MathUtils.lerp(st.camTarget[2], next.camTarget[2], smooth)
      );
    }

    state.camera.position.lerp(targetCamPos, dt * 3.1);
    currentLook.lerp(targetLookAt, dt * 3.4);
    state.camera.lookAt(currentLook);

    // Throttled telemetry readout to React HUD (~10 updates/sec max)
    if (t - lastTelemetryRef.current > 0.1) {
      lastTelemetryRef.current = t;
      onCameraTelemetry(state.camera.position.x, state.camera.position.y, state.camera.position.z);
    }
  });

  return (
    <>
      <FactoryEnvironment />
      <fog attach="fog" args={["#0d1522", 28, 66]} />

      <ambientLight intensity={0.55} color="#dbeafe" />
      <directionalLight
        position={[8, 18, 14]}
        intensity={2.4}
        color="#f8fafc"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={16}
        shadow-camera-bottom={-10}
      />
      <pointLight position={[-4.2, 4.2, 3]} intensity={2.2} color="#38bdf8" distance={16} />
      <pointLight position={[2.0, 3.6, 3.5]} intensity={1.8} color="#ffffff" distance={12} />
      <pointLight position={[16.0, 4.5, 4]} intensity={2.1} color="#e0f2fe" distance={14} />

      <FactoryHall />
      <FlowArrows playingRef={playingRef} />

      {/* =================== STAGE 01: RAW MATERIAL COILS =================== */}
      <group position={[-15.6, 0.16, 0]}>
        {/* Heavy Blue Steel Cradles */}
        {[-1.3, 1.0].map((cx) => (
          <mesh key={cx} position={[cx, 0.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.65, 0.6, 2.25]} />
            <meshStandardMaterial color="#155d9c" metalness={0.5} roughness={0.38} />
          </mesh>
        ))}
        <group ref={coil1Ref} position={[-1.3, 1.48, 0]} rotation={[0, 0, Math.PI / 2]}>
          <SteelCoilBundle position={[0, 0, 0]} radius={0.98} width={1.25} rings={16} />
        </group>
        <group ref={coil2Ref} position={[1.0, 1.48, 0]} rotation={[0, 0, Math.PI / 2]}>
          <SteelCoilBundle position={[0, 0, 0]} radius={0.98} width={1.25} rings={16} />
        </group>
      </group>

      {/* =================== STAGE 02: WIRE DRAWING (SLM) =================== */}
      <group position={[-10.2, 0.16, 0]}>
        {/* Main Blue Housing */}
        <mesh position={[-0.45, 1.75, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 3.5, 2.2]} />
          <meshStandardMaterial color="#1664ad" metalness={0.48} roughness={0.36} />
        </mesh>
        {/* Top Control Cap */}
        <mesh position={[-0.45, 3.62, 0]}>
          <boxGeometry args={[2.22, 0.24, 2.3]} />
          <meshStandardMaterial color="#10497d" metalness={0.55} roughness={0.4} />
        </mesh>
        {/* Open Roller Bay */}
        <mesh position={[0.92, 1.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.95, 2.6, 2.05]} />
          <meshStandardMaterial color="#1e2733" metalness={0.62} roughness={0.42} />
        </mesh>
        {/* Spinning Chrome Drawing Rollers */}
        <group ref={drawRollersRef} position={[1.05, 1.45, 0.1]}>
          {[0.48, -0.35].map((ry, i) => (
            <mesh key={i} position={[0, ry, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.42, 1.4, 32]} />
              <meshStandardMaterial color="#d8e2ec" metalness={0.94} roughness={0.16} />
            </mesh>
          ))}
        </group>
        <SafetyRail position={[1.85, 0, 1.2]} length={1.2} />
      </group>

      {/* =================== STAGE 03: HOT-DIP GALVANIZING BATH =================== */}
      <group position={[-4.2, 0.16, 0]}>
        {/* Blue Tank Base */}
        <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 1.7, 2.35]} />
          <meshStandardMaterial color="#1664ad" metalness={0.45} roughness={0.4} />
        </mesh>
        {/* Glowing Shimmering Zinc Bath Surface */}
        <mesh position={[0, 1.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5.9, 1.9]} />
          <meshStandardMaterial
            ref={bathGlowRef}
            color="#93c5fd"
            emissive="#00a3e0"
            emissiveIntensity={0.7}
            metalness={0.75}
            roughness={0.12}
          />
        </mesh>
        {/* Translucent Enclosed Glass Hood */}
        <mesh position={[0, 2.42, 0]}>
          <boxGeometry args={[6.1, 1.38, 2.15]} />
          <meshPhysicalMaterial
            color="#bae6fd"
            transparent
            opacity={0.28}
            roughness={0.15}
            metalness={0.15}
          />
        </mesh>
        {/* Stainless Hood Frame Trim */}
        <mesh position={[0, 3.12, 0]}>
          <boxGeometry args={[6.24, 0.12, 2.28]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* Twin Overhead Exhaust Duct Pipes */}
        {[-1.7, 1.7].map((px) => (
          <mesh key={px} position={[px, 4.1, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 2.0, 20]} />
            <meshStandardMaterial color="#9aa6b4" metalness={0.85} roughness={0.28} />
          </mesh>
        ))}
        <mesh position={[0, 5.05, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.18, 0.18, 3.8, 20]} />
          <meshStandardMaterial color="#9aa6b4" metalness={0.85} roughness={0.28} />
        </mesh>
        <SafetyRail position={[-2.0, 0, 1.45]} length={1.8} />
        <SafetyRail position={[2.0, 0, 1.45]} length={1.8} />
      </group>

      {/* =================== STAGE 04: WIRE FLATTENING MILL (Open-Window Chrome Rollers) =================== */}
      <group position={[2.0, 0.16, 0]}>
        {/* Heavy Blue Outer Mill Pillars */}
        <mesh position={[-1.12, 1.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 3.1, 2.4]} />
          <meshStandardMaterial color="#1d74c2" metalness={0.45} roughness={0.34} />
        </mesh>
        <mesh position={[1.12, 1.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 3.1, 2.4]} />
          <meshStandardMaterial color="#1d74c2" metalness={0.45} roughness={0.34} />
        </mesh>
        <mesh position={[0, 2.98, 0]} castShadow>
          <boxGeometry args={[2.8, 0.48, 2.48]} />
          <meshStandardMaterial color="#145896" metalness={0.5} roughness={0.36} />
        </mesh>
        {/* Base Bed */}
        <mesh position={[0, 0.32, 0]} receiveShadow>
          <boxGeometry args={[2.6, 0.64, 2.3]} />
          <meshStandardMaterial color="#1a222c" metalness={0.68} roughness={0.38} />
        </mesh>
        {/* Rear Machined Bearing Plate (open front so chrome rollers shine clearly!) */}
        <mesh position={[0, 1.55, -0.88]} castShadow>
          <boxGeometry args={[1.76, 2.2, 0.34]} />
          <meshStandardMaterial color="#202833" metalness={0.78} roughness={0.32} />
        </mesh>
        {/* Slim Front Lower & Upper Bearing Strips with Chrome Hex Bolts */}
        <mesh position={[0, 0.8, 0.72]} castShadow>
          <boxGeometry args={[1.76, 0.36, 0.28]} />
          <meshStandardMaterial color="#222a34" metalness={0.82} roughness={0.28} />
        </mesh>
        <mesh position={[0, 2.34, 0.72]} castShadow>
          <boxGeometry args={[1.76, 0.36, 0.28]} />
          <meshStandardMaterial color="#222a34" metalness={0.82} roughness={0.28} />
        </mesh>
        {[-0.68, -0.24, 0.24, 0.68].map((bx) => (
          <group key={bx}>
            <mesh position={[bx, 2.34, 0.89]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.055, 0.055, 0.06, 6]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.2} />
            </mesh>
            <mesh position={[bx, 0.8, 0.89]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.055, 0.055, 0.06, 6]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.2} />
            </mesh>
          </group>
        ))}
        {/* Precision Multi-Axis Flattening Chrome Rollers (100% visible!) */}
        <group ref={flatRollersRef} position={[0, 1.56, 0]}>
          {/* Upper & Lower Horizontal Nip Rollers */}
          <mesh position={[0, 0.42, 0.08]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.41, 0.41, 1.32, 40]} />
            <meshStandardMaterial color="#e6edf5" metalness={0.96} roughness={0.12} />
          </mesh>
          <mesh position={[0, -0.42, 0.08]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.41, 0.41, 1.32, 40]} />
            <meshStandardMaterial color="#e6edf5" metalness={0.96} roughness={0.12} />
          </mesh>
          {/* Bright Central Shaft Caps */}
          {[0.42, -0.42].map((ry) => (
            <mesh key={ry} position={[0, ry, 0.76]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.14, 0.14, 0.08, 24]} />
              <meshStandardMaterial color="#3b4a5e" metalness={0.85} roughness={0.25} />
            </mesh>
          ))}
          {/* Horizontal Side Edging Roller */}
          <mesh position={[0.58, 0, 0.34]} castShadow>
            <cylinderGeometry args={[0.28, 0.28, 0.56, 36]} />
            <meshStandardMaterial color="#dbe4ee" metalness={0.96} roughness={0.14} />
          </mesh>
        </group>
        {/* Entry Die Cylinder */}
        <mesh position={[-1.56, 1.56, 0.15]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.22, 0.22, 0.62, 24]} />
          <meshStandardMaterial color="#334155" metalness={0.82} roughness={0.26} />
        </mesh>
        <SafetyRail position={[0, 0, 1.6]} length={2.2} />
      </group>

      {/* =================== STAGE 05: PRECISION WINDING SPOOL (Open A-Frame View) =================== */}
      <group position={[7.4, 0.16, 0]}>
        {/* Rear Blue Support Pillar */}
        <mesh position={[0, 1.35, -1.22]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 2.7, 0.3]} />
          <meshStandardMaterial color="#1664ad" metalness={0.48} roughness={0.36} />
        </mesh>
        {/* Open Angled Front A-Frame Legs (exposing the gleaming rotating wire drum!) */}
        <mesh position={[-0.62, 0.92, 1.18]} rotation={[0, 0, -0.32]} castShadow>
          <boxGeometry args={[0.28, 2.0, 0.28]} />
          <meshStandardMaterial color="#1664ad" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0.62, 0.92, 1.18]} rotation={[0, 0, 0.32]} castShadow>
          <boxGeometry args={[0.28, 2.0, 0.28]} />
          <meshStandardMaterial color="#1664ad" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.72, 1.18]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.3, 0.36, 28]} />
          <meshStandardMaterial color="#1e293b" metalness={0.78} roughness={0.3} />
        </mesh>
        {/* Rotating Take-Up Spool with Wound Flat Wire */}
        <group ref={windingSpoolRef} position={[0, 1.72, 0]}>
          {/* Steel Flanges with slim profile */}
          {[-0.96, 0.96].map((z) => (
            <mesh key={z} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[1.42, 1.42, 0.1, 44]} />
              <meshStandardMaterial color="#1d6fd6" metalness={0.55} roughness={0.3} />
            </mesh>
          ))}
          {/* Wound Silver Flat Wire Drum */}
          <group rotation={[Math.PI / 2, 0, 0]}>
            <SteelCoilBundle position={[0, 0, 0]} radius={1.22} width={1.74} rings={22} />
          </group>
        </group>
        <SafetyRail position={[-1.4, 0, 1.65]} length={1.1} />
        <SafetyRail position={[1.4, 0, 1.65]} length={1.1} />
      </group>

      {/* =================== STAGE 06: QUALITY INSPECTION CONSOLE =================== */}
      <group position={[11.8, 0.16, 0]}>
        {/* Pedestal Console */}
        <mesh position={[0, 0.9, 1.2]} castShadow receiveShadow>
          <boxGeometry args={[1.45, 1.8, 0.72]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.45} roughness={0.4} />
        </mesh>
        {/* Live Inspection Display Monitor */}
        <group position={[0, 2.38, 1.1]} rotation={[-0.14, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.15, 1.38, 0.14]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.078]}>
            <planeGeometry args={[1.98, 1.22]} />
            <meshBasicMaterial map={screen.texture} />
          </mesh>
        </group>
        {/* Optical Scan Arch over Passing Flat Wire */}
        <mesh ref={scanArchRef} position={[0, 1.66, 0]}>
          <torusGeometry args={[0.42, 0.032, 12, 32]} />
          <meshStandardMaterial color="#00b4ff" emissive="#00b4ff" emissiveIntensity={1.6} />
        </mesh>
      </group>

      {/* =================== STAGE 07: FINISHED PRODUCT PALLETS =================== */}
      <group position={[16.0, 0.16, 0]}>
        {/* Wooden Dispatch Pallets */}
        {[-1.0, 1.15].map((px) => (
          <group key={px} position={[px, 0.14, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.85, 0.24, 2.1]} />
              <meshStandardMaterial color="#9c7344" roughness={0.85} metalness={0.05} />
            </mesh>
            {/* Stacked Finished Coils */}
            <SteelCoilBundle position={[0, 0.68, 0]} radius={0.82} width={0.82} rings={12} />
            <SteelCoilBundle position={[0, 1.56, 0]} radius={0.82} width={0.82} rings={12} />
          </group>
        ))}
      </group>

      {/* =================== CONTINUOUS CONNECTING WIRE =================== */}
      {/* Round Rod -> Stage 02 Drawing */}
      <mesh position={[-12.8, 1.64, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.055, 5.2, 12]} />
        <meshStandardMaterial color="#b4bec8" metalness={0.9} roughness={0.26} />
      </mesh>
      {/* Drawn Wire -> Stage 03 Galvanizing Bath */}
      <mesh position={[-6.8, 1.72, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.038, 0.038, 6.2, 12]} />
        <meshStandardMaterial color="#d4dce4" metalness={0.94} roughness={0.18} />
      </mesh>
      {/* Galvanized Wire -> Stage 04 Flattening Mill */}
      <mesh position={[-0.7, 1.72, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.038, 0.038, 5.4, 12]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.96} roughness={0.14} />
      </mesh>
      {/* True Flat Rectangular Galvanized Ribbon exiting Stage 04 -> Stage 05 Winding Spool -> Stage 06 Check */}
      <mesh position={[4.75, 1.72, 0]} castShadow>
        <boxGeometry args={[5.5, 0.028, 0.24]} />
        <meshStandardMaterial color="#f1f5f9" metalness={0.96} roughness={0.12} />
      </mesh>
      <mesh position={[10.1, 1.72, 0]} castShadow>
        <boxGeometry args={[4.4, 0.028, 0.24]} />
        <meshStandardMaterial color="#f1f5f9" metalness={0.96} roughness={0.12} />
      </mesh>

      {/* Subtle Travelling Highlight Pulse along the Wire Path */}
      <mesh ref={wirePulseRef} position={[-15.2, 1.72, 0]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.92} />
      </mesh>
    </>
  );
}

export default function ProcessLineScene(props: SceneProps) {
  return (
    <Canvas
      shadows
      dpr={[1, props.isMobile ? 1.25 : 1.75]}
      camera={{ position: OVERVIEW_CAMERA.pos, fov: props.isMobile ? 48 : 38, near: 0.2, far: 120 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <ProductionLineWorld {...props} />
    </Canvas>
  );
}
