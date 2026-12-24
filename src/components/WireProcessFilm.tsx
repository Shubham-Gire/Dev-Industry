import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./WireProcessFilm.css";

gsap.registerPlugin(ScrollTrigger);

interface StageInfo {
  num: string;
  id: string;
  title: string;
  shortTag: string;
  meta: string;
  desc: string;
}

const STAGES: StageInfo[] = [
  {
    num: "01",
    id: "step-01",
    title: "Raw Material Preparation",
    shortTag: "5.5 mm Rod",
    meta: "Low Carbon Wire Rod · Reputed Steel Mills",
    desc: "Every coil starts as Low Carbon 5.5 mm Wire Rod procured from reputed steel mills. Cyan and white particle simulation illustrates material condensation into raw mill-scale rod stock."
  },
  {
    num: "02",
    id: "step-02",
    title: "SLM Wire Drawing",
    shortTag: "6 Lines",
    meta: "6 SLM Drawing Lines · 6 mm to 1.3 mm",
    desc: "Raw rod is drawn sequentially through precision carbide drawing dies and capstans across six SLM lines, progressively refining wire diameter with controlled surface smoothness."
  },
  {
    num: "03",
    id: "step-03",
    title: "Bell-Type Annealing",
    shortTag: "2 Furnaces",
    meta: "2 Bell-Type Annealing Furnaces",
    desc: "Drawn steel undergoes controlled thermal treatment in bell-type annealing furnaces to relieve internal stress and achieve uniform ductility for high-speed box stitching."
  },
  {
    num: "04",
    id: "step-04",
    title: "Hot-Dip Galvanizing",
    shortTag: "100 ft Plant",
    meta: "Twin 100 ft Continuous Galvanizing Plants",
    desc: "Continuous zinc coating through twin 100 ft hot-dip galvanizing plants bonds a corrosion-resistant silver metallic layer using trusted zinc metal and plating chemicals."
  },
  {
    num: "05",
    id: "step-05",
    title: "Precision Wire Flattening",
    shortTag: "4 Mills",
    meta: "4 In-House Flattening Mills",
    desc: "Upper and lower mirrored flattening rollers compress round coated wire into a uniform rectangular flat profile engineered for clean feeding and tight flap clinching."
  },
  {
    num: "06",
    id: "step-06",
    title: "Electronic Re-Coiling & Lab",
    shortTag: "Net Weight",
    meta: "Electronic Weight Check · Testing Lab",
    desc: "Finished flat wire is precision-wound while each coil’s weight is maintained electronically for accurate net weight, backed by in-house laboratory inspection."
  },
  {
    num: "07",
    id: "step-07",
    title: "Finished Wire Range & Packing",
    shortTag: "Moisture-Proof",
    meta: "100 gsm Poly · Poly Paper · 3-Layer / Carton",
    desc: "Copper-cladded (CCMS), brass-plated (NTBC), and hot-dip galvanized (HDGI) coils are sealed with a 100 gsm poly bag, poly coated paper, and outer three-layer poly bag or carton box."
  }
];

const PARTICLE_COUNT = 12000;
const DUST_COUNT = 750;
const SPARK_COUNT = 900;

