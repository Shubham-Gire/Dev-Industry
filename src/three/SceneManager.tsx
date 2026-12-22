import { Component, type ReactNode, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { WireCoil, type ScrollState } from "./WireCoil";
import { WireStrands } from "./WireStrands";
import { ClayModels } from "./ClayModels";
import { ParticleSystem } from "./ParticleSystem";

interface SceneManagerProps {
  scrollState: React.MutableRefObject<ScrollState>;
}

function CameraController({ scrollState }: SceneManagerProps) {
  const targetPos = new THREE.Vector3();
  const targetLook = new THREE.Vector3();

  useFrame((state, delta) => {
    const p = scrollState.current.progress;
    const dt = Math.min(delta, 0.05);

    // Smooth scroll-linked camera choreography across the 6 scenes
    const zoomIn = Math.sin(Math.min(1, p * 2.2) * Math.PI) * 1.15;
    const x =
      Math.sin(p * Math.PI * 1.6) * 0.9 +
      scrollState.current.mouseX * 0.35;
    const y =
      0.35 +
      Math.cos(p * Math.PI * 2) * 0.35 -
      scrollState.current.mouseY * 0.25;
    const z = 5.95 - zoomIn + (p > 0.8 ? (p - 0.8) * 3.5 : 0);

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
          <img src="/assets/real-wire-coils-hd.jpg" alt="Devaa Industries wire coils" />
        </div>
      );
    }
    return this.props.children;
  }
}

export function SceneManager({ scrollState }: SceneManagerProps) {
  const [webglOk, setWebglOk] = useState(true);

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
        <img src="/assets/clay-hero-coil.jpg" alt="Devaa Industries wire coils" />
      </div>
    );
  }

  return (
    <WebGLErrorBoundary>
      <div className="persistent-canvas-wrap" aria-hidden="true">
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [0, 0.35, 5.95], fov: 42, near: 0.1, far: 60 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <fog attach="fog" args={["#e8eef4", 11, 28]} />

          {/* Bright High-Key Industrial Studio Lighting */}
          <ambientLight intensity={0.92} color="#f5f8fc" />
          <hemisphereLight args={["#ffffff", "#cbd5e1", 0.9]} />
          <spotLight
            position={[6, 8, 7]}
            angle={0.48}
            penumbra={0.85}
            intensity={2.8}
            color="#ffffff"
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <pointLight position={[-6, 3, 5]} intensity={1.1} color="#1d6fd6" />
          <pointLight position={[4, -2.5, 4]} intensity={0.9} color="#c99a4a" />

          <Environment resolution={256} frames={1}>
            <Lightformer form="rect" intensity={3.2} position={[0, 7, 5]} scale={[14, 6, 1]} color="#ffffff" />
            <Lightformer form="ring" intensity={2.2} position={[-6, 2, 3]} scale={9} color="#dbeafe" />
            <Lightformer form="rect" intensity={1.8} position={[6, 0, 3]} scale={[8, 6, 1]} color="#fef3c7" />
          </Environment>

          <CameraController scrollState={scrollState} />
          <ParticleSystem scrollState={scrollState} />
          <WireCoil scrollState={scrollState} />
          <WireStrands scrollState={scrollState} />
          <ClayModels scrollState={scrollState} />

          <ContactShadows
            position={[0, -2.15, 0]}
            opacity={0.28}
            scale={11}
            blur={2.6}
            far={5}
            color="#334155"
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
