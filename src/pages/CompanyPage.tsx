import { Link } from "react-router-dom";
import {
  ShieldCheck,
  HeartHandshake,
  Lightbulb,
  Users,
  Leaf,
  ArrowUpRight,
  Target,
  Eye,
  Package,
  Layers,
  Building2
} from "lucide-react";
import { COMPANY } from "../data/devaaData";
import { PageHeader } from "../components/PageHeader";

const CORE_VALUES = [
  {
    num: "01",
    title: "Quality First",
    description: "We never compromise on the quality of our products.",
    icon: ShieldCheck
  },
  {
    num: "02",
    title: "Integrity",
    description: "We conduct business with honesty, transparency, and respect.",
    icon: HeartHandshake
  },
  {
    num: "03",
    title: "Innovation",
    description: "We continuously evolve with new ideas, processes, and technologies.",
    icon: Lightbulb
  },
  {
    num: "04",
    title: "Customer Commitment",
    description: "We strive to deliver beyond expectations in every interaction.",
    icon: Users
  },
  {
    num: "05",
    title: "Sustainability",
    description: "We believe in eco-friendly practices and responsible manufacturing.",
    icon: Leaf
  }
];

const MISSION_POINTS = [
  "To manufacture high-quality stitching wires that consistently meet and exceed customer expectations.",
  "To build lasting relationships with our clients based on trust, service, and integrity.",
  "To nurture a multi-generational legacy by empowering our people and investing in their growth."
];

