import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { COMPANY, PROCESS_STAGES, CLAY_VALUES, APPLICATION_SECTORS } from "../data/devaaData";
import { SceneManager } from "../three/SceneManager";
import type { ScrollState } from "../three/WireCoil";
import { ProcessLine3DSection } from "../process-line/ProcessLine3DSection";

const FINISH_BTNS: { id: ScrollState["overrideFinish"]; label: string }[] = [
  { id: "copper", label: "CCMS Copper" },
  { id: "brass", label: "NTBC Brass" },
  { id: "gi", label: "HDGI Zinc" },
  { id: "steel", label: "Stainless" }
];

const TICKER_ITEMS = [
  "STITCHING WIRE",
  "SLM WIRE DRAWING",
  "BELL-TYPE ANNEALING",
  "100 FT HOT-DIP GALVANIZING",
  "WIRE FLATTENING MILLS",
  "ELECTRONIC RE-COILING",
  "IN-HOUSE TESTING LAB",
  "MOISTURE-PROOF PACKING"
];

const CATEGORY_CARDS = [
  {
    num: "01",
    title: "Stitching Wire",
    desc: "Hot Dip Galvanized (HDGI), NTBC Brass Plated, CCMS Copper Cladded, Stainless Steel & Rust-Proof flat wires.",
    to: "/products?category=stitching"
  },
  {
    num: "02",
    title: "Book Stitching Wire",
    desc: "Precision 22, 24 & 26 gauge round galvanized book stitching spools and spiral binding wire.",
    to: "/products?category=book"
  },
  {
    num: "03",
    title: "Mild Steel Wire",
    desc: "HB, HBB, furnace-annealed, and binding mild steel wires drawn from 6 mm down to 1.3 mm.",
    to: "/products?category=steel"
  },
  {
    num: "04",
    title: "Specialty & Mesh Wire",
    desc: "Spring steel, nails, spoke, profile, poultry mesh, cable armour, concrete & chain-link wires.",
    to: "/products?category=other"
  }
];

const FEATURED_ITEMS = [
  {
    code: "01",
    label: "COMPLETE RANGE",
    title: "CCMS · NTBC · HDGI & Spools",
    img: "/assets/devaa-hd/banner-all-hd.jpg",
    to: "/products"
  },
  {
    code: "02",
    label: "BRASS PLATED",
    title: "NTBC Flat Stitching Coils",
    img: "/assets/devaa-hd/ntbc-brass-pair-hd.jpg",
    to: "/products/ntbc-brass"
  },
  {
    code: "03",
    label: "RUST-PROOF GI",
    title: "Hot Dip Galvanized Coils",
    img: "/assets/devaa-hd/hdgi-silver-pair-hd.jpg",
    to: "/products/hdgi-flat"
  },
  {
    code: "04",
    label: "FLAGSHIP TRIO",
    title: "Copper, Brass & Silver Macro",
    img: "/assets/devaa-hd/all-three-macro-hd.jpg",
    to: "/products/ccms-copper"
  },
  {
    code: "05",
    label: "MIDC PLANT",
    title: "Integrated Manufacturing Hall",
    img: "/assets/devaa-hd/factory-hall-hd.jpg",
    to: "/infrastructure"
  },
  {
    code: "06",
    label: "BOOK BINDING",
    title: "22, 24 & 26 Gauge Spools",
    img: "/assets/devaa-hd/banner-all-hd.jpg",
    imgPos: "right center",
    to: "/products?category=book"
  }
];

const FAQS = [
  {
    q: "What stitching wire finishes does Devaa Industries manufacture?",
    a: "We manufacture Hot Dip Galvanized (HDGI), NTBC Brass Plated, CCMS Copper Cladded Mild Steel, Stainless Steel, and Rust-Proof flat stitching wires, plus 22, 24 & 26 gauge book stitching wires."
  },
  {
    q: "How do I request a quotation or bulk purchase order?",
    a: "Use our Wholesale Store Room on the Products page to add multiple wire products and pack sizes to your cart, or submit a direct enquiry on the Contact page. Your order dispatches cleanly via WhatsApp or Email."
  },
  {
    q: "How are coil weights and moisture protection ensured?",
    a: "Coils undergo electronic weight checking during winding for accurate net weight, backed by an in-house testing lab and multi-layer poly bag plus poly-coated paper packaging."
  },
  {
    q: "Where is Devaa Industries located and what are business hours?",
    a: `${COMPANY.address}. Business hours are ${COMPANY.hours}.`
  },
  {
    q: "Do you handle custom gauges or steel wire requirements?",
    a: "Yes — our plant includes 6 SLM wire drawing lines (6 mm to 1.3 mm), 2 bell-type furnaces, twin 100 ft hot-dip galvanizing plants, and 4 flattening mills. Contact our team with your gauge and quantity."
  }
];