export function WireProcessFilm() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinWrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const dimRefs = useRef<Array<HTMLDivElement | null>>([]);
  const pinTriggerRef = useRef<ScrollTrigger | null>(null);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const host = canvasHostRef.current;
    const pinWrap = pinWrapRef.current;
    const track = trackRef.current;
    const section = sectionRef.current;
    if (!host || !pinWrap || !track || !section) return;

    const isDesktop = window.matchMedia("(min-width: 901px)").matches;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isDesktop) return;

    // ------------------------------------------------------------------
    // 1. THREE.JS RENDERER, BLOOM COMPOSER, STUDIO ENVIRONMENT & CAMERA
    // ------------------------------------------------------------------
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.setClearColor(0x17191c, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x17191c, 12, 30);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 1.15;

    const camera = new THREE.PerspectiveCamera(
      42,
      host.clientWidth / Math.max(1, host.clientHeight),
      0.1,
      60
    );
    camera.position.set(0, 0.45, 9.2);

    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, host.clientWidth), Math.max(1, host.clientHeight)),
      0.34,
      0.5,
      0.92
    );
    const outputPass = new OutputPass();
    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);

    // Shift frustum slightly right & down so the 3D scene sits centered in the right 55% column
    const applyViewOffset = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      camera.aspect = w / h;
      camera.setViewOffset(w, h, -w * 0.19, -h * 0.06, w, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
      bloomPass.resolution.set(w, h);
    };
    applyViewOffset();

    // Lighting — dark steel enclosure + brand electric-blue rim + ember red furnace glow
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(5, 7, 8);
    scene.add(keyLight);

    const fillLight = new THREE.HemisphereLight(0xdbeafe, 0x1e242b, 0.65);
    scene.add(fillLight);

    const rimBlue = new THREE.PointLight(0x008cc2, 20, 22);
    rimBlue.position.set(-4.5, 2.5, 5);
    scene.add(rimBlue);

    const accentRed = new THREE.PointLight(0xd42427, 0, 14);
    accentRed.position.set(0, 0.6, 2.6);
    scene.add(accentRed);

    const sparkLight = new THREE.PointLight(0xff6b35, 0, 10);
    scene.add(sparkLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Track unique geometries & materials for leak-free disposal (React StrictMode safe)
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    // Subtle dark architectural floor grid for spatial grounding
    const floorGrid = new THREE.GridHelper(22, 22, 0x008cc2, 0x262d36);
    floorGrid.position.y = -2.2;
    const gridMats = Array.isArray(floorGrid.material) ? floorGrid.material : [floorGrid.material];
    gridMats.forEach((gm) => {
      gm.transparent = true;
      gm.opacity = 0.22;
      trackMat(gm);
    });
    trackGeo(floorGrid.geometry);
    rootGroup.add(floorGrid);

    // ------------------------------------------------------------------
    // 2. SHARED PBR MATERIALS
    // ------------------------------------------------------------------
    const matRawRod = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b424c,
        metalness: 0.78,
        roughness: 0.56,
        emissive: 0xd42427,
        emissiveIntensity: 0
      })
    );
    const matGalv = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xd1d7dd,
        metalness: 0.96,
        roughness: 0.16,
        clearcoat: 0.5,
        clearcoatRoughness: 0.12
      })
    );
    const matBrass = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xc8a84e,
        metalness: 0.95,
        roughness: 0.16,
        clearcoat: 0.45
      })
    );
    const matCopper = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xb86b43,
        metalness: 0.95,
        roughness: 0.17,
        clearcoat: 0.45
      })
    );
    const matMachine = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x252c35,
        metalness: 0.85,
        roughness: 0.36
      })
    );
    const matChrome = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.98,
        roughness: 0.1
      })
    );
    const matFurnaceShell = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x301718,
        emissive: 0xd42427,
        emissiveIntensity: 0.42,
        metalness: 0.5,
        roughness: 0.5,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide
      })
    );
    const matFurnaceCoil = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xff5a3d,
        emissive: 0xd42427,
        emissiveIntensity: 2.6,
        metalness: 0.25,
        roughness: 0.35
      })
    );
    const matBathGlow = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x008cc2,
        emissive: 0x008cc2,
        emissiveIntensity: 1.65,
        metalness: 0.4,
        roughness: 0.15,
        transparent: true,
        opacity: 0.82
      })
    );
    const matScaleLed = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x4dbbe6,
        emissive: 0x008cc2,
        emissiveIntensity: 2.0,
        roughness: 0.2
      })
    );
    const matRuby = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd42427,
        emissive: 0xd42427,
        emissiveIntensity: 2.0,
        roughness: 0.1,
        metalness: 0.15
      })
    );

    // ------------------------------------------------------------------
    // 3. PARTICLE CONDENSATION CLOUD (12,000 THREE.Points — Cyan & White)
    // ------------------------------------------------------------------
    const pStart = new Float32Array(PARTICLE_COUNT * 3);
    const pTarget = new Float32Array(PARTICLE_COUNT * 3);
    const pColor = new Float32Array(PARTICLE_COUNT * 3);
    const cCyan = new THREE.Color(0x008cc2);
    const cWhite = new THREE.Color(0xffffff);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const ang = Math.random() * Math.PI * 2;
      const majorR = 1.42 + (Math.random() - 0.5) * 0.4;
      const zOff = (Math.random() - 0.5) * 1.1;
      pTarget[i * 3] = Math.cos(ang) * majorR;
      pTarget[i * 3 + 1] = Math.sin(ang) * majorR;
      pTarget[i * 3 + 2] = zOff;

      const sr = 2.6 + Math.random() * 4.2;
      const sang = ang + (Math.random() - 0.5) * 1.9;
      pStart[i * 3] = Math.cos(sang) * sr;
      pStart[i * 3 + 1] = Math.sin(sang) * sr * 0.76;
      pStart[i * 3 + 2] = (Math.random() - 0.5) * 5.0;

      const mixCol = cCyan.clone().lerp(cWhite, Math.random() * 0.65);
      pColor[i * 3] = mixCol.r;
      pColor[i * 3 + 1] = mixCol.g;
      pColor[i * 3 + 2] = mixCol.b;
    }

    const cloudGeo = trackGeo(new THREE.BufferGeometry());
    cloudGeo.setAttribute("position", new THREE.BufferAttribute(pTarget, 3));
    cloudGeo.setAttribute("aStart", new THREE.BufferAttribute(pStart, 3));
    cloudGeo.setAttribute("aColor", new THREE.BufferAttribute(pColor, 3));

    const cloudUniforms = {
      uForm: { value: 0 },
      uAlpha: { value: 1 },
      uTime: { value: 0 }
    };

    const cloudMat = trackMat(
      new THREE.ShaderMaterial({
        uniforms: cloudUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          attribute vec3 aStart;
          attribute vec3 aColor;
          uniform float uForm;
          uniform float uTime;
          varying vec3 vColor;
          void main() {
            vColor = aColor;
            float t = clamp(uForm, 0.0, 1.0);
            float ease = t * t * (3.0 - 2.0 * t);
            vec3 pos = mix(aStart, position, ease);
            float swirl = (1.0 - ease) * 0.55;
            pos.x += sin(uTime + position.z * 3.0) * swirl * 0.35;
            pos.y += cos(uTime * 0.9 + position.y * 2.0) * swirl * 0.28;
            vec4 mv = modelViewMatrix * vec4(pos, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = mix(19.0, 10.5, ease) / max(1.0, -mv.z);
          }
        `,
        fragmentShader: `
          uniform float uAlpha;
          varying vec3 vColor;
          void main() {
            float d = length(gl_PointCoord - vec2(0.5));
            if (d > 0.5) discard;
            float glow = pow(1.0 - d * 2.0, 2.0);
            gl_FragColor = vec4(vColor, glow * uAlpha * 0.85);
          }
        `
      })
    );
    const cloudPoints = new THREE.Points(cloudGeo, cloudMat);
    rootGroup.add(cloudPoints);

    // Ambient floating dust (750 particles)
    const dustPos = new Float32Array(DUST_COUNT * 3);
    for (let i = 0; i < DUST_COUNT; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 16;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 9;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 1;
    }
    const dustGeo = trackGeo(new THREE.BufferGeometry());
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = trackMat(
      new THREE.PointsMaterial({
        color: 0xaad4ec,
        size: 0.03,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Ring-buffered glowing circular sparks (white-hot -> amber -> brand red #d42427)
    const sparkPos = new Float32Array(SPARK_COUNT * 3);
    const sparkVel = new Float32Array(SPARK_COUNT * 3);
    const sparkLife = new Float32Array(SPARK_COUNT);
    const sparkMaxLife = new Float32Array(SPARK_COUNT);
    const sparkNormLife = new Float32Array(SPARK_COUNT);
    for (let i = 0; i < SPARK_COUNT; i++) {
      sparkPos[i * 3 + 1] = -999;
      sparkLife[i] = 0;
      sparkMaxLife[i] = 1;
      sparkNormLife[i] = 0;
    }
    const sparkGeo = trackGeo(new THREE.BufferGeometry());
    sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
    sparkGeo.setAttribute("aLife", new THREE.BufferAttribute(sparkNormLife, 1));
    const sparkMat = trackMat(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          attribute float aLife;
          varying float vLife;
          void main() {
            vLife = aLife;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = mix(10.0, 26.0, aLife) / max(1.0, -mv.z);
          }
        `,
        fragmentShader: `
          varying float vLife;
          void main() {
            if (vLife <= 0.01) discard;
            float d = length(gl_PointCoord - vec2(0.5));
            if (d > 0.5) discard;
            float core = pow(1.0 - d * 2.0, 2.2);
            vec3 hot = vec3(1.0, 0.96, 0.88);
            vec3 cool = vec3(0.83, 0.14, 0.15);
            vec3 col = mix(cool, hot, vLife);
            gl_FragColor = vec4(col * 1.4, core * vLife);
          }
        `
      })
    );
    const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
    rootGroup.add(sparkPoints);

    let sparkCursor = 0;
    const emitSparks = (origin: THREE.Vector3, count: number, spread = 2.6) => {
      for (let k = 0; k < count; k++) {
        const i = sparkCursor % SPARK_COUNT;
        sparkCursor++;
        sparkPos[i * 3] = origin.x + (Math.random() - 0.5) * 0.12;
        sparkPos[i * 3 + 1] = origin.y + (Math.random() - 0.5) * 0.12;
        sparkPos[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 0.12;
        sparkVel[i * 3] = (Math.random() - 0.35) * spread;
        sparkVel[i * 3 + 1] = (Math.random() + 0.15) * spread * 0.85;
        sparkVel[i * 3 + 2] = (Math.random() - 0.5) * spread;
        const life = 0.45 + Math.random() * 0.45;
        sparkLife[i] = life;
        sparkMaxLife[i] = life;
        sparkNormLife[i] = 1;
      }
    };

    // ------------------------------------------------------------------
    // 4. PROCEDURAL 3D WIRE & MACHINERY GROUPS (ALL 7 STAGES)
    // ------------------------------------------------------------------
    const makeCoilMesh = (
      mat: THREE.Material,
      radius: number,
      tube: number,
      rings: number,
      depth: number
    ) => {
      const grp = new THREE.Group();
      const geo = trackGeo(new THREE.TorusGeometry(radius, tube, 12, 60));
      for (let r = 0; r < rings; r++) {
        const z = (r / (rings - 1) - 0.5) * depth;
        const m = new THREE.Mesh(geo, mat);
        m.position.z = z;
        grp.add(m);
      }
      return grp;
    };

    // Main central morphing coil (Stage 01 raw -> Stage 03 glowing -> Stage 06 galvanized)
    const primaryCoil = makeCoilMesh(matRawRod, 1.38, 0.055, 16, 1.05);
    const primaryCoilMeshes: THREE.Mesh[] = [];
    primaryCoil.traverse((child) => {
      if (child instanceof THREE.Mesh) primaryCoilMeshes.push(child);
    });
    let coilIsGalv = false;
    rootGroup.add(primaryCoil);

    // Stage 02: SLM Wire Drawing dies + capstans + moving wire beads
    const drawGroup = new THREE.Group();
    const capGeo = trackGeo(new THREE.CylinderGeometry(0.46, 0.46, 0.62, 32));
    const dieGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.22, 0.26, 24).rotateZ(Math.PI / 2));
    const capstans: THREE.Mesh[] = [];
    [-1.4, 0, 1.4].forEach((x, idx) => {
      const cap = new THREE.Mesh(capGeo, matMachine);
      cap.position.set(x, idx % 2 === 0 ? -0.56 : 0.56, 0);
      cap.rotation.x = Math.PI / 2;
      drawGroup.add(cap);
      capstans.push(cap);

      const die = new THREE.Mesh(dieGeo, matChrome);
      die.position.set(x + 0.7, 0, 0);
      drawGroup.add(die);
    });
    const drawnStrand = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.055, 0.028, 5.4, 16).rotateZ(Math.PI / 2)),
      matChrome
    );
    drawGroup.add(drawnStrand);
    const drawFlowBeads: THREE.Mesh[] = [];
    const beadGeo = trackGeo(new THREE.SphereGeometry(0.055, 10, 10));
    for (let i = 0; i < 6; i++) {
      const bead = new THREE.Mesh(beadGeo, matScaleLed);
      drawGroup.add(bead);
      drawFlowBeads.push(bead);
    }
    rootGroup.add(drawGroup);

    // Stage 03: Bell-Type Annealing glowing furnace dome + radiant rings
    const annealGroup = new THREE.Group();
    const bellShell = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.78, 1.78, 2.0, 36, 1, true)),
      matFurnaceShell
    );
    bellShell.rotation.x = Math.PI / 2;
    annealGroup.add(bellShell);
    const heaterGeo = trackGeo(new THREE.TorusGeometry(1.72, 0.042, 10, 48));
    [-0.6, 0, 0.6].forEach((z) => {
      const heater = new THREE.Mesh(heaterGeo, matFurnaceCoil);
      heater.position.z = z;
      annealGroup.add(heater);
    });
    rootGroup.add(annealGroup);

    // Stage 04: 100 ft Hot-Dip Galvanizing zinc bath + entry/exit guide rollers
    const galvGroup = new THREE.Group();
    const bathTrough = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.2, 0.9, 1.85)), matMachine);
    bathTrough.position.y = -0.82;
    galvGroup.add(bathTrough);
    const moltenZinc = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.94, 0.14, 1.58)), matBathGlow);
    moltenZinc.position.y = -0.34;
    galvGroup.add(moltenZinc);
    const guideRollerGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 0.85, 24).rotateX(Math.PI / 2));
    const galvRollers: THREE.Mesh[] = [];
    [-2.05, 0, 2.05].forEach((x, idx) => {
      const gr = new THREE.Mesh(guideRollerGeo, matChrome);
      gr.position.set(x, idx === 1 ? -0.18 : 0.26, 0);
      galvGroup.add(gr);
      galvRollers.push(gr);
    });
    const galvWire = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 5.6, 16).rotateZ(Math.PI / 2)),
      matGalv
    );
    galvWire.position.y = -0.02;
    galvGroup.add(galvWire);
    rootGroup.add(galvGroup);

    // Stage 05: Precision Flattening Mill housing + mirrored chrome rollers + round-to-flat transition
    const flatGroup = new THREE.Group();
    const rollerGeo = trackGeo(new THREE.CylinderGeometry(0.68, 0.68, 1.32, 36).rotateX(Math.PI / 2));
    const topRoller = new THREE.Mesh(rollerGeo, matChrome);
    topRoller.position.y = 0.72;
    const botRoller = new THREE.Mesh(rollerGeo, matChrome);
    botRoller.position.y = -0.72;
    const housingGeo = trackGeo(new THREE.BoxGeometry(0.32, 2.8, 1.55));
    const leftPost = new THREE.Mesh(housingGeo, matMachine);
    leftPost.position.set(-0.88, 0, 0);
    const rightPost = new THREE.Mesh(housingGeo, matMachine);
    rightPost.position.set(0.88, 0, 0);
    // Entering round wire (left) and exiting flat rectangular ribbon (right)
    const roundIn = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 2.7, 14).rotateZ(Math.PI / 2)),
      matGalv
    );
    roundIn.position.x = -1.35;
    const flatOut = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.7, 0.036, 0.26)), matGalv);
    flatOut.position.x = 1.35;
    flatGroup.add(topRoller, botRoller, leftPost, rightPost, roundIn, flatOut);
    rootGroup.add(flatGroup);

    // Stage 06: Electronic Net-Weight Platform + Scanning Ruby Inspection Probe
    const probeGroup = new THREE.Group();
    const probeShaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 1.75, 16)), matChrome);
    probeShaft.position.y = 1.95;
    const probeHolder = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.12, 0.65, 20)), matMachine);
    probeHolder.position.y = 2.95;
    const probeTip = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 20, 20)), matRuby);
    probeTip.position.y = 1.05;
    probeGroup.add(probeShaft, probeHolder, probeTip);
    rootGroup.add(probeGroup);

    const scaleGroup = new THREE.Group();
    const scaleBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.5, 0.22, 1.85)), matMachine);
    scaleBase.position.y = -1.78;
    const scaleStrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.06, 0.06)), matScaleLed);
    scaleStrip.position.set(0, -1.76, 0.94);
    scaleGroup.add(scaleBase, scaleStrip);
    rootGroup.add(scaleGroup);

    // Stage 07: Finished Trio (Copper, Brass, Silver coils)
    const trioGroup = new THREE.Group();
    const trioCopper = makeCoilMesh(matCopper, 0.92, 0.042, 14, 0.72);
    trioCopper.position.set(-1.95, 0, -0.35);
    trioCopper.rotation.set(0.18, 0.45, 0);
    const trioBrass = makeCoilMesh(matBrass, 0.96, 0.042, 14, 0.72);
    trioBrass.position.set(0, 0.12, 0.22);
    trioBrass.rotation.set(0.16, -0.25, 0);
    const trioGalv = makeCoilMesh(matGalv, 0.92, 0.042, 14, 0.72);
    trioGalv.position.set(1.95, 0, -0.35);
    trioGalv.rotation.set(0.18, -0.5, 0);
    trioGroup.add(trioCopper, trioBrass, trioGalv);
    rootGroup.add(trioGroup);

    // ------------------------------------------------------------------
    // 5. SCROLL-DRIVEN CHOREOGRAPHY (GSAP ScrollTrigger 700vw PIN)
    // ------------------------------------------------------------------
    const stateObj = { progress: 0, form: 0 };

    const pinST = ScrollTrigger.create({
      trigger: pinWrap,
      start: "top top",
      end: () => `+=${Math.max(4200, track.scrollWidth - window.innerWidth)}`,
      pin: true,
      scrub: prefersReduced ? false : 1,
      invalidateOnRefresh: true,
      animation: gsap.to(track, {
        x: () => -(track.scrollWidth - window.innerWidth),
        ease: "none"
      }),
      onUpdate: (self) => {
        stateObj.progress = self.progress;
        const stepIdx = Math.min(6, Math.max(0, Math.round(self.progress * 6)));
        setActiveStep(stepIdx);
      }
    });
    pinTriggerRef.current = pinST;

    const entryST = ScrollTrigger.create({
      trigger: section,
      start: "top 85%",
      end: "top 10%",
      scrub: 1,
      onUpdate: (self) => {
        stateObj.form = self.progress;
      }
    });

    const onResize = () => {
      applyViewOffset();
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", onResize);

    const windowWeight = (p: number, center: number, halfWidth: number) => {
      const d = Math.abs(p - center);
      if (d >= halfWidth) return 0;
      const x = 1 - d / halfWidth;
      return x * x * (3 - 2 * x);
    };

    const projectCallout = (el: HTMLDivElement | null, world: THREE.Vector3, alpha: number) => {
      if (!el) return;
      if (alpha < 0.05) {
        el.style.opacity = "0";
        return;
      }
      const v = world.clone().project(camera);
      const sx = (v.x * 0.5 + 0.5) * host.clientWidth;
      const sy = (-v.y * 0.5 + 0.5) * host.clientHeight;
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      el.style.opacity = alpha.toFixed(2);
    };

    // ------------------------------------------------------------------
    // 6. MAIN RENDER LOOP
    // ------------------------------------------------------------------
    const clock = new THREE.Clock();
    let rafId = 0;

    const renderLoop = () => {
      rafId = window.requestAnimationFrame(renderLoop);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const p = stateObj.progress;

      const w1 = windowWeight(p, 0 / 6, 0.17);
      const w2 = windowWeight(p, 1 / 6, 0.17);
      const w3 = windowWeight(p, 2 / 6, 0.17);
      const w4 = windowWeight(p, 3 / 6, 0.17);
      const w5 = windowWeight(p, 4 / 6, 0.17);
      const w6 = windowWeight(p, 5 / 6, 0.17);
      const w7 = windowWeight(p, 6 / 6, 0.18);

      // Particle condensation cloud dominates entry -> dissolves as solid coil emerges
      const entryForm = Math.max(stateObj.form, p > 0.01 ? 1 : 0);
      cloudUniforms.uTime.value = t;
      cloudUniforms.uForm.value = entryForm;
      cloudUniforms.uAlpha.value =
        Math.max(0, 1 - Math.max(0, p * 5.2 - 0.18)) * 0.95 + w1 * 0.3 * (1 - entryForm * 0.5);
      cloudPoints.visible = cloudUniforms.uAlpha.value > 0.02;
      cloudPoints.rotation.y = t * 0.15;

      // Primary coil visibility & one-time material swap (raw dark -> heated -> galvanized silver)
      const coilW = Math.max(w1 * Math.max(0.28, entryForm), w3, w6);
      primaryCoil.visible = coilW > 0.02;
      primaryCoil.scale.setScalar(0.85 + coilW * 0.15);
      primaryCoil.rotation.y = t * 0.32 + p * 3.0;
      primaryCoil.rotation.x = 0.2 + Math.sin(t * 0.5) * 0.08;

      const wantGalv = w6 > 0.35;
      if (wantGalv !== coilIsGalv) {
        coilIsGalv = wantGalv;
        const nextMat = wantGalv ? matGalv : matRawRod;
        for (let i = 0; i < primaryCoilMeshes.length; i++) {
          primaryCoilMeshes[i].material = nextMat;
        }
      }

      // Ember-red heat glow during Stage 03 Bell-Type Annealing
      matRawRod.emissiveIntensity = w3 * 1.55;
      accentRed.intensity = w3 * 24;

      // Stage 02: SLM drawing + moving flow pulses + sparks
      drawGroup.visible = w2 > 0.02;
      drawGroup.scale.setScalar(0.75 + w2 * 0.25);
      drawGroup.rotation.y = Math.sin(t * 0.35) * 0.14;
      capstans.forEach((cap, idx) => {
        cap.rotation.y = t * (idx % 2 === 0 ? 2.4 : -2.4);
      });
      drawFlowBeads.forEach((bead, idx) => {
        const u = ((t * 0.55 + idx / drawFlowBeads.length) % 1) - 0.5;
        bead.position.set(u * 5.2, 0, 0);
      });
      if (w2 > 0.45 && Math.random() < 0.72) {
        emitSparks(new THREE.Vector3(-0.7 + Math.random() * 1.4, 0, 0.2), 4, 2.2);
      }

      // Stage 03: Bell-type furnace descends smoothly
      annealGroup.visible = w3 > 0.02;
      annealGroup.position.y = (1 - w3) * 2.2;
      annealGroup.rotation.z = t * 0.18;

      // Stage 04: Hot-dip galvanizing zinc bath + rotating guide rollers
      galvGroup.visible = w4 > 0.02;
      galvGroup.scale.setScalar(0.8 + w4 * 0.2);
      galvGroup.rotation.x = 0.16;
      galvGroup.rotation.y = -0.18 + Math.sin(t * 0.4) * 0.08;
      galvRollers.forEach((gr) => {
        gr.rotation.z -= dt * 2.4;
      });
      matBathGlow.emissiveIntensity = 1.35 + Math.sin(t * 3.0) * 0.3;

      // Stage 05: Flattening rollers + sparks
      flatGroup.visible = w5 > 0.02;
      flatGroup.scale.setScalar(0.8 + w5 * 0.2);
      flatGroup.rotation.y = -0.25 + Math.sin(t * 0.4) * 0.08;
      topRoller.rotation.z -= dt * 3.2;
      botRoller.rotation.z += dt * 3.2;
      if (w5 > 0.45 && Math.random() < 0.85) {
        emitSparks(new THREE.Vector3(0, 0, 0.35), 5, 2.9);
      }

      // Stage 06: Electronic scale platform + scanning ruby probe
      scaleGroup.visible = w6 > 0.02;
      scaleGroup.position.y = -(1 - w6) * 0.8;
      probeGroup.visible = w6 > 0.02;
      probeGroup.position.x = Math.sin(t * 1.1) * 0.35;
      probeGroup.position.y = (1 - w6) * 1.9 + 0.32 + Math.sin(t * 2.2) * 0.06;

      // Stage 07: Finished Trio pulls forward cleanly
      trioGroup.visible = w7 > 0.02;
      trioGroup.scale.setScalar(0.75 + w7 * 0.28);
      trioCopper.rotation.y = 0.45 + t * 0.24;
      trioBrass.rotation.y = -0.25 - t * 0.22;
      trioGalv.rotation.y = -0.5 + t * 0.24;

      // Fade bloom down slightly on Stage 07 for razor-sharp metallic edges
      bloomPass.strength = 0.34 * (1 - w7 * 0.55);

      // Spark physics integration
      let activeSparkCount = 0;
      for (let i = 0; i < SPARK_COUNT; i++) {
        if (sparkLife[i] <= 0) {
          sparkNormLife[i] = 0;
          continue;
        }
        sparkLife[i] -= dt;
        if (sparkLife[i] <= 0) {
          sparkPos[i * 3 + 1] = -999;
          sparkNormLife[i] = 0;
          continue;
        }
        activeSparkCount++;
        sparkNormLife[i] = sparkLife[i] / sparkMaxLife[i];
        sparkVel[i * 3 + 1] -= 6.4 * dt;
        sparkPos[i * 3] += sparkVel[i * 3] * dt;
        sparkPos[i * 3 + 1] += sparkVel[i * 3 + 1] * dt;
        sparkPos[i * 3 + 2] += sparkVel[i * 3 + 2] * dt;
      }
      sparkGeo.attributes.position.needsUpdate = true;
      sparkGeo.attributes.aLife.needsUpdate = true;
      sparkLight.intensity = activeSparkCount > 4 ? 12 : 0;

      // Ambient dust gentle drift
      dustPoints.rotation.y = t * 0.02;

      // Gentle camera pull-back for Stage 07 Trio reveal
      const targetCamZ = 8.9 + w7 * 1.15;
      camera.position.z += (targetCamZ - camera.position.z) * 0.08;
      camera.lookAt(0, 0, 0);

      // Update 3D-projected callout labels for Stage 06 & Stage 07
      projectCallout(dimRefs.current[0], new THREE.Vector3(0.42, 1.38, 0.2), w6);
      projectCallout(dimRefs.current[1], new THREE.Vector3(1.2, -1.55, 0.35), w6);
      projectCallout(dimRefs.current[2], new THREE.Vector3(-2.1, -1.25, 0), w7);
      projectCallout(dimRefs.current[3], new THREE.Vector3(0.0, 1.35, 0.3), w7);
      projectCallout(dimRefs.current[4], new THREE.Vector3(1.85, -1.25, 0), w7);

      composer.render();
    };
    renderLoop();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      pinST.kill();
      entryST.kill();
      pinTriggerRef.current = null;

      scene.environment = null;
      envRT.dispose();
      roomEnv.dispose();
      pmrem.dispose();
      composer.dispose();
      bloomPass.dispose();

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  const jumpToStage = (idx: number) => {
    const st = pinTriggerRef.current;
    if (st) {
      const targetScroll = st.start + (st.end - st.start) * (idx / (STAGES.length - 1));
      window.scrollTo({ top: targetScroll, behavior: "smooth" });
      return;
    }
    document.getElementById(STAGES[idx].id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="wpf-section" id="process" ref={sectionRef}>
      {/* Intro & Clickable 01–07 Index */}
      <div className="wpf-intro">
        <div className="container wpf-intro-grid">
          <div>
            <span className="wpf-eyebrow">MANUFACTURING</span>
            <h2 className="wpf-intro-title">
              HOW WE CREATE <span>CONSISTENCY.</span>
            </h2>
            <p className="wpf-intro-tech">
              Three.js WebGL · 12,000-Particle Condensation · UnrealBloom · GSAP ScrollTrigger
            </p>
          </div>

          <div className="wpf-route">
            <p className="wpf-route-lead">
              7 integrated stages transform 5.5 mm low carbon wire rod into electronically weighed,
              moisture-proof stitching wire coils. Scroll through each stage below—or click any
              step to jump directly.
            </p>
            <ol className="wpf-route-list">
              {STAGES.map((st, idx) => (
                <li key={st.id}>
                  <button
                    type="button"
                    className="wpf-route-btn"
                    onClick={() => jumpToStage(idx)}
                  >
                    <span className="wpf-route-num">{st.num}</span>
                    <span className="wpf-route-name">{st.title}</span>
                    <span className="wpf-route-tag">{st.shortTag}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* Pinned 700vw Horizontal Track + Persistent Three.js Particle Scene */}
      <div className="wpf-pin-wrap" ref={pinWrapRef}>
        <div className="wpf-canvas-wrap" ref={canvasHostRef} aria-hidden="true" />

        {/* 3D-Projected Callout Annotations (Stage 06 & 07) */}
        <div className="wpf-dims-overlay" aria-hidden="true">
          <div className="wpf-dim-tag" ref={(el) => { dimRefs.current[0] = el; }}>
            <span className="wpf-dim-dot" />
            <span className="wpf-dim-line" />
            <span>IN-HOUSE LAB CHECK</span>
          </div>
          <div className="wpf-dim-tag" ref={(el) => { dimRefs.current[1] = el; }}>
            <span className="wpf-dim-dot" />
            <span className="wpf-dim-line" />
            <span>ELECTRONIC NET WEIGHT</span>
          </div>
          <div className="wpf-dim-tag" ref={(el) => { dimRefs.current[2] = el; }}>
            <span className="wpf-dim-dot" />
            <span className="wpf-dim-line" />
            <span>CCMS COPPER</span>
          </div>
          <div className="wpf-dim-tag" ref={(el) => { dimRefs.current[3] = el; }}>
            <span className="wpf-dim-dot" />
            <span className="wpf-dim-line" />
            <span>NTBC BRASS · 100 GSM PACK</span>
          </div>
          <div className="wpf-dim-tag" ref={(el) => { dimRefs.current[4] = el; }}>
            <span className="wpf-dim-dot" />
            <span className="wpf-dim-line" />
            <span>HDGI ZINC</span>
          </div>
        </div>

        <div className="wpf-track" ref={trackRef}>
          {STAGES.map((st) => (
            <div className="wpf-panel" id={st.id} key={st.id}>
              <div className="wpf-panel-copy">
                <span className="wpf-stage-idx">
                  {st.num} / 07 <i aria-hidden="true" />
                </span>
                <h3>{st.title}</h3>
                <p>{st.desc}</p>
                <span className="wpf-panel-meta">{st.meta}</span>
              </div>
              <div aria-hidden="true" />
            </div>
          ))}
        </div>

        <div className="wpf-hud-bar">
          <div className="wpf-hud-steps" role="tablist" aria-label="Jump to manufacturing stage">
            {STAGES.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={activeStep === idx}
                aria-label={`Stage ${st.num}: ${st.title}`}
                className={`wpf-hud-pip ${activeStep === idx ? "is-active" : ""}`}
                onClick={() => jumpToStage(idx)}
              />
            ))}
          </div>
          <span className="wpf-hud-status">
            STAGE <strong>{STAGES[activeStep].num} / 07</strong> · {STAGES[activeStep].shortTag}
          </span>
        </div>
      </div>
    </section>
  );
}
