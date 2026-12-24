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
    meta: "6 SLM Lines · Dry-Soap Die Boxes & Vertical Capstans",
    desc: "On a straight-line drawing machine, wire passes sequentially through tungsten-carbide die boxes, wrapping around upright water-cooled capstans and dancer arms to reduce from 6 mm down to 1.3 mm."
  },
  {
    num: "03",
    id: "step-03",
    title: "Bell-Type Annealing",
    shortTag: "2 Furnaces",
    meta: "Hearth Base · Inner Retort · Heated Bell Hood",
    desc: "Drawn coils stack stationary inside a sealed protective retort on a furnace hearth. The outer heated bell hood lowers cleanly over them to relieve work-hardening stress and restore ductility."
  },
  {
    num: "04",
    id: "step-04",
    title: "Hot-Dip Galvanizing",
    shortTag: "100 ft Plant",
    meta: "Sinker Roller · Molten Zinc Kettle · Wipe Tower",
    desc: "Parallel strands pass over an entry guide roller, dip beneath a submerged sinker roller inside the molten zinc bath, and exit vertically through wiping pads to lock in uniform silver rust protection."
  },
  {
    num: "05",
    id: "step-05",
    title: "Tandem Wire Flattening",
    shortTag: "4 Mills",
    meta: "Straightener · Dual Rolling Stands · Vertical Edgers",
    desc: "Round galvanized wire straightens, enters Stand 1 horizontal rolls, passes twin vertical side-edgers to keep edges straight and parallel, and finishes through Stand 2 as a mirror-bright flat ribbon."
  },
  {
    num: "06",
    id: "step-06",
    title: "Electronic Re-Coiling & Lab",
    shortTag: "Net Weight",
    meta: "Traverse Winder · Load-Cell Platform · Lab Probe",
    desc: "A traversing guide carriage layer-winds finished flat wire cleanly while each coil’s weight is maintained electronically for exact net weight, verified by in-house laboratory inspection."
  },
  {
    num: "07",
    id: "step-07",
    title: "Finished Wire & Packing",
    shortTag: "Moisture-Proof",
    meta: "100 gsm Poly · Poly Paper · 3-Layer / Carton",
    desc: "CCMS copper-cladded, NTBC brass-plated, and HDGI galvanized flat coils are strapped and sealed inside a 100 gsm poly bag, poly coated paper wrap, and outer three-layer poly bag or corrugated carton."
  }
];

