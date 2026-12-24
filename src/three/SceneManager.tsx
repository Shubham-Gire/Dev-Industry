import { Component, type ReactNode, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { WireCoil, HERO_BUNDLE_LABELS, type FinishId, type ScrollState } from "./WireCoil";
import { ParticleSystem } from "./ParticleSystem";

interface SceneManagerProps {
  scrollState: React.MutableRefObject<ScrollState>;
  darkMode?: boolean;
  onSelectFinish?: (finish: FinishId) => void;
}

function ProceduralEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 1.15;

    return () => {
      scene.environment = null;
      envRT.dispose();
      roomEnv.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
}

function CameraController({ scrollState }: { scrollState: React.MutableRefObject<ScrollState> }) {
  const targetPos = new THREE.Vector3();
  const targetLook = new THREE.Vector3();

  useFrame((state, delta) => {
    const p = scrollState.current.progress;
    const dt = Math.min(delta, 0.05);

    const zoomIn = Math.sin(Math.min(1, p * 2.2) * Math.PI) * 1.05;
    const x = Math.sin(p * Math.PI * 1.4) * 0.65 + scrollState.current.mouseX * 0.3;
    const y = 0.35 + Math.cos(p * Math.PI * 2) * 0.28 - scrollState.current.mouseY * 0.2;
    const z = 5.95 - zoomIn + (p > 0.82 ? (p - 0.82) * 3.0 : 0);

    targetPos.set(x, y, z);
    targetLook.set(0, 0, 0);

    state.camera.position.lerp(targetPos, dt * 3.6);
    state.camera.lookAt(targetLook);
  });

  return null;
}

class WebGLErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="webgl-fallback">
          <img src="/assets/devaa-hd/banner-all-hd.jpg" alt="Devaa Industries wire coils" />
        </div>
      );
    }
    return this.props.children;
  }
}

export function SceneManager({ scrollState, darkMode = false, onSelectFinish }: SceneManagerProps) {
  const [webglOk, setWebglOk] = useState(true);
  const labelRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      if (!gl) setWebglOk(false);
    } catch {
      setWebglOk(false);
    }
  }, []);

  if (!webglOk) {
    return (
      <div className="webgl-fallback">
        <img src="/assets/devaa-hd/banner-all-hd.jpg" alt="Devaa Industries wire coils" />
      </div>
    );
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.setPointerCapture?.(e.pointerId);
    const st = scrollState.current;
    st.isDragging = true;
    st.dragVelX = 0;
    st.dragVelY = 0;
    el.dataset.lastX = String(e.clientX);
    el.dataset.lastY = String(e.clientY);
    el.style.cursor = "grabbing";
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const st = scrollState.current;
    if (!st.isDragging) return;
    const lastX = Number(el.dataset.lastX ?? e.clientX);
    const lastY = Number(el.dataset.lastY ?? e.clientY);
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    el.dataset.lastX = String(e.clientX);
    el.dataset.lastY = String(e.clientY);
    st.dragRotY = (st.dragRotY ?? 0) + dx * 0.012;
    st.dragRotX = THREE.MathUtils.clamp((st.dragRotX ?? 0) + dy * 0.008, -0.95, 0.95);
    st.dragVelY = dx * 0.003;
    st.dragVelX = dy * 0.002;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.releasePointerCapture?.(e.pointerId);
    scrollState.current.isDragging = false;
    el.style.cursor = "grab";
  };

  return (
    <WebGLErrorBoundary>
      <div
        className="persistent-canvas-wrap"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ cursor: "grab", touchAction: "pan-y", pointerEvents: "auto" }}
        aria-label="Interactive 3D wire bundle — drag or touch to rotate"
      >
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [0, 0.35, 5.95], fov: 42, near: 0.1, far: 60 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <fog attach="fog" args={[darkMode ? "#17191c" : "#f5f6f7", 11, 28]} />

          <ambientLight intensity={darkMode ? 0.45 : 0.72} color="#ffffff" />
          <hemisphereLight
            args={darkMode ? ["#dbeafe", "#1e293b", 0.55] : ["#ffffff", "#cbd5e1", 0.85]}
          />
          <spotLight
            position={[6, 8, 7]}
            angle={0.48}
            penumbra={0.85}
            intensity={darkMode ? 3.2 : 2.8}
            color="#ffffff"
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <pointLight position={[-6, 3, 5]} intensity={darkMode ? 1.8 : 1.0} color="#008cc2" />
          <pointLight position={[4, -2.5, 4]} intensity={0.95} color="#c8a84e" />

          <ProceduralEnvironment />
          <CameraController scrollState={scrollState} />
          <ParticleSystem scrollState={scrollState} />
          <WireCoil scrollState={scrollState} labelRefs={labelRefs} />
        </Canvas>

        <div className="hero-3d-labels" aria-label="Wire product names">
          {HERO_BUNDLE_LABELS.map((item, idx) => (
            <button
              key={item.id}
              ref={(el) => {
                labelRefs.current[idx] = el;
              }}
              type="button"
              className={`hero-3d-label ${item.placement === "top" ? "is-top" : "is-bottom"} ${darkMode ? "is-dark" : ""}`}
              style={{ opacity: 0 }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => {
                if (!onSelectFinish) return;
                const next = scrollState.current.overrideFinish === item.id ? "auto" : item.id;
                onSelectFinish(next);
              }}
            >
              <svg
                className="hero-3d-label-arrow"
                width="12"
                height="24"
                viewBox="0 0 12 24"
                fill="none"
                aria-hidden="true"
              >
                <line x1="6" y1="24" x2="6" y2="2" stroke="currentColor" strokeWidth="1.4" />
                <polyline points="2,6.5 6,2 10,6.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" />
                <circle cx="6" cy="2" r="1.5" fill={item.swatch} />
              </svg>
              <span className="hero-3d-label-text">
                <strong>{item.name}</strong>
                <span className="hero-3d-label-sub">{item.sub}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </WebGLErrorBoundary>
  );
}
