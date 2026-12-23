import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { INFRASTRUCTURE_ITEMS, PROCESS_STAGES } from "../data/devaaData";
import { PageHeader } from "../components/PageHeader";

export function InfrastructurePage() {
  return (
    <div className="subpage">
      <PageHeader
        eyebrow="INFRASTRUCTURE / MIDC AHMEDNAGAR"
        title="Integrated wire manufacturing facility."
        subtitle="Full in-house capability across wire drawing, bell-type annealing, 100 ft hot-dip galvanizing, flattening, recoiling, and testing."
        currentPage="Infrastructure"
      />

      {/* Plant Hero Visual + Machinery Grid */}
      <section className="section section-pearl">
        <div className="container">
          <figure className="infra-hero-figure">
            <img
              src="/assets/devaa-hd/factory-hall-hd.jpg"
              alt="Wide-angle industrial wire drawing and galvanizing plant floor with overhead cranes"
            />
            <figcaption>
              <span className="mono-xs">ILLUSTRATIVE HD FLOOR VIEW</span>
              <strong>Integrated Wire Drawing, Annealing &amp; Galvanizing Bays</strong>
            </figcaption>
          </figure>

          <div className="section-header" style={{ marginTop: 56 }}>
            <div>
              <span className="eyebrow-mono">DOCUMENTED EQUIPMENT</span>
              <h2 className="display-h2 dark">Machinery &amp; plant setup.</h2>
            </div>
            <p className="lead-text dark-muted">
              Listed directly from Devaa Industries’ official infrastructure page.
            </p>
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

      {/* Crisp HTML/CSS 7-Stage Process Flowchart (replaces blurry banner-process.png) */}
      <section className="section section-dark">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow-mono">PROCESS LINE / 01 → 07</span>
              <h2 className="display-h2 light">From wire rod to sealed coil.</h2>
            </div>
            <Link to="/contact" className="btn-glass btn-sm">
              Schedule a Plant Enquiry <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="flowchart-grid">
            {PROCESS_STAGES.map((stage) => (
              <article key={stage.num} className="flowchart-card">
                <div className="flow-top">
                  <span className="flow-num">{stage.num}</span>
                  <span className="mono-xs muted-light">{stage.note}</span>
                </div>
                <h3>{stage.label}</h3>
                <p>{stage.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
