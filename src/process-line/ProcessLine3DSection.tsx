import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from "react";
import { Play, Pause, RotateCcw, FastForward } from "lucide-react";
import { LINE_STAGES, getStageIndexForProgress } from "./processStages";
import "./ProcessLine3D.css";

const ProcessLineScene = lazy(() => import("./ProcessLineScene"));

class SceneErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

const CYCLE_DURATION_MS = 28000; // Calm cinematic ~28s full 7-stage walkthrough

export function ProcessLine3DSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const playingRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);
  const xyzRef = useRef<HTMLDivElement>(null);

  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [webglOk, setWebglOk] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // Detect WebGL support, viewport size, and reduced-motion preference
  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      if (!gl) setWebglOk(false);
    } catch {
      setWebglOk(false);
    }

    const updateSize = () => setIsMobile(window.innerWidth < 768);
    updateSize();
    window.addEventListener("resize", updateSize);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      progressRef.current = 1;
      setProgress(1);
    }

    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Auto-start playback once scrolled into view (never locks normal scrolling)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting && !hasEntered) {
          setHasEntered(true);
          if (!reduced) {
            playingRef.current = true;
            setIsPlaying(true);
          }
        }
      },
      { threshold: 0.22 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasEntered]);

  // Master animation loop driving progressRef (0 -> 1) cleanly
  useEffect(() => {
    const tick = (ts: number) => {
      if (playingRef.current) {
        if (lastTsRef.current == null) lastTsRef.current = ts;
        const elapsed = ts - lastTsRef.current;
        lastTsRef.current = ts;
        const next = Math.min(1, progressRef.current + elapsed / CYCLE_DURATION_MS);
        progressRef.current = next;
        setProgress(next);
        if (next >= 1) {
          playingRef.current = false;
          setIsPlaying(false);
        }
      } else {
        lastTsRef.current = null;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Update XYZ readout directly on DOM node (avoids 60fps React re-renders)
  const handleCameraTelemetry = (x: number, y: number, z: number) => {
    const node = xyzRef.current;
    if (!node) return;
    node.innerHTML =
      `<span><b>X</b>${x.toFixed(1)}</span>` +
      `<span><b>Y</b>${y.toFixed(1)}</span>` +
      `<span><b>Z</b>${z.toFixed(1)}</span>`;
  };

  const togglePlay = () => {
    if (progressRef.current >= 1) {
      progressRef.current = 0;
      setProgress(0);
    }
    const next = !playingRef.current;
    playingRef.current = next;
    setIsPlaying(next);
  };

  const handleReplay = () => {
    progressRef.current = 0;
    setProgress(0);
    lastTsRef.current = null;
    playingRef.current = true;
    setIsPlaying(true);
  };

  const handleSkip = () => {
    progressRef.current = 1;
    setProgress(1);
    playingRef.current = false;
    setIsPlaying(false);
  };

  const jumpToStage = (idx: number) => {
    const st = LINE_STAGES[idx];
    const target = (st.rangeStart + st.rangeEnd) * 0.5;
    progressRef.current = target;
    setProgress(target);
    lastTsRef.current = null;
  };

  const handleScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    progressRef.current = ratio;
    setProgress(ratio);
  };

  const stageIdx = getStageIndexForProgress(progress);
  const currentStage = LINE_STAGES[stageIdx];
  const pct = Math.round(progress * 100);
  const statusLabel = pct >= 100 ? "CYCLE COMPLETE" : isPlaying ? "LINE RUNNING" : "PAUSED";

  const fallbackView = (
    <div className="dpl-fallback">
      <img src="/assets/devaa-hd/factory-hall-hd.jpg" alt="Devaa Industries wire manufacturing floor" />
      <div className="dpl-fallback-msg">
        <strong style={{ display: "block", marginBottom: 6 }}>Devaa Industries — 7-Stage Process Line</strong>
        <span style={{ fontSize: 13, color: "#cbd5e1" }}>
          Raw Material → SLM Drawing → Hot-Dip Galvanizing → Wire Flattening → Precision Winding → In-House Lab Check → Finished Coil.
        </span>
      </div>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      id="manufacturing-process-3d"
      className="dpl-section"
      aria-label="Devaa Industries 3D Manufacturing Process Line"
    >
      <div className="dpl-viewport">
        {/* Live Lazy-Loaded 3D Factory Production Line */}
        <div className="dpl-canvas-host">
          {webglOk && hasEntered ? (
            <SceneErrorBoundary fallback={fallbackView}>
              <Suspense fallback={fallbackView}>
                <ProcessLineScene
                  progressRef={progressRef}
                  playingRef={playingRef}
                  isMobile={isMobile}
                  onCameraTelemetry={handleCameraTelemetry}
                />
              </Suspense>
            </SceneErrorBoundary>
          ) : (
            fallbackView
          )}
        </div>

        <div className="dpl-hud-vignette" aria-hidden="true" />
        <div className="dpl-corner-frame" aria-hidden="true" />

        {/* TOP STATUS PANEL */}
        <div className="dpl-top-bar">
          <div className="dpl-top-left">
            <div className="dpl-brand-row">
              <span className={`dpl-status-dot ${pct >= 100 ? "is-complete" : !isPlaying ? "is-paused" : ""}`} />
              <span>DEVAA INDUSTRIES · MANUFACTURING SIMULATION</span>
            </div>
            <h2 className="dpl-heading">
              Our <span>Manufacturing</span> Process
            </h2>
            <p className="dpl-subheading">
              From raw material to precision galvanized flat stitching wire
            </p>
          </div>

          <div className="dpl-top-right">
            <div className="dpl-cycle-pill">
              <span>{statusLabel}</span>
              <span>·</span>
              <span>STAGE {currentStage.code}/07</span>
            </div>
            <div className="dpl-xyz-readout" ref={xyzRef} aria-label="3D camera coordinates">
              <span><b>X</b>1.5</span>
              <span><b>Y</b>8.8</span>
              <span><b>Z</b>28.5</span>
            </div>
          </div>
        </div>

        {/* LOWER HUD: Flat Wire Cross-Section Inset + Active Stage Card */}
        <div className="dpl-lower-hud">
          <div className="dpl-product-card">
            <div className="dpl-profile-badge" aria-hidden="true">
              <svg width="42" height="30" viewBox="0 0 42 30" fill="none">
                <polygon points="4,15 30,5 38,9 12,19" fill="#e2e8f0" />
                <polygon points="4,15 12,19 12,24 4,20" fill="#94a3b8" />
                <polygon points="12,19 38,9 38,14 12,24" fill="#cbd5e1" />
                <polygon points="4,15 30,5 38,9 12,19" stroke="#38bdf8" strokeWidth="1" />
              </svg>
            </div>
            <div>
              <strong>Galvanized Flat Stitching Wire</strong>
              <span>Precision. Strength. Reliability.</span>
            </div>
          </div>

          <div className="dpl-stage-card">
            <div className="dpl-stage-kicker">
              <span>STAGE {currentStage.code}</span>
              <span>·</span>
              <span>{currentStage.equipment}</span>
            </div>
            <h3>{currentStage.title}</h3>
            <p>{currentStage.description}</p>
          </div>
        </div>

        {/* BOTTOM CONTROL PANEL */}
        <div className="dpl-bottom-bar">
          <div className="dpl-stage-pills" role="tablist" aria-label="Process line stages">
            {LINE_STAGES.map((st, idx) => (
              <button
                key={st.code}
                type="button"
                role="tab"
                aria-selected={idx === stageIdx}
                className={`dpl-stage-pill ${idx === stageIdx ? "is-active" : idx < stageIdx ? "is-done" : ""}`}
                onClick={() => jumpToStage(idx)}
                title={`${st.code} — ${st.title}`}
              >
                <b>{st.code}</b>
                <span>{st.shortTitle}</span>
              </button>
            ))}
          </div>

          <div className="dpl-control-row">
            <div className="dpl-progress-wrap">
              <span className="dpl-progress-label">Process Progress</span>
              <div
                className="dpl-progress-track"
                onClick={handleScrub}
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Manufacturing simulation progress"
              >
                <div className="dpl-progress-fill" style={{ width: `${pct}%` }} />
              </div>
              <span className="dpl-pct">
                {String(pct).padStart(3, "0")}<em>%</em>
              </span>
            </div>

            <div className="dpl-buttons">
              <button type="button" className="dpl-ctrl-btn is-primary" onClick={togglePlay}>
                {isPlaying ? <><Pause size={13} /> Pause</> : <><Play size={13} /> Play</>}
              </button>
              <button type="button" className="dpl-ctrl-btn" onClick={handleSkip}>
                <FastForward size={13} /> Skip
              </button>
              <button type="button" className="dpl-ctrl-btn" onClick={handleReplay}>
                <RotateCcw size={13} /> Replay
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
