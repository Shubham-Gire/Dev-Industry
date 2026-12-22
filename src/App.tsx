import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  Award,
  Layers,
  Gauge,
  Compass,
  Send,
  MessageSquare
} from "lucide-react";
import {
  COMPANY,
  SCROLL_SCENES,
  PROCESS_STAGES,
  CLAY_VALUES,
  INFRASTRUCTURE_ITEMS,
  APPLICATION_SECTORS,
  WIRE_PRODUCTS
} from "./data/devaaData";
import { SceneManager } from "./three/SceneManager";
import type { ScrollState } from "./three/WireCoil";
import { NavbarHUD } from "./components/NavbarHUD";
import { ProductShowcase } from "./components/ProductShowcase";

gsap.registerPlugin(ScrollTrigger);

const FINISH_BTNS: { id: ScrollState["overrideFinish"]; label: string }[] = [
  { id: "auto", label: "Auto Scroll" },
  { id: "gi", label: "HDGI" },
  { id: "brass", label: "NTBC Brass" },
  { id: "copper", label: "CCMS Copper" },
  { id: "steel", label: "Stainless" }
];

const CLAY_ICONS = [ShieldCheck, Award, Compass, Layers, Gauge];

export default function App() {
  const scrollState = useRef<ScrollState>({
    progress: 0,
    mouseX: 0,
    mouseY: 0,
    overrideFinish: "auto"
  });

  const storyWrapperRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [overrideFinish, setOverrideFinish] = useState<ScrollState["overrideFinish"]>("auto");
  const [activeProcessIdx, setActiveProcessIdx] = useState(0);

  // Contact form state
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    product: WIRE_PRODUCTS[0].name,
    quantity: "",
    message: ""
  });
  const [formError, setFormError] = useState("");
  const [dispatchReady, setDispatchReady] = useState<{ mailto: string; whatsapp: string } | null>(null);

  const handleFinishChange = (f: ScrollState["overrideFinish"]) => {
    setOverrideFinish(f);
    scrollState.current.overrideFinish = f;
  };

  // Lenis + GSAP ScrollTrigger master sync
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis: Lenis | null = null;

    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });

      lenis.on("scroll", ScrollTrigger.update);
      const raf = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      const cleanup = () => {
        gsap.ticker.remove(raf);
        lenis?.destroy();
      };

      const ctx = gsap.context(() => {
        // Global scroll hairline
        ScrollTrigger.create({
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            setScrollProgress(self.progress);
          }
        });

        // 6-scene persistent 3D story scrub trigger
        if (storyWrapperRef.current) {
          ScrollTrigger.create({
            trigger: storyWrapperRef.current,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            onUpdate: (self) => {
              scrollState.current.progress = self.progress;
              const idx = Math.min(
                SCROLL_SCENES.length - 1,
                Math.floor(self.progress * SCROLL_SCENES.length)
              );
              setActiveSceneIdx(idx);
            }
          });
        }

        // Sticky process stage observer
        document.querySelectorAll<HTMLElement>("[data-process-idx]").forEach((el) => {
          ScrollTrigger.create({
            trigger: el,
            start: "top 60%",
            end: "bottom 40%",
            onEnter: () => setActiveProcessIdx(Number(el.dataset.processIdx)),
            onEnterBack: () => setActiveProcessIdx(Number(el.dataset.processIdx))
          });
        });
      });

      const onPointerMove = (e: PointerEvent) => {
        scrollState.current.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
        scrollState.current.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });

      return () => {
        window.removeEventListener("pointermove", onPointerMove);
        ctx.revert();
        cleanup();
      };
    } else {
      const onScroll = () => {
        const max = Math.max(1, document.body.scrollHeight - window.innerHeight);
        const p = Math.min(1, Math.max(0, window.scrollY / max));
        setScrollProgress(p);
        scrollState.current.progress = Math.min(1, p * 2.2);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }
  }, []);

  const handleEnquireProduct = (productName: string) => {
    setFormData((prev) => ({ ...prev, product: productName }));
    setDispatchReady(null);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      setFormError("Please enter your name and phone number to prepare your enquiry.");
      setDispatchReady(null);
      return;
    }
    setFormError("");
    const bodyText = [
      `New Wire Enquiry — Devaa Industries (M Wire)`,
      `Name: ${formData.name}`,
      formData.company ? `Company: ${formData.company}` : null,
      `Phone: ${formData.phone}`,
      formData.email ? `Email: ${formData.email}` : null,
      `Product: ${formData.product}`,
      formData.quantity ? `Quantity / Size: ${formData.quantity}` : null,
      formData.message ? `Message: ${formData.message}` : null
    ]
      .filter(Boolean)
      .join("\n");

    const mailto = `mailto:${COMPANY.email}?subject=${encodeURIComponent(
      `Enquiry: ${formData.product} — ${formData.name}`
    )}&body=${encodeURIComponent(bodyText)}`;
    const whatsapp = `https://wa.me/919822069696?text=${encodeURIComponent(bodyText)}`;
    setDispatchReady({ mailto, whatsapp });
  };

  const activeScene = SCROLL_SCENES[activeSceneIdx];

  return (
    <div className="app-shell">
      <NavbarHUD scrollProgress={scrollProgress} activeSceneTag={activeScene.tag} />

      {/* =================================================================
          PERSISTENT 3D SCROLL-DRIVEN STORY (SCENES 01 – 06)
         ================================================================= */}
      <div className="story-wrapper" ref={storyWrapperRef} id="home">
        {/* Fixed Persistent WebGL Canvas inside the story region */}
        <div className="story-sticky-stage">
          <SceneManager scrollState={scrollState} />
          <div className="hud-grid-overlay" aria-hidden="true" />
          <div className="hud-vignette" aria-hidden="true" />

          {/* Corner CNC-inspired HUD readouts */}
          <div className="hud-corner hud-tl" aria-hidden="true">
            <span className="mono-xs">M WIRE / DEVAA INDUSTRIES</span>
            <span className="mono-xs muted-light">MIDC AHMEDNAGAR · EST. 1989</span>
          </div>

          <div className="hud-corner hud-br">
            <span className="mono-xs accent-blue">
              {overrideFinish === "auto"
                ? activeScene.materialLabel
                : `OVERRIDE / ${FINISH_BTNS.find((b) => b.id === overrideFinish)?.label.toUpperCase()} WIRE`}
            </span>
            <div className="hud-finish-row" role="group" aria-label="3D coil material override">
              {FINISH_BTNS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  className={`hud-chip ${overrideFinish === b.id ? "is-active" : ""}`}
                  onClick={() => handleFinishChange(b.id)}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {/* Vertical scene index rail */}
          <aside className="scene-rail" aria-hidden="true">
            {SCROLL_SCENES.map((s, i) => (
              <div key={s.id} className={`rail-node ${i === activeSceneIdx ? "is-active" : ""}`}>
                <span>{s.index}</span>
                <i />
              </div>
            ))}
          </aside>
        </div>

        {/* Overlaid HTML Narrative Beats scrolling past the persistent 3D coil */}
        <div className="story-panels">
          {/* Scene 01 — Full-Screen Engineering Hero */}
          <section className="story-panel hero-panel" id="scene-coil">
            <div className="container">
              <div className="hero-content">
                <div className="hero-eyebrow">
                  <span className="pulse-dot" />
                  <span>{COMPANY.name.toUpperCase()} · {COMPANY.brand} · EST. {COMPANY.established}</span>
                </div>

                <h1 className="hero-display">
                  ENGINEERED FOR<br />
                  UNINTERRUPTED<br />
                  <span className="text-gradient-blue">HIGH-SPEED STITCHING.</span>
                </h1>

                <p className="hero-lead">
                  Advanced stitching wire manufacturing solutions built on experience, precision
                  and quality — trusted across corrugated packaging, printing, and industrial steel applications.
                </p>

                <div className="hero-actions">
                  <a href="#products" className="btn-primary">
                    EXPLORE PRODUCTS <ArrowUpRight size={16} />
                  </a>
                  <a href="#contact" className="btn-glass">
                    REQUEST A QUOTE
                  </a>
                </div>

                <div className="hero-scroll-hint">
                  <span className="mono-xs muted-light">SCROLL TO UNFOLD 3D COIL</span>
                  <span className="scroll-line" />
                </div>
              </div>
            </div>
          </section>

          {/* Scenes 02 – 05 — Scroll-driven narrative cards */}
          {SCROLL_SCENES.slice(1, 5).map((scene, idx) => (
            <section
              key={scene.id}
              id={scene.id}
              className={`story-panel ${idx % 2 === 1 ? "align-right" : "align-left"}`}
            >
              <div className="container">
                <div className="scene-glass-card">
                  <span className="eyebrow-mono" style={{ color: scene.accent }}>
                    {scene.tag}
                  </span>
                  <h2>{scene.title}</h2>
                  <p>{scene.subtitle}</p>
                  <span className="mono-xs muted-light">{scene.materialLabel}</span>
                </div>
              </div>
            </section>
          ))}

          {/* Scene 06 — Final Formation */}
          <section className="story-panel hero-panel" id="scene-final">
            <div className="container">
              <div className="final-formation-card">
                <span className="eyebrow-mono">SCENE 06 / FINAL FORMATION</span>
                <h2 className="display-h2 light">
                  LET’S BUILD<br />STRONGER CONNECTIONS.
                </h2>
                <p className="lead-text light-muted">
                  From flat galvanized box stitching coils to fine 22–26 gauge book binding wires —
                  ready to support your packaging line.
                </p>
                <div className="hero-actions">
                  <a href="#contact" className="btn-primary">
                    REQUEST A QUOTE <ArrowUpRight size={16} />
                  </a>
                  <a href={`tel:${COMPANY.phones[0].replace(/\s+/g, "")}`} className="btn-glass">
                    CONTACT OUR TEAM
                  </a>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* =================================================================
          ABOUT — PEARL WHITE EDITORIAL + THREE GENERATIONS
         ================================================================= */}
      <section id="about" className="section section-pearl dot-bg-pearl">
        <div className="container">
          <div className="about-grid">
            <div>
              <span className="eyebrow-mono accent-blue-dark">ABOUT / SINCE 1989</span>
              <h2 className="display-h2 dark">
                Experience built over generations.
              </h2>
            </div>
            <div className="about-copy">
              <p className="lead-text dark-muted">
                <strong>Devaa Industries (M Wire)</strong> is a family-owned stitching wire
                manufacturing company established in <strong>1989</strong> in Ahmednagar’s MIDC
                industrial area. Spanning three generations, our focus remains straightforward:
                dependable wire quality, honest coil weights, and long-term customer relationships.
              </p>
              <p className="body-muted">
                Note on published figures: the original website lists a founding year of 1989
                alongside historical counter text (such as “30 years of experience”, “2368 clients”,
                and “56 workers employed”). We highlight the verified founding year (1989) here
                until current audited figures are confirmed by the company.
              </p>
            </div>
          </div>

          <div className="stats-grid">
            {COMPANY.stats.map((st) => (
              <div key={st.label} className="clay-stat-card">
                <span className="stat-big">{st.value}</span>
                <strong>{st.label}</strong>
                <span className="mono-xs dark-subtle">{st.note}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          STICKY 7-STAGE MANUFACTURING JOURNEY
         ================================================================= */}
      <section className="section section-graphite" id="process">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow-mono">PROCESS JOURNEY / ILLUSTRATIVE &amp; LISTED EQUIPMENT</span>
              <h2 className="display-h2 light">
                From material to manufacturing excellence.
              </h2>
            </div>
            <p className="lead-text light-muted">
              A seven-stage conceptual overview aligned with the machinery listed on Devaa
              Industries’ official infrastructure page.
            </p>
          </div>

          <div className="process-layout">
            <div className="process-sticky">
              <div className="process-visual-card">
                <img
                  src={activeProcessIdx < 4 ? "/assets/real-factory-hd.jpg" : "/assets/real-wire-coils-hd.jpg"}
                  alt={PROCESS_STAGES[activeProcessIdx].label}
                />
                <div className="process-overlay">
                  <span className="mono-xs accent-blue">
                    STAGE {PROCESS_STAGES[activeProcessIdx].num} / 07 · {PROCESS_STAGES[activeProcessIdx].note}
                  </span>
                  <h3>{PROCESS_STAGES[activeProcessIdx].label}</h3>
                  <div className="process-bar">
                    <div
                      className="process-bar-fill"
                      style={{ width: `${((activeProcessIdx + 1) / PROCESS_STAGES.length) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="process-steps">
              {PROCESS_STAGES.map((stage, idx) => (
                <article
                  key={stage.num}
                  data-process-idx={idx}
                  className={`process-step-card ${idx === activeProcessIdx ? "is-active" : ""}`}
                  onClick={() => setActiveProcessIdx(idx)}
                >
                  <div className="step-head">
                    <span className="step-num">{stage.num}</span>
                    <span className="mono-xs muted-light">{stage.note}</span>
                  </div>
                  <h3>{stage.label}</h3>
                  <p>{stage.description}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          CLAY 3D VALUES & QUALITY CARDS (PEARL WHITE)
         ================================================================= */}
      <section className="section section-pearl dot-bg-pearl" id="quality">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow-mono accent-blue-dark">CLAY 3D VALUES / QUALITY PILLARS</span>
              <h2 className="display-h2 dark">
                Built with tactile discipline &amp; engineering honesty.
              </h2>
            </div>
            <p className="lead-text dark-muted">
              Soft sculpted pearl-clay surfaces communicate reliability, while real metallic wire
              remains the core industrial focus.
            </p>
          </div>

          <div className="clay-values-grid">
            {CLAY_VALUES.map((val, i) => {
              const Icon = CLAY_ICONS[i % CLAY_ICONS.length];
              return (
                <article key={val.num} className="clay-value-card">
                  <div className="clay-icon-orb" aria-hidden="true">
                    <Icon size={24} strokeWidth={1.9} />
                  </div>
                  <span className="mono-xs dark-subtle">PILLAR {val.num}</span>
                  <h3>{val.title}</h3>
                  <p>{val.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================
          INTERACTIVE PRODUCT SHOWCASE (ALL 22+ REAL PRODUCTS)
         ================================================================= */}
      <ProductShowcase
        onEnquireProduct={handleEnquireProduct}
        onPreviewFinish={handleFinishChange}
      />

      {/* =================================================================
          INFRASTRUCTURE SECTION
         ================================================================= */}
      <section id="infrastructure" className="section section-pearl dot-bg-pearl">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow-mono accent-blue-dark">INFRASTRUCTURE / AHMEDNAGAR MIDC</span>
              <h2 className="display-h2 dark">
                Integrated wire drawing, annealing, galvanizing &amp; recoiling.
              </h2>
            </div>
            <p className="lead-text dark-muted">
              Equipment counts below match the machinery published on Devaa Industries’ official
              infrastructure page.
            </p>
          </div>

          <div className="infra-media-row">
            <figure className="infra-photo-frame">
              <img src="/assets/real-factory-hd.jpg" alt="Industrial wire manufacturing floor with palletized coils" loading="lazy" />
              <figcaption>
                <span className="mono-xs">ILLUSTRATIVE HD FLOOR VIEW</span>
                <strong>Modern Coil Handling &amp; Overhead Crane Environment</strong>
              </figcaption>
            </figure>
            <figure className="infra-photo-frame">
              <img src="/assets/real-wire-coils-hd.jpg" alt="Real high-definition steel, brass, and copper wire coils ready for dispatch" loading="lazy" />
              <figcaption>
                <span className="mono-xs">HD WIRE FINISH OVERVIEW</span>
                <strong>CCMS Copper, NTBC Brass &amp; HDGI Galvanized Coils</strong>
              </figcaption>
            </figure>
          </div>

          <div className="infra-list-grid">
            {INFRASTRUCTURE_ITEMS.map((item) => (
              <div key={item.name + item.detail} className="infra-item-card">
                <span className="infra-qty">{item.qty}</span>
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          CLIENTS & INDUSTRIAL APPLICATION SECTORS
         ================================================================= */}
      <section id="clients" className="section section-graphite">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow-mono">TRUST &amp; APPLICATIONS</span>
              <h2 className="display-h2 light">
                Industries served by M Wire.
              </h2>
            </div>
            <p className="lead-text light-muted">
              No fabricated client logos or unverified endorsements — these are the real industrial
              sectors supported by Devaa Industries’ documented product catalog.
            </p>
          </div>

          <div className="sector-grid">
            {APPLICATION_SECTORS.map((sec, idx) => (
              <article key={sec.title} className="sector-card">
                <span className="mono-xs accent-blue">0{idx + 1} / SECTOR</span>
                <h3>{sec.title}</h3>
                <p>{sec.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          CONTACT & REAL WORKING ENQUIRY DISPATCH
         ================================================================= */}
      <section id="contact" className="section section-dark dot-bg-dark">
        <div className="container contact-layout">
          <div className="contact-left">
            <span className="eyebrow-mono">CONTACT &amp; ENQUIRY</span>
            <h2 className="display-h2 light">
              LET’S BUILD<br />STRONGER CONNECTIONS.
            </h2>
            <p className="lead-text light-muted">
              Looking for dependable wire manufacturing solutions? Connect directly with our
              Ahmednagar team for quotes, coil sizes, and dispatch schedules.
            </p>

            <div className="contact-detail-list">
              <div className="contact-item">
                <MapPin size={18} />
                <div>
                  <span className="mono-xs muted-light">ADDRESS</span>
                  <strong>{COMPANY.address}</strong>
                </div>
              </div>
              <div className="contact-item">
                <Phone size={18} />
                <div>
                  <span className="mono-xs muted-light">PHONE</span>
                  <div className="phone-links">
                    <a href={`tel:${COMPANY.phones[0].replace(/\s+/g, "")}`}>{COMPANY.phones[0]}</a>
                    <a href={`tel:${COMPANY.phones[1].replace(/\s+/g, "")}`}>{COMPANY.phones[1]}</a>
                  </div>
                </div>
              </div>
              <div className="contact-item">
                <Mail size={18} />
                <div>
                  <span className="mono-xs muted-light">EMAIL</span>
                  <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
                </div>
              </div>
              <div className="contact-item">
                <Clock size={18} />
                <div>
                  <span className="mono-xs muted-light">BUSINESS HOURS</span>
                  <strong>{COMPANY.hours}</strong>
                </div>
              </div>
            </div>
          </div>

          <form className="enquiry-form" onSubmit={handleSubmit} noValidate>
            <div className="form-header">
              <h3>Send a Product Enquiry</h3>
              <span className="mono-xs accent-blue">DIRECT DISPATCH</span>
            </div>

            <div className="form-row-2">
              <label>
                <span>Full Name *</span>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Your name"
                />
              </label>
              <label>
                <span>Company Name</span>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  placeholder="Organization"
                />
              </label>
            </div>

            <div className="form-row-2">
              <label>
                <span>Phone / WhatsApp *</span>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 XXXXX XXXXX"
                />
              </label>
              <label>
                <span>Email Address</span>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@company.com"
                />
              </label>
            </div>

            <div className="form-row-2">
              <label>
                <span>Product Requirement</span>
                <select
                  value={formData.product}
                  onChange={(e) => setFormData({ ...formData, product: e.target.value })}
                >
                  {WIRE_PRODUCTS.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Quantity / Gauge</span>
                <input
                  type="text"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  placeholder="e.g. 500 kg · 20×25 flat"
                />
              </label>
            </div>

            <label>
              <span>Message</span>
              <textarea
                rows={3}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Share packaging, coil weight, or delivery city..."
              />
            </label>

            {formError && <p className="form-error" role="alert">{formError}</p>}

            <button type="submit" className="btn-primary btn-full">
              Prepare Enquiry Dispatch <Send size={15} />
            </button>

            {dispatchReady && (
              <div className="dispatch-box" role="status">
                <p>
                  Your enquiry is formatted and ready to send directly to Devaa Industries via email
                  or WhatsApp:
                </p>
                <div className="dispatch-actions">
                  <a href={dispatchReady.mailto} className="btn-glass btn-sm">
                    <Mail size={14} /> Open in Email
                  </a>
                  <a
                    href={dispatchReady.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-brass btn-sm"
                  >
                    <MessageSquare size={14} /> Send via WhatsApp
                  </a>
                </div>
              </div>
            )}
          </form>
        </div>
      </section>

      {/* =================================================================
          INDUSTRIAL FOOTER
         ================================================================= */}
      <footer className="site-footer dot-bg-dark">
        <div className="container footer-grid">
          <div>
            <strong className="footer-title">{COMPANY.name} · {COMPANY.brand}</strong>
            <p className="footer-desc">
              {COMPANY.legacyNote} {COMPANY.locationShort}.
            </p>
          </div>
          <div className="footer-col">
            <span className="mono-xs muted-light">NAVIGATION</span>
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#products">Products</a>
            <a href="#infrastructure">Infrastructure</a>
            <a href="#contact">Contact</a>
          </div>
          <div className="footer-col">
            <span className="mono-xs muted-light">CONTACT</span>
            <a href={`tel:${COMPANY.phones[0].replace(/\s+/g, "")}`}>{COMPANY.phones[0]}</a>
            <a href={`tel:${COMPANY.phones[1].replace(/\s+/g, "")}`}>{COMPANY.phones[1]}</a>
            <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
            <span className="muted-light">{COMPANY.hours}</span>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© 2026 {COMPANY.name} ({COMPANY.brand}). All rights reserved.</span>
          <a href="#contact">Privacy &amp; Enquiry Notice</a>
        </div>
      </footer>
    </div>
  );
}