const PARTICLE_COUNT = 12000;
const DUST_COUNT = 700;
const VAPOR_COUNT = 260;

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
    renderer.toneMappingExposure = 0.96;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x17191c, 13, 32);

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
    camera.position.set(0, 0.5, 9.4);

    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, host.clientWidth), Math.max(1, host.clientHeight)),
      0.32,
      0.48,
      0.92
    );
    const outputPass = new OutputPass();
    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);

    // Frame the 3D scene cleanly inside the right 55% column beside the stage text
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

    // Lighting — dark steel enclosure + brand electric-blue rim + ember red furnace light
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(5, 7, 8);
    scene.add(keyLight);

    const fillLight = new THREE.HemisphereLight(0xdbeafe, 0x1e242b, 0.68);
    scene.add(fillLight);

    const rimBlue = new THREE.PointLight(0x008cc2, 22, 24);
    rimBlue.position.set(-4.5, 2.5, 5);
    scene.add(rimBlue);

    const accentRed = new THREE.PointLight(0xd42427, 0, 14);
    accentRed.position.set(0, 0.3, 2.4);
    scene.add(accentRed);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Unique resource tracking for leak-free disposal (React StrictMode safe)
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
    floorGrid.position.y = -2.05;
    const gridMats = Array.isArray(floorGrid.material) ? floorGrid.material : [floorGrid.material];
    gridMats.forEach((gm) => {
      gm.transparent = true;
      gm.opacity = 0.2;
      trackMat(gm);
    });
    trackGeo(floorGrid.geometry);
    rootGroup.add(floorGrid);

    // ------------------------------------------------------------------
    // 2. SHARED PBR MATERIALS
    // ------------------------------------------------------------------
    const matRawRod = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3f4650,
        metalness: 0.78,
        roughness: 0.56
      })
    );
    const matMidSteel = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x8e98a4,
        metalness: 0.88,
        roughness: 0.36
      })
    );
    const matAnnealGlow = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x5c2b24,
        emissive: 0xd42427,
        emissiveIntensity: 1.25,
        metalness: 0.6,
        roughness: 0.45
      })
    );
    const matGalv = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xd3dae0,
        metalness: 0.96,
        roughness: 0.15,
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
    const matStrapCopper = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd8936d, metalness: 0.9, roughness: 0.22 })
    );
    const matStrapBrass = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe4c777, metalness: 0.9, roughness: 0.22 })
    );
    const matStrapGalv = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xedf2f7, metalness: 0.92, roughness: 0.18 })
    );
    const matMachine = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x262d36,
        metalness: 0.84,
        roughness: 0.38
      })
    );
    const matMachineLight = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b4552,
        metalness: 0.82,
        roughness: 0.32
      })
    );
    const matChrome = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe5eaf0,
        metalness: 0.98,
        roughness: 0.09
      })
    );
    const matRetort = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x6b7785,
        metalness: 0.65,
        roughness: 0.25,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide
      })
    );
    const matFurnaceShell = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2d181a,
        metalness: 0.72,
        roughness: 0.45,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide
      })
    );
    const matFurnaceCoil = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xff623b,
        emissive: 0xd42427,
        emissiveIntensity: 2.5,
        metalness: 0.2,
        roughness: 0.35
      })
    );
    const matBathGlow = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7ecae6,
        emissive: 0x008cc2,
        emissiveIntensity: 1.45,
        metalness: 0.55,
        roughness: 0.14,
        transparent: true,
        opacity: 0.82
      })
    );
    const matCyanLed = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x4dbbe6,
        emissive: 0x008cc2,
        emissiveIntensity: 2.1,
        roughness: 0.2
      })
    );
    const matRuby = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd42427,
        emissive: 0xd42427,
        emissiveIntensity: 2.2,
        roughness: 0.1,
        metalness: 0.15
      })
    );
    const matPolyWrap = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7cc8e8,
        emissive: 0x008cc2,
        emissiveIntensity: 0.55,
        transparent: true,
        opacity: 0.28,
        wireframe: true
      })
    );

    // ------------------------------------------------------------------
    // 3. STAGE 01 (UNTOUCHED): 12,000-PARTICLE CLOUD + 5.5 mm RAW ROD COIL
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

    // Helper for coil bundles
    const makeCoilMesh = (
      mat: THREE.Material,
      radius: number,
      tube: number,
      rings: number,
      depth: number,
      strapMat?: THREE.Material
    ) => {
      const grp = new THREE.Group();
      const geo = trackGeo(new THREE.TorusGeometry(radius, tube, 12, 56));
      for (let r = 0; r < rings; r++) {
        const z = (r / (rings - 1) - 0.5) * depth;
        const m = new THREE.Mesh(geo, mat);
        m.position.z = z;
        grp.add(m);
      }
      if (strapMat) {
        const strapGeo = trackGeo(new THREE.TorusGeometry(depth * 0.54, 0.018, 8, 24));
        [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach((ang) => {
          const holder = new THREE.Group();
          holder.rotation.z = ang;
          const st = new THREE.Mesh(strapGeo, strapMat);
          st.position.x = radius;
          st.rotation.x = Math.PI / 2;
          st.scale.set(0.32, 1.0, 1.06);
          holder.add(st);
          grp.add(holder);
        });
      }
      return grp;
    };

    // Stage 01 raw rod coil (UNTOUCHED)
    const primaryCoil = makeCoilMesh(matRawRod, 1.38, 0.055, 16, 1.05);
    rootGroup.add(primaryCoil);

    // Ambient floating dust (subtle depth layer across dark enclosure)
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
        size: 0.028,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // ------------------------------------------------------------------
    // 4. STAGE 02 — MULTI-PASS SLM WIRE DRAWING (STATIONARY BENCH)
    //    Dry-soap die boxes + Upright vertical capstan drums + Wire wraps
    //    NO rotating raw coil, NO tumbling cylinders
    // ------------------------------------------------------------------
    const drawGroup = new THREE.Group();
    const slmBed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.3, 0.28, 2.0)), matMachine);
    slmBed.position.y = -1.24;
    drawGroup.add(slmBed);

    // Front accent rail on SLM bed
    const slmRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.3, 0.05, 0.05)), matCyanLed);
    slmRail.position.set(0, -1.16, 1.0);
    drawGroup.add(slmRail);

    const capstanPositions = [-1.6, 0.15, 1.9];
    const capBodyGeo = trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 1.08, 32));
    const capLipGeo = trackGeo(new THREE.CylinderGeometry(0.49, 0.49, 0.08, 32));
    const wrapRingGeo = trackGeo(new THREE.TorusGeometry(0.44, 0.024, 8, 40).rotateX(Math.PI / 2));
    const dieBoxGeo = trackGeo(new THREE.BoxGeometry(0.46, 0.48, 0.62));
    const dieNibGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.16, 0.24, 20).rotateZ(Math.PI / 2));
    const armGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.54, 0.08));
    const dancerGeo = trackGeo(new THREE.CylinderGeometry(0.13, 0.13, 0.09, 20).rotateX(Math.PI / 2));

    capstanPositions.forEach((cx, idx) => {
      // Upright vertical capstan block (aligned strictly on Y-axis)
      const drum = new THREE.Mesh(capBodyGeo, matMachineLight);
      drum.position.set(cx, -0.56, 0);
      drawGroup.add(drum);

      const botLip = new THREE.Mesh(capLipGeo, matMachine);
      botLip.position.set(cx, -1.06, 0);
      drawGroup.add(botLip);

      const topLip = new THREE.Mesh(capLipGeo, matChrome);
      topLip.position.set(cx, -0.02, 0);
      drawGroup.add(topLip);

      // 4 crisp stationary wire wraps around each vertical capstan drum
      const wrapMat = idx === 0 ? matRawRod : idx === 1 ? matMidSteel : matGalv;
      for (let w = 0; w < 4; w++) {
        const ring = new THREE.Mesh(wrapRingGeo, wrapMat);
        ring.position.set(cx, -0.82 + w * 0.16, 0);
        drawGroup.add(ring);
      }

      // Rectangular dry-soap die box upstream of each capstan
      const dx = cx - 0.86;
      const box = new THREE.Mesh(dieBoxGeo, matMachineLight);
      box.position.set(dx, -0.46, 0.26);
      drawGroup.add(box);

      const nib = new THREE.Mesh(dieNibGeo, matChrome);
      nib.position.set(dx + 0.28, -0.46, 0.26);
      drawGroup.add(nib);

      // Dancer tension pulley arm between blocks
      if (idx < 2) {
        const ax = cx + 0.56;
        const arm = new THREE.Mesh(armGeo, matMachineLight);
        arm.position.set(ax, -0.78, 0.44);
        drawGroup.add(arm);
        const pulley = new THREE.Mesh(dancerGeo, matChrome);
        pulley.position.set(ax, -0.48, 0.46);
        drawGroup.add(pulley);
      }
    });

    // Progressive stepped round wire (thick dark left -> medium -> thin bright right)
    const drawSeg1 = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 1.45, 14).rotateZ(Math.PI / 2)),
      matRawRod
    );
    drawSeg1.position.set(-2.95, -0.46, 0.26);
    const drawSeg2 = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 1.75, 14).rotateZ(Math.PI / 2)),
      matMidSteel
    );
    drawSeg2.position.set(-1.35, -0.46, 0.26);
    const drawSeg3 = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 1.75, 14).rotateZ(Math.PI / 2)),
      matGalv
    );
    drawSeg3.position.set(0.4, -0.46, 0.26);
    const drawSeg4 = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 1.45, 14).rotateZ(Math.PI / 2)),
      matChrome
    );
    drawSeg4.position.set(2.45, -0.46, 0.26);
    drawGroup.add(drawSeg1, drawSeg2, drawSeg3, drawSeg4);

    // Subtle glowing flow pulses showing wire pulling left -> right (no tumbling!)
    const drawFlowBeads: THREE.Mesh[] = [];
    const beadGeo = trackGeo(new THREE.SphereGeometry(0.05, 10, 10));
    for (let i = 0; i < 6; i++) {
      const bead = new THREE.Mesh(beadGeo, matCyanLed);
      drawGroup.add(bead);
      drawFlowBeads.push(bead);
    }
    drawGroup.rotation.set(0.24, -0.18, 0);
    rootGroup.add(drawGroup);

    // ------------------------------------------------------------------
    // 5. STAGE 03 — BELL-TYPE ANNEALING FURNACE (STATIONARY STACKED COILS)
    //    Hearth base + protective retort + lowering heated bell hood
    // ------------------------------------------------------------------
    const annealGroup = new THREE.Group();

    // Heavy circular refractory hearth base + gas inlet pipe
    const hearthBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.92, 2.02, 0.34, 40)),
      matMachine
    );
    hearthBase.position.y = -1.48;
    const hearthSeal = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.82, 0.05, 10, 48).rotateX(Math.PI / 2)),
      matChrome
    );
    hearthSeal.position.y = -1.29;
    const gasPipe = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.07, 0.07, 1.25, 16).rotateZ(Math.PI / 2)),
      matMachineLight
    );
    gasPipe.position.set(-2.35, -1.46, 0);
    annealGroup.add(hearthBase, hearthSeal, gasPipe);

    // Central spindle + 3 stacked stationary coils glowing cherry-red inside
    const spindle = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 1.85, 24)),
      matMachineLight
    );
    spindle.position.y = -0.38;
    annealGroup.add(spindle);

    const stackRingGeo = trackGeo(new THREE.TorusGeometry(0.95, 0.052, 10, 48).rotateX(Math.PI / 2));
    for (let sIdx = 0; sIdx < 12; sIdx++) {
      const m = new THREE.Mesh(stackRingGeo, matAnnealGlow);
      m.position.y = -1.16 + sIdx * 0.13;
      annealGroup.add(m);
    }

    // Inner protective atmosphere retort cover
    const retortCover = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.38, 1.38, 2.0, 36, 1, false)),
      matRetort
    );
    retortCover.position.y = -0.28;
    annealGroup.add(retortCover);

    // Outer ribbed bell furnace hood (lowers vertically straight down onto hearth)
    const bellHoodGroup = new THREE.Group();
    const bellCylinder = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.74, 1.78, 2.15, 36, 1, true)),
      matFurnaceShell
    );
    bellCylinder.position.y = -0.18;
    const bellRoof = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.52, 1.74, 0.28, 36)),
      matMachine
    );
    bellRoof.position.y = 1.02;
    bellHoodGroup.add(bellCylinder, bellRoof);

    // 3 glowing internal radiant heater coils
    const heaterGeo = trackGeo(new THREE.TorusGeometry(1.62, 0.042, 10, 48).rotateX(Math.PI / 2));
    [-0.78, -0.16, 0.46].forEach((hy) => {
      const hc = new THREE.Mesh(heaterGeo, matFurnaceCoil);
      hc.position.y = hy;
      bellHoodGroup.add(hc);
    });

    // Top crane-lifting lugs
    const lugGeo = trackGeo(new THREE.TorusGeometry(0.18, 0.04, 8, 20));
    [-0.72, 0.72].forEach((lx) => {
      const lug = new THREE.Mesh(lugGeo, matChrome);
      lug.position.set(lx, 1.24, 0);
      bellHoodGroup.add(lug);
    });

    annealGroup.add(bellHoodGroup);
    annealGroup.rotation.set(0.18, -0.24, 0);
    rootGroup.add(annealGroup);

    // ------------------------------------------------------------------
    // 6. STAGE 04 — CONTINUOUS HOT-DIP GALVANIZING (TWIN 100 FT PLANTS)
    //    Curved wire dips UNDER sinker roller into molten zinc & exits wiper
    // ------------------------------------------------------------------
    const galvGroup = new THREE.Group();

    const kettleTank = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.96, 2.1)), matMachine);
    kettleTank.position.y = -0.92;
    galvGroup.add(kettleTank);

    // Structural side ribs on kettle tank
    const ribGeo = trackGeo(new THREE.BoxGeometry(0.14, 1.02, 2.24));
    [-2.0, -0.68, 0.68, 2.0].forEach((rx) => {
      const rib = new THREE.Mesh(ribGeo, matMachineLight);
      rib.position.set(rx, -0.92, 0);
      galvGroup.add(rib);
    });

    const moltenZinc = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.28, 0.14, 1.8)), matBathGlow);
    moltenZinc.position.y = -0.4;
    galvGroup.add(moltenZinc);

    // Entry guide roller (left), Submerged sinker roller (center), Exit guide roller (right)
    const galvRollerGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 1.5, 24).rotateX(Math.PI / 2));
    const entryRoller = new THREE.Mesh(galvRollerGeo, matChrome);
    entryRoller.position.set(-2.35, 0.42, 0);
    const sinkerRoller = new THREE.Mesh(galvRollerGeo, matMachineLight);
    sinkerRoller.position.set(0, -0.64, 0);
    const exitRoller = new THREE.Mesh(galvRollerGeo, matChrome);
    exitRoller.position.set(2.35, 0.72, 0);
    const galvRollers = [entryRoller, sinkerRoller, exitRoller];
    galvGroup.add(entryRoller, sinkerRoller, exitRoller);

    // Vertical wipe-pad / nitrogen gas-knife tower right above bath exit
    const wipePostGeo = trackGeo(new THREE.BoxGeometry(0.16, 1.45, 0.16));
    [-0.9, 0.9].forEach((wz) => {
      const wp = new THREE.Mesh(wipePostGeo, matMachineLight);
      wp.position.set(1.52, 0.28, wz);
      galvGroup.add(wp);
    });
    const wipeBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.24, 1.98)), matCyanLed);
    wipeBar.position.set(1.52, 0.22, 0);
    galvGroup.add(wipeBar);

    // 3 parallel curved wire strands dipping cleanly beneath the sinker roller
    [-0.45, 0, 0.45].forEach((zOff) => {
      // Entering half (dull annealed steel)
      const inCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-3.3, 0.56, zOff),
        new THREE.Vector3(-2.35, 0.62, zOff),
        new THREE.Vector3(-1.15, -0.58, zOff),
        new THREE.Vector3(0.0, -0.82, zOff)
      ]);
      const inWire = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(inCurve, 28, 0.032, 8, false)), matMidSteel);
      galvGroup.add(inWire);

      // Exiting half (bright silver galvanized zinc-coated wire)
      const outCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, -0.82, zOff),
        new THREE.Vector3(1.15, -0.56, zOff),
        new THREE.Vector3(1.52, 0.22, zOff),
        new THREE.Vector3(2.35, 0.92, zOff),
        new THREE.Vector3(3.3, 0.92, zOff)
      ]);
      const outWire = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(outCurve, 28, 0.032, 8, false)), matGalv);
      galvGroup.add(outWire);
    });

    // Subtle rising vapor shimmer from molten zinc bath (no sparks)
    const vaporPos = new Float32Array(VAPOR_COUNT * 3);
    for (let i = 0; i < VAPOR_COUNT; i++) {
      vaporPos[i * 3] = (Math.random() - 0.5) * 4.8;
      vaporPos[i * 3 + 1] = -0.3 + Math.random() * 1.8;
      vaporPos[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
    }
    const vaporGeo = trackGeo(new THREE.BufferGeometry());
    vaporGeo.setAttribute("position", new THREE.BufferAttribute(vaporPos, 3));
    const vaporMat = trackMat(
      new THREE.PointsMaterial({
        color: 0xbfe8f7,
        size: 0.06,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    const vaporPoints = new THREE.Points(vaporGeo, vaporMat);
    galvGroup.add(vaporPoints);
    galvGroup.rotation.set(0.18, -0.18, 0);
    rootGroup.add(galvGroup);

    // ------------------------------------------------------------------
    // 7. STAGE 05 — TANDEM PRECISION WIRE FLATTENING MILL
    //    Straightener -> Stand 1 -> Vertical Edger Rolls -> Stand 2
    //    True Round -> Semi-Flat -> Rectangular Flat Ribbon
    // ------------------------------------------------------------------
    const flatGroup = new THREE.Group();

    const millBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.2, 0.26, 2.0)), matMachine);
    millBase.position.y = -1.32;
    flatGroup.add(millBase);

    // Entry 3-roller wire straightener (left)
    const strRollerGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.34, 20).rotateX(Math.PI / 2));
    const strRollers: THREE.Mesh[] = [];
    [
      [-2.48, 0.16],
      [-2.2, -0.16],
      [-1.92, 0.16]
    ].forEach(([sx, sy]) => {
      const sr = new THREE.Mesh(strRollerGeo, matChrome);
      sr.position.set(sx, sy, 0);
      flatGroup.add(sr);
      strRollers.push(sr);
    });

    // Helper for 2-high horizontal rolling stand
    const standTopRolls: THREE.Mesh[] = [];
    const standBotRolls: THREE.Mesh[] = [];
    const workRollGeo = trackGeo(new THREE.CylinderGeometry(0.46, 0.46, 1.04, 32).rotateX(Math.PI / 2));
    const framePillarGeo = trackGeo(new THREE.BoxGeometry(0.32, 2.24, 0.24));
    const capBeamGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.26, 1.48));
    const screwGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.56, 16));

    [-1.08, 1.08].forEach((sx) => {
      [-0.62, 0.62].forEach((sz) => {
        const pillar = new THREE.Mesh(framePillarGeo, matMachineLight);
        pillar.position.set(sx, -0.1, sz);
        flatGroup.add(pillar);
      });
      const beam = new THREE.Mesh(capBeamGeo, matMachine);
      beam.position.set(sx, 1.08, 0);
      flatGroup.add(beam);

      [-0.36, 0.36].forEach((sz) => {
        const screw = new THREE.Mesh(screwGeo, matChrome);
        screw.position.set(sx, 1.44, sz);
        flatGroup.add(screw);
      });

      const topR = new THREE.Mesh(workRollGeo, matChrome);
      topR.position.set(sx, 0.49, 0);
      const botR = new THREE.Mesh(workRollGeo, matChrome);
      botR.position.set(sx, -0.49, 0);
      flatGroup.add(topR, botR);
      standTopRolls.push(topR);
      standBotRolls.push(botR);
    });

    // Center Vertical Edger Rolls (upright along Y-axis to prevent dog-bone edges)
    const edgerGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.72, 28));
    const edgerFront = new THREE.Mesh(edgerGeo, matChrome);
    edgerFront.position.set(0, 0, 0.44);
    const edgerBack = new THREE.Mesh(edgerGeo, matChrome);
    edgerBack.position.set(0, 0, -0.44);
    const edgerCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.14, 1.24)), matCyanLed);
    edgerCap.position.set(0, 0.44, 0);
    flatGroup.add(edgerFront, edgerBack, edgerCap);

    // Progressive Round -> Semi-Flat -> Wide Flat Rectangular Ribbon
    const roundIn = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.068, 0.068, 2.05, 16).rotateZ(Math.PI / 2)),
      matGalv
    );
    roundIn.position.x = -2.08;

    const midBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.16, 0.062, 0.18)), matGalv);
    midBand.position.x = 0;

    const flatOut = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.25, 0.036, 0.3)), matChrome);
    flatOut.position.x = 2.18;

    flatGroup.add(roundIn, midBand, flatOut);
    flatGroup.rotation.set(0.22, -0.22, 0);
    rootGroup.add(flatGroup);

    // ------------------------------------------------------------------
    // 8. STAGE 06 — ELECTRONIC RE-COILING & IN-HOUSE TESTING LAB
    //    Traversing layer winder + Load-cell scale platform + Ruby probe
    // ------------------------------------------------------------------
    const qcGroup = new THREE.Group();

    // Electronic net-weight platform scale directly underneath coil
    const scaleBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 0.24, 2.1)), matMachine);
    scaleBase.position.y = -1.68;
    const scaleStrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.06, 0.06)), matCyanLed);
    scaleStrip.position.set(0, -1.66, 1.06);
    qcGroup.add(scaleBase, scaleStrip);

    // Side drive pedestal supporting horizontal winding shaft
    const pedestal = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 1.68, 0.85)), matMachineLight);
    pedestal.position.set(-1.35, -0.78, 0);
    const axle = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 2.1, 20).rotateZ(Math.PI / 2)),
      matChrome
    );
    axle.position.set(-0.35, -0.22, 0);
    qcGroup.add(pedestal, axle);

    // Horizontal precision-wound flat silver coil on flanged spool
    const qcCoil = new THREE.Group();
    qcCoil.position.set(0.05, -0.22, 0);
    const flangeGeo = trackGeo(new THREE.CylinderGeometry(1.12, 1.12, 0.08, 40).rotateZ(Math.PI / 2));
    const fLeft = new THREE.Mesh(flangeGeo, matMachine);
    fLeft.position.x = -0.68;
    const fRight = new THREE.Mesh(flangeGeo, matMachine);
    fRight.position.x = 0.68;
    qcCoil.add(fLeft, fRight);
    const spoolRingGeo = trackGeo(new THREE.TorusGeometry(0.86, 0.042, 10, 48).rotateY(Math.PI / 2));
    for (let r = 0; r < 14; r++) {
      const m = new THREE.Mesh(spoolRingGeo, matGalv);
      m.position.x = -0.58 + (r / 13) * 1.16;
      qcCoil.add(m);
    }
    qcGroup.add(qcCoil);

    // Front lead-screw & sliding traversing wire-guide carriage
    const leadScrew = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 2.0, 14).rotateZ(Math.PI / 2)),
      matChrome
    );
    leadScrew.position.set(0.05, -0.55, 1.02);
    const traverseGuide = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.34, 0.24)), matCyanLed);
    traverseGuide.position.set(0.05, -0.45, 1.02);
    qcGroup.add(leadScrew, traverseGuide);

    // Overhead vertical CMM ruby-tip inspection probe
    const probeGroup = new THREE.Group();
    const probeShaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 1.65, 16)), matChrome);
    probeShaft.position.y = 1.9;
    const probeHolder = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.12, 0.62, 20)), matMachine);
    probeHolder.position.y = 2.86;
    const probeTip = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 20, 20)), matRuby);
    probeTip.position.y = 1.05;
    probeGroup.add(probeShaft, probeHolder, probeTip);
    qcGroup.add(probeGroup);

    qcGroup.rotation.set(0.14, -0.22, 0);
    rootGroup.add(qcGroup);

    // ------------------------------------------------------------------
    // 9. STAGE 07 — FINISHED WIRE TRIO & 100 GSM MOISTURE-PROOF PACKING
    // ------------------------------------------------------------------
    const trioGroup = new THREE.Group();

    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.1, 0.22, 2.35)), matMachine);
    plinth.position.y = -1.32;
    const plinthEdge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.1, 0.04, 0.04)), matCyanLed);
    plinthEdge.position.set(0, -1.23, 1.18);
    trioGroup.add(plinth, plinthEdge);

    const trioCopper = makeCoilMesh(matCopper, 0.9, 0.042, 14, 0.72, matStrapCopper);
    trioCopper.position.set(-1.95, -0.05, -0.25);
    trioCopper.rotation.set(0.18, 0.42, 0);

    const trioBrass = makeCoilMesh(matBrass, 0.95, 0.044, 14, 0.74, matStrapBrass);
    trioBrass.position.set(0, 0.06, 0.26);
    trioBrass.rotation.set(0.16, -0.24, 0);

    const trioGalv = makeCoilMesh(matGalv, 0.9, 0.042, 14, 0.72, matStrapGalv);
    trioGalv.position.set(1.95, -0.05, -0.25);
    trioGalv.rotation.set(0.18, -0.46, 0);

    // Subtle translucent wireframe sleeve symbolizing 100 gsm poly bag barrier
    const polySleeve = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.12, 0.24, 10, 44)),
      matPolyWrap
    );
    polySleeve.position.set(0, 0.06, 0.26);

    trioGroup.add(trioCopper, trioBrass, trioGalv, polySleeve);
    rootGroup.add(trioGroup);

    // ------------------------------------------------------------------
    // 10. SCROLL-DRIVEN CHOREOGRAPHY (GSAP ScrollTrigger 700vw PIN)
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

    // Flat-top smooth envelope guaranteeing ZERO overlap between adjacent stages:
    // Stage spacing is 1/6 (0.1667). With outer = 0.081 (< 0.0833 midpoint),
    // two machines can NEVER occupy (0, 0, 0) at the same time.
    // Returns signed local offset dNorm (-1..+1) for horizontal slide-in / slide-out.
    const stageState = (p: number, idx: number) => {
      const center = idx / 6;
      const d = p - center; // negative = entering from right, positive = exiting left
      const absD = Math.abs(d);
      const inner = 0.046;
      const outer = 0.081;

      if (absD >= outer) {
        return { w: 0, slideX: d < 0 ? 5.6 : -5.6 };
      }
      if (absD <= inner) {
        return { w: 1, slideX: 0 };
      }
      const tNorm = 1 - (absD - inner) / (outer - inner); // 1 at inner -> 0 at outer
      const w = tNorm * tNorm * (3 - 2 * tNorm);
      const slide = (1 - w) * 5.6 * (d < 0 ? 1 : -1);
      return { w, slideX: slide };
    };

    const projectCallout = (el: HTMLDivElement | null, world: THREE.Vector3, alpha: number) => {
      if (!el) return;
      if (alpha < 0.15) {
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
    // 11. MAIN RENDER LOOP
    // ------------------------------------------------------------------
    const clock = new THREE.Clock();
    let rafId = 0;

    const renderLoop = () => {
      rafId = window.requestAnimationFrame(renderLoop);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const p = stateObj.progress;

      const s1 = stageState(p, 0);
      const s2 = stageState(p, 1);
      const s3 = stageState(p, 2);
      const s4 = stageState(p, 3);
      const s5 = stageState(p, 4);
      const s6 = stageState(p, 5);
      const s7 = stageState(p, 6);

      const w1 = s1.w;
      const w2 = s2.w;
      const w3 = s3.w;
      const w4 = s4.w;
      const w5 = s5.w;
      const w6 = s6.w;
      const w7 = s7.w;

      // STAGE 01 (UNTOUCHED look): particle condensation -> raw 5.5 mm rod coil
      // Exits cleanly to the left BEFORE Stage 02 enters (zero collision!)
      const entryForm = Math.max(stateObj.form, p > 0.01 ? 1 : 0);
      cloudUniforms.uTime.value = t;
      cloudUniforms.uForm.value = entryForm;
      cloudUniforms.uAlpha.value = w1 * Math.max(0.25, 1 - Math.max(0, p * 9.5));
      cloudPoints.visible = cloudUniforms.uAlpha.value > 0.02;
      cloudPoints.position.x = s1.slideX;
      cloudPoints.rotation.y = t * 0.15;

      const coilW = w1 * Math.max(0.28, entryForm);
      primaryCoil.visible = coilW > 0.02;
      primaryCoil.position.x = s1.slideX;
      primaryCoil.scale.setScalar(0.84 + coilW * 0.16);
      primaryCoil.rotation.y = t * 0.32 + p * 3.0;
      primaryCoil.rotation.x = 0.2 + Math.sin(t * 0.5) * 0.08;

      // STAGE 02: SLM Wire Drawing (stationary capstans & frame; wire flow pulses only)
      drawGroup.visible = w2 > 0.02;
      drawGroup.position.x = s2.slideX;
      drawGroup.scale.setScalar(0.82 + w2 * 0.18);
      drawFlowBeads.forEach((bead, idx) => {
        const u = (t * 0.45 + idx / drawFlowBeads.length) % 1;
        bead.position.set(-3.4 + u * 6.5, -0.46, 0.26);
      });

      // STAGE 03: Bell-Type Annealing (stationary coils + lowering heated outer bell hood)
      annealGroup.visible = w3 > 0.02;
      annealGroup.position.x = s3.slideX;
      annealGroup.scale.setScalar(0.82 + w3 * 0.18);
      bellHoodGroup.position.y = (1 - w3) * 2.15;
      matAnnealGlow.emissiveIntensity = 1.0 + w3 * 0.85 + Math.sin(t * 2.5) * 0.15;
      accentRed.intensity = w3 * 22;

      // STAGE 04: Continuous Hot-Dip Galvanizing (bath + sinker + rising zinc vapor)
      galvGroup.visible = w4 > 0.02;
      galvGroup.position.x = s4.slideX;
      galvGroup.scale.setScalar(0.82 + w4 * 0.18);
      galvRollers.forEach((gr) => {
        gr.rotation.z -= dt * 2.2;
      });
      matBathGlow.emissiveIntensity = 1.25 + Math.sin(t * 3.0) * 0.28;
      if (galvGroup.visible) {
        const vArr = vaporGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < VAPOR_COUNT; i++) {
          vArr[i * 3 + 1] += dt * (0.4 + (i % 5) * 0.08);
          if (vArr[i * 3 + 1] > 1.75) vArr[i * 3 + 1] = -0.32;
        }
        vaporGeo.attributes.position.needsUpdate = true;
      }

      // STAGE 05: Tandem Flattening Mill (horizontal rolls spin Z; vertical edgers spin Y)
      flatGroup.visible = w5 > 0.02;
      flatGroup.position.x = s5.slideX;
      flatGroup.scale.setScalar(0.82 + w5 * 0.18);
      strRollers.forEach((sr, idx) => {
        sr.rotation.z += dt * (idx % 2 === 0 ? -3.0 : 3.0);
      });
      standTopRolls.forEach((tr) => {
        tr.rotation.z -= dt * 2.8;
      });
      standBotRolls.forEach((br) => {
        br.rotation.z += dt * 2.8;
      });
      edgerFront.rotation.y += dt * 3.0;
      edgerBack.rotation.y -= dt * 3.0;

      // STAGE 06: Electronic Re-Coiling & Lab Probe
      qcGroup.visible = w6 > 0.02;
      qcGroup.position.x = s6.slideX;
      qcGroup.scale.setScalar(0.82 + w6 * 0.18);
      qcCoil.rotation.x -= dt * 0.9;
      traverseGuide.position.x = 0.05 + Math.sin(t * 1.4) * 0.52;
      probeGroup.position.y = (1 - w6) * 1.8 + 0.08 + Math.sin(t * 2.2) * 0.05;
      probeGroup.position.x = Math.sin(t * 1.1) * 0.22;

      // STAGE 07: Finished Trio & Moisture-Proof Pack
      trioGroup.visible = w7 > 0.02;
      trioGroup.position.x = s7.slideX;
      trioGroup.scale.setScalar(0.82 + w7 * 0.18);
      trioCopper.rotation.y = 0.42 + t * 0.22;
      trioBrass.rotation.y = -0.24 - t * 0.2;
      trioGalv.rotation.y = -0.46 + t * 0.22;
      polySleeve.rotation.z = t * 0.14;
      matPolyWrap.opacity = 0.18 + Math.sin(t * 2.0) * 0.08;

      // Soften bloom on Stage 07 so metallic turns stay razor-sharp
      bloomPass.strength = 0.32 * (1 - w7 * 0.55);

      dustPoints.rotation.y = t * 0.018;

      const targetCamZ = 9.2 + w7 * 0.9;
      camera.position.z += (targetCamZ - camera.position.z) * 0.08;
      camera.lookAt(0, -0.1, 0);

      // 3D-projected callouts follow each stage's slide offset cleanly
      projectCallout(dimRefs.current[0], new THREE.Vector3(0.45 + s6.slideX, 1.38, 0.2), w6);
      projectCallout(dimRefs.current[1], new THREE.Vector3(1.45 + s6.slideX, -1.55, 0.6), w6);
      projectCallout(dimRefs.current[2], new THREE.Vector3(-2.15 + s7.slideX, -1.08, 0.1), w7);
      projectCallout(dimRefs.current[3], new THREE.Vector3(0.0 + s7.slideX, 1.42, 0.35), w7);
      projectCallout(dimRefs.current[4], new THREE.Vector3(1.9 + s7.slideX, -1.08, 0.1), w7);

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
