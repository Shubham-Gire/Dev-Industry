import { Link } from "react-router-dom";
import { ShieldCheck, Award, Compass, Layers, Gauge, ArrowUpRight, Target, Eye, HeartHandshake } from "lucide-react";
import { COMPANY, CLAY_VALUES } from "../data/devaaData";
import { PageHeader } from "../components/PageHeader";

const VALUE_ICONS = [ShieldCheck, Award, Compass, Layers, Gauge];

export function CompanyPage() {
  return (
    <div className="subpage">
      <PageHeader
        eyebrow="COMPANY / ESTABLISHED 1989"
        title="Precision wire. Built to bind."
        subtitle="Trusted by corrugated box makers, printers, and industrial plants across India. We draw, anneal, flatten, and galvanize high-consistency wires under one roof."
        currentPage="Company"
      />

      {/* Story + HD Photo */}
      <section className="section section-pearl">
        <div className="container">
          <div className="split-story">
            <div>
              <span className="eyebrow-mono">OUR HERITAGE</span>
              <h2 className="display-h2 dark" style={{ marginBottom: 18 }}>
                Focused on precision wire since 1989.
              </h2>
              <p className="lead-text dark-muted" style={{ marginBottom: 16 }}>
                <strong>Devaa Industries (M Wire)</strong> started in 1989 as a family-led wire
                manufacturing enterprise with one clear focus: honest weights and consistent
                stitching wire.
              </p>
              <p className="body-muted">
                Over three generations, the plant expanded into multi-line SLM wire drawing,
                bell-type annealing furnaces, continuous 100 ft hot-dip galvanizing, flattening
                mills, electronic weight-checked recoiling, and an in-house testing laboratory.
              </p>
              <p className="body-muted" style={{ marginTop: 14, color: "var(--blue)", fontWeight: 700 }}>
                M Wire — It Complete The Box
              </p>
              <p className="body-muted" style={{ fontSize: "0.82rem", marginTop: 18 }}>
                <em>Note on published figures:</em> We display the verified founding year (1989)
                as our primary milestone. Historical counter figures listed on the legacy website
                are pending company audit confirmation.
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

          {/* Stats */}
          <div className="stats-grid" style={{ marginTop: 52 }}>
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
              <p>Added continuous hot-dip galvanizing, bell furnaces, and high-speed flattening mills.</p>
            </article>
            <article className="company-timeline-card">
              <span className="company-timeline-year">Today</span>
              <h3>M Wire Standard</h3>
              <p>Serving corrugated box, printing, agriculture, and industrial buyers with a growing wire range.</p>
            </article>
          </div>
        </div>
      </section>

      {/* Vision / Mission / Core Values */}
      <section className="section section-dark">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow-mono">PURPOSE &amp; DIRECTION</span>
              <h2 className="display-h2 light">Vision, mission &amp; core promise.</h2>
            </div>
          </div>

          <div className="vmv-grid">
            <article className="vmv-card">
              <div className="vmv-icon"><Eye size={22} /></div>
              <h3>Vision</h3>
              <p>
                To remain a trusted benchmark in industrial stitching and specialty steel wires,
                delivering consistent quality that keeps packaging lines running smoothly.
              </p>
            </article>
            <article className="vmv-card">
              <div className="vmv-icon"><Target size={22} /></div>
              <h3>Mission</h3>
              <p>
                Combine disciplined wire drawing, coating control, electronic weight verification,
                and moisture-proof packaging with straightforward, dependable service.
              </p>
            </article>
            <article className="vmv-card">
              <div className="vmv-icon"><HeartHandshake size={22} /></div>
              <h3>Core Values</h3>
              <p>
                Honesty in coil weight, practical technical support, continuous plant improvement,
                and enduring relationships across packaging and industrial buyers.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Five Quality Pillars */}
      <section className="section section-pearl">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow-mono">QUALITY PILLARS</span>
              <h2 className="display-h2 dark">How we maintain consistency.</h2>
            </div>
            <Link to="/infrastructure" className="btn-primary btn-sm">
              Explore Plant Infrastructure <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="clay-values-grid">
            {CLAY_VALUES.map((val, i) => {
              const Icon = VALUE_ICONS[i % VALUE_ICONS.length];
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
    </div>
  );
}