export function HomePage() {
  const scrollState = useRef<ScrollState>({
    progress: 0,
    mouseX: 0,
    mouseY: 0,
    overrideFinish: "copper"
  });
  const heroRef = useRef<HTMLElement>(null);
  const [overrideFinish, setOverrideFinish] = useState<ScrollState["overrideFinish"]>("copper");
  const [activeStage, setActiveStage] = useState(0);

  const handleFinishChange = (f: ScrollState["overrideFinish"]) => {
    setOverrideFinish(f);
    scrollState.current.overrideFinish = f;
  };

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      scrollState.current.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.current.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
      if (heroRef.current) {
        const rect = heroRef.current.getBoundingClientRect();
        const mx = ((e.clientX - rect.left) / rect.width) * 100;
        const my = ((e.clientY - rect.top) / rect.height) * 100;
        heroRef.current.style.setProperty("--mx", `${mx}%`);
        heroRef.current.style.setProperty("--my", `${my}%`);
      }
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  const stage = PROCESS_STAGES[activeStage];

  return (
    <div className="atp-home">
      {/* 1. ARCHITECTURAL ENGINEERING HERO + 3D CCMS COPPER WIRE BUNDLE */}
      <section className="atp-hero" ref={heroRef}>
        <div className="atp-grid-bg" aria-hidden="true" />
        <div className="atp-grid-glow" aria-hidden="true" />
        <div className="atp-scan-line" aria-hidden="true" />

        <div className="atp-hero-3d">
          <SceneManager scrollState={scrollState} />
        </div>

        <div className="container atp-hero-inner">
          <div className="atp-hero-content">
            <div className="atp-hero-eyebrow">
              <span className="atp-dot-red" />
              <span>DEVAA INDUSTRIES · M WIRE · EST. 1989 · AHMEDNAGAR</span>
            </div>

            <h1 className="atp-hero-title">
              ENGINEERED FOR
              <br />
              <span className="is-blue">HIGH-SPEED</span>
              <br />
              <span className="is-outline">STITCHING.</span>
            </h1>

            <p className="atp-hero-lead">
              Precision galvanized, brass-plated, copper-cladded, and specialty steel wires drawn,
              annealed, flattened, and electronically weighed under one roof.
            </p>

            <div className="atp-hero-buttons">
              <Link to="/contact" className="atp-btn atp-btn-dark">
                SEND YOUR REQUIREMENT
              </Link>
              <Link to="/products" className="atp-btn atp-btn-outline">
                EXPLORE STORE ROOM
              </Link>
              <span className="atp-moq-badge">EST. 1989</span>
            </div>

            <div className="atp-finish-bar" role="group" aria-label="3D wire finish selector">
              <span className="atp-finish-label">3D COIL FINISH:</span>
              {FINISH_BTNS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  className={`atp-finish-btn ${overrideFinish === b.id ? "is-active" : ""}`}
                  onClick={() => handleFinishChange(b.id)}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* NEW ISOLATED 3D MANUFACTURING PROCESS LINE SECTION (Stages 01–07) */}
      <ProcessLine3DSection />

      {/* 2. PROCESS MARQUEE TICKER */}
      <div className="atp-ticker" aria-hidden="true">
        <div className="atp-ticker-track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} className="atp-ticker-item">
              {item} <i className="atp-ticker-dot" />
            </span>
          ))}
        </div>
      </div>

      {/* 3. EXPERIENCE SPOTLIGHT (OVERSIZED OUTLINED 1989) */}
      <section className="atp-years">
        <div className="container atp-years-inner">
          <div className="atp-years-numeral" aria-hidden="true">1989</div>
          <div className="atp-years-copy">
            <span className="atp-label">OUR JOURNEY</span>
            <h2 className="atp-h2">
              THREE GENERATIONS OF <span className="is-blue">WIRE CRAFT.</span>
            </h2>
            <p className="atp-body">
              Founded in 1989 in Ahmednagar’s MIDC industrial belt, Devaa Industries (M Wire) has
              built lasting partnerships with corrugated box makers, printers, and industrial wire
              buyers across India through honest weights and consistent coil quality.
            </p>
            <Link to="/company" className="atp-btn atp-btn-outline">
              READ COMPANY STORY
            </Link>
          </div>
        </div>
      </section>

      {/* 4. WHO WE ARE — 50/50 SPLIT GRID */}
      <section className="atp-section atp-section-alt">
        <div className="container atp-split">
          <div className="atp-split-img">
            <img
              src="/assets/devaa-hd/factory-hall-hd.jpg"
              alt="Industrial wire drawing and galvanizing manufacturing hall"
              loading="lazy"
            />
          </div>
          <div className="atp-split-copy">
            <span className="atp-label">WHO WE ARE</span>
            <h2 className="atp-h2">
              CONSISTENCY IS OUR <span className="is-red">LANGUAGE.</span>
            </h2>
            <p className="atp-body">
              Every coil that leaves our facility goes through controlled SLM drawing, bell-type
              annealing, continuous 100 ft hot-dip galvanizing or plating, flattening, and
              electronic net-weight checking before multi-layer moisture-proof sealing.
            </p>
            <Link to="/infrastructure" className="atp-btn atp-btn-dark">
              VIEW INFRASTRUCTURE
            </Link>
          </div>
        </div>
      </section>

      {/* 5. DARK #17191C 7-STAGE PROCESS TIMELINE */}
      <section className="atp-capabilities" id="process">
        <div className="container">
          <div className="atp-cap-intro">
            <div className="atp-cap-left">
              <span className="atp-label">MANUFACTURING PROCESS</span>
              <h2 className="atp-h2 is-light">
                HOW WE CREATE <span className="is-red">CONSISTENCY.</span>
              </h2>
              <p className="atp-body is-light-muted">
                Select any stage to inspect our documented 7-step wire production flow inside
                Devaa Industries’ MIDC Ahmednagar plant.
              </p>

              <div className="atp-stage-preview">
                <img
                  src={activeStage < 4 ? "/assets/devaa-hd/factory-hall-hd.jpg" : "/assets/devaa-hd/all-three-macro-hd.jpg"}
                  alt={stage.label}
                  loading="lazy"
                />
                <div className="atp-stage-meta">
                  <span className="atp-stage-code">STAGE {stage.num} / 07 · {stage.note}</span>
                  <h3>{stage.label}</h3>
                  <p>{stage.description}</p>
                </div>
              </div>
            </div>

            <div className="atp-cap-route" role="tablist" aria-label="Manufacturing stages">
              {PROCESS_STAGES.map((st, idx) => (
                <button
                  key={st.num}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeStage}
                  className={`atp-route-item ${idx === activeStage ? "is-active" : ""}`}
                  onClick={() => setActiveStage(idx)}
                >
                  <span className="atp-route-num">{st.num}</span>
                  <span className="atp-route-title">{st.label}</span>
                  <span className="atp-route-note">{st.note}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. FOUR CORE WIRE CATEGORIES (NUMBERED ARCHITECTURAL CARDS) */}
      <section className="atp-section atp-section-alt">
        <div className="container">
          <div className="atp-section-head">
            <div>
              <span className="atp-label">PRODUCT FAMILIES</span>
              <h2 className="atp-h2">
                FOUR CATEGORIES, <span className="is-blue">ONE SUPPLIER.</span>
              </h2>
            </div>
            <p className="atp-body">
              All 22 documented wire grades organized cleanly inside our interactive Wholesale Store
              Room with pack selection, cart, and WhatsApp/Email purchase dispatch.
            </p>
          </div>

          <div className="atp-cards-grid atp-cards-4">
            {CATEGORY_CARDS.map((card) => (
              <Link key={card.num} to={card.to} className="atp-num-card">
                <span className="atp-num-idx">{card.num}</span>
                <h3>{card.title}</h3>
                <p>{card.desc}</p>
                <span className="atp-card-arrow">BROWSE AISLE <ArrowRight size={14} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FEATURED WORK / PRODUCTS STRIP WITH CORNER BRACKETS */}
      <section className="atp-section">
        <div className="container">
          <div className="atp-section-head">
            <div>
              <span className="atp-label">FEATURED PRODUCTS</span>
              <h2 className="atp-h2">
                WOUND TO <span className="is-blue">SPEC.</span>
              </h2>
            </div>
            <Link to="/products" className="atp-btn atp-btn-dark">
              OPEN FULL STORE ROOM
            </Link>
          </div>

          <div className="atp-pieces-grid">
            {FEATURED_ITEMS.map((item) => (
              <Link key={item.code} to={item.to} className="atp-piece">
                <div className="atp-piece-media">
                  <img
                    src={item.img}
                    alt={item.title}
                    loading="lazy"
                    style={item.imgPos ? { objectPosition: item.imgPos, transform: "scale(1.18)" } : undefined}
                  />
                  <span className="atp-piece-brackets" aria-hidden="true" />
                </div>
                <div className="atp-piece-info">
                  <span className="atp-piece-idx">{item.code}</span>
                  <div>
                    <span className="atp-piece-cat">{item.label}</span>
                    <h3>{item.title}</h3>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CLOSED HAIRLINE-BORDERED METRICS BAND */}
      <section className="atp-section atp-section-alt">
        <div className="container">
          <div className="atp-section-head">
            <div>
              <span className="atp-label">BY THE NUMBERS</span>
              <h2 className="atp-h2">
                NUMBERS THAT <span className="is-blue">MATTER.</span>
              </h2>
            </div>
            <p className="atp-body">
              Verified founding year and documented plant infrastructure figures from Devaa
              Industries’ official website.
            </p>
          </div>

          <div className="atp-metrics-table">
            {COMPANY.stats.map((st) => (
              <div key={st.label} className="atp-metric-cell">
                <span className="atp-metric-val">{st.value}</span>
                <strong>{st.label}</strong>
                <span className="atp-metric-note">{st.note}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. INDUSTRIES SERVED */}
      <section className="atp-section">
        <div className="container">
          <div className="atp-section-head">
            <div>
              <span className="atp-label">APPLICATIONS</span>
              <h2 className="atp-h2">
                INDUSTRIES WE <span className="is-red">SERVE.</span>
              </h2>
            </div>
            <Link to="/clients" className="atp-btn atp-btn-outline">
              VIEW ALL SECTORS
            </Link>
          </div>

          <div className="atp-cards-grid atp-cards-5">
            {APPLICATION_SECTORS.map((sec, idx) => (
              <article key={sec.title} className="atp-num-card is-alt">
                <span className="atp-num-idx">0{idx + 1}</span>
                <h3>{sec.title}</h3>
                <p>{sec.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 10. WHY DEVAA — FULL-WIDTH STACKED ROWS WITH RED BORDER SWEEP */}
      <section className="atp-section atp-section-alt">
        <div className="container">
          <div className="atp-section-head">
            <div>
              <span className="atp-label">DIFFERENTIATORS</span>
              <h2 className="atp-h2">
                WHY <span className="is-blue">DEVAA INDUSTRIES.</span>
              </h2>
            </div>
          </div>

          <div className="atp-rows">
            {CLAY_VALUES.map((val) => (
              <div key={val.num} className="atp-row">
                <span className="atp-row-num">{val.num}</span>
                <h3 className="atp-row-title">{val.title}</h3>
                <p className="atp-row-desc">{val.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. STICKY-LEFT FAQ ACCORDION */}
      <section className="atp-section">
        <div className="container atp-faq-grid">
          <div className="atp-faq-left">
            <span className="atp-label">FAQ</span>
            <h2 className="atp-h2">
              COMMON <span className="is-red">QUESTIONS.</span>
            </h2>
            <p className="atp-body" style={{ margin: "16px 0 26px" }}>
              Need exact gauges, MOQ, or dispatch timelines? Reach our Ahmednagar sales desk
              directly.
            </p>
            <Link to="/contact" className="atp-btn atp-btn-dark">
              ASK OUR TEAM
            </Link>
          </div>

          <div className="atp-faq-list">
            {FAQS.map((item, idx) => (
              <details key={item.q} className="atp-faq-item">
                <summary>
                  <span className="atp-faq-num">0{idx + 1}</span>
                  <span className="atp-faq-q">{item.q}</span>
                  <span className="atp-faq-toggle" aria-hidden="true" />
                </summary>
                <div className="atp-faq-a">{item.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 12. PRE-FOOTER DARK #101214 CTA */}
      <section className="atp-cta">
        <div className="atp-cta-grid-bg" aria-hidden="true" />
        <div className="container atp-cta-inner">
          <div>
            <span className="atp-label">START AN ENQUIRY</span>
            <h2 className="atp-cta-title">
              LET’S BUILD SOMETHING <span className="is-red">STRONGER.</span>
            </h2>
          </div>
          <div className="atp-cta-right">
            <p>
              Tell us your wire finish, gauge or flat size, and quantity. Get factory-direct rates
              from Devaa Industries (M Wire).
            </p>
            <Link to="/contact" className="atp-cta-button">
              REQUEST A QUOTE
            </Link>
          </div>
        </div>
      </section>

      {/* 13. FULL-BLEED #008CC2 ACTION STRIP */}
      <Link to="/products" className="atp-accent-strip">
        OPEN M WIRE WHOLESALE STORE ROOM — BROWSE ALL 22 PRODUCTS &amp; ADD TO CART →
      </Link>
    </div>
  );
}