export function CompanyPage() {
  return (
    <div className="subpage">
      <PageHeader
        eyebrow="ABOUT US / ESTABLISHED 1989"
        title="M Wire – Devaa Industries."
        subtitle="A quality stitching wire manufacturing company proudly serving the nation’s industrial packaging needs across three generations since 1989."
        currentPage="Company"
      />

      {/* About Us + HD Photo */}
      <section className="section section-pearl">
        <div className="container">
          <div className="split-story">
            <div>
              <span className="eyebrow-mono">ABOUT US</span>
              <h2 className="display-h2 dark" style={{ marginBottom: 18 }}>
                Three generations of precision wire manufacturing.
              </h2>
              <p className="lead-text dark-muted" style={{ marginBottom: 16 }}>
                <strong>M Wire – Devaa Industries</strong> is a quality stitching wire manufacturing
                company, proudly serving the nation’s industrial packaging needs. Established in{" "}
                <strong>1989</strong>, the company has evolved over three generations into a robust
                manufacturing powerhouse.
              </p>
              <p className="body-muted" style={{ marginBottom: 14 }}>
                With over three decades of expertise, M Wire has become synonymous with precision,
                durability, and innovation in the stitching wire industry. Our wires are trusted
                across the corrugated box industry.
              </p>
              <p className="body-muted">
                We stand out not only for our unmatched product quality but also for our legacy of
                continuous improvement, ethical practices, and customer-first approach.
              </p>
              <p className="body-muted" style={{ marginTop: 16, color: "var(--blue)", fontWeight: 700 }}>
                M Wire — It Complete The Box
              </p>
            </div>

            <figure className="infra-photo-frame">
              <img
                src="/assets/devaa-hd/all-three-macro-hd.jpg"
                alt="Devaa Industries CCMS copper, NTBC brass, and HDGI silver stitching wire coils"
              />
              <figcaption>
                <span className="mono-xs">FLAGSHIP M WIRE FINISHES</span>
                <strong>Copper Cladded · Brass Plated · Hot-Dip Galvanized</strong>
              </figcaption>
            </figure>
          </div>

          {/* Packing, Raw Materials & Facility Capacity */}
          <div className="company-ops-grid" style={{ marginTop: 52 }}>
            <article className="company-ops-card">
              <div className="company-ops-head">
                <Package size={20} strokeWidth={1.9} aria-hidden="true" />
                <span className="mono-xs dark-subtle">01 / PACKING</span>
              </div>
              <h3>Moisture-Proof Packing &amp; Electronic Weight</h3>
              <p>
                Coils are packed with a <strong>100 gsm poly bag</strong>, covered with poly coated
                paper to prevent moisture, and finished in a{" "}
                <strong>three-layer poly bag OR corrugated carton box</strong> as per customer need.
                Each coil weight is maintained electronically while winding to ensure accurate{" "}
                <strong>NET WEIGHT</strong>.
              </p>
            </article>

            <article className="company-ops-card">
              <div className="company-ops-head">
                <Layers size={20} strokeWidth={1.9} aria-hidden="true" />
                <span className="mono-xs dark-subtle">02 / RAW MATERIALS</span>
              </div>
              <h3>Our Raw Materials</h3>
              <p>
                We procure <strong>Low Carbon Wire Rod 5.5 mm</strong> from reputed steel mills,
                along with <strong>Zinc Metal</strong>, plating chemicals, and other ancillary
                materials from trusted suppliers.
              </p>
            </article>

            <article className="company-ops-card">
              <div className="company-ops-head">
                <Building2 size={20} strokeWidth={1.9} aria-hidden="true" />
                <span className="mono-xs dark-subtle">03 / FACILITY &amp; POWER</span>
              </div>
              <h3>8,000 Sq. Mtr. Industrial Plot</h3>
              <p>
                Backed by sufficient electricity supply on an{" "}
                <strong>8,000 Sq. Mtr. industrial plot area</strong> with{" "}
                <strong>40 + 20 = 6,000 Sq. Mtr.</strong> built-up factory shed and office area.
              </p>
            </article>
          </div>

          {/* Stats */}
          <div className="stats-grid" style={{ marginTop: 40 }}>
            {COMPANY.stats.map((st) => (
              <div key={st.label} className="clay-stat-card">
                <span className="stat-big">{st.value}</span>
                <strong>{st.label}</strong>
                <span className="mono-xs dark-subtle">{st.note}</span>
              </div>
            ))}
          </div>

          <div className="company-timeline" aria-label="Devaa Industries history">
            <article className="company-timeline-card">
              <span className="company-timeline-year">1989</span>
              <h3>Foundation</h3>
              <p>Established Devaa Industries with a clear focus on honest weights and consistent stitching wire.</p>
            </article>
            <article className="company-timeline-card">
              <span className="company-timeline-year">2000s</span>
              <h3>MIDC Expansion</h3>
              <p>Expanded into an 8,000 sq. mtr. plot with hot-dip galvanizing, bell furnaces, and flattening mills.</p>
            </article>
            <article className="company-timeline-card">
              <span className="company-timeline-year">Today</span>
              <h3>M Wire Standard</h3>
              <p>Serving corrugated box, printing, packaging, and international buyers with precision wire.</p>
            </article>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="section section-dark">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow-mono">OUR MISSION &amp; VISION</span>
              <h2 className="display-h2 light">Guided by quality and multi-generational trust.</h2>
            </div>
          </div>

          <div className="company-vm-grid">
            <article className="vmv-card">
              <div className="vmv-icon"><Eye size={22} /></div>
              <span className="mono-xs" style={{ color: "#4dbbe6", display: "block", marginBottom: 6 }}>
                VISION STATEMENT
              </span>
              <h3>Vision Statement</h3>
              <p>
                To be India’s most respected and innovative manufacturer of stitching wires,
                delivering world-class quality.
              </p>
            </article>

            <article className="vmv-card">
              <div className="vmv-icon"><Target size={22} /></div>
              <span className="mono-xs" style={{ color: "#4dbbe6", display: "block", marginBottom: 6 }}>
                MISSION STATEMENT
              </span>
              <h3>Mission Statement</h3>
              <ul className="vmv-list">
                {MISSION_POINTS.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="section section-pearl">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow-mono">CORE VALUES</span>
              <h2 className="display-h2 dark">Principles behind every coil.</h2>
            </div>
            <Link to="/infrastructure" className="btn-primary btn-sm">
              Explore Plant Infrastructure <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="clay-values-grid">
            {CORE_VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <article key={val.num} className="clay-value-card">
                  <div className="clay-icon-orb" aria-hidden="true">
                    <Icon size={24} strokeWidth={1.9} />
                  </div>
                  <span className="mono-xs dark-subtle">VALUE {val.num}</span>
                  <h3>{val.title}</h3>
                  <p>{val.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
