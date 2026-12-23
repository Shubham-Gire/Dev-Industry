import { Link } from "react-router-dom";
import { ArrowUpRight, PackageCheck, ShieldCheck, Scale } from "lucide-react";
import { APPLICATION_SECTORS } from "../data/devaaData";
import { PageHeader } from "../components/PageHeader";

export function ClientsPage() {
  return (
    <div className="subpage">
      <PageHeader
        eyebrow="CLIENTS &amp; SECTORS"
        title="Industries served by M Wire."
        subtitle="Supporting corrugated box makers, print shops, construction suppliers, agriculture, and industrial wire buyers across India."
        currentPage="Clients"
      />

      <section className="section section-pearl">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow-mono">APPLICATION SECTORS</span>
              <h2 className="display-h2 dark">Where Devaa wires go to work.</h2>
            </div>
            <p className="lead-text dark-muted">
              No fabricated logos or unverified endorsements — these are the real sectors aligned
              with Devaa Industries’ documented product range.
            </p>
          </div>

          <div className="clients-sector-grid">
            {APPLICATION_SECTORS.map((sec, idx) => (
              <article key={sec.title} className="clay-stat-card">
                <span className="mono-xs accent-blue">0{idx + 1} / SECTOR</span>
                <h3 style={{ margin: "6px 0", fontFamily: "var(--font-display)", fontSize: "1.22rem", color: "var(--ink)" }}>
                  {sec.title}
                </h3>
                <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ink-muted)" }}>{sec.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-dark">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow-mono">BUYER ASSURANCE</span>
              <h2 className="display-h2 light">Why converters stay with M Wire.</h2>
            </div>
          </div>

          <div className="vmv-grid">
            <article className="vmv-card">
              <div className="vmv-icon"><Scale size={22} /></div>
              <h3>Electronic Net Weight</h3>
              <p>Each coil is checked electronically during winding so you receive dependable net wire yield.</p>
            </article>
            <article className="vmv-card">
              <div className="vmv-icon"><ShieldCheck size={22} /></div>
              <h3>In-House Testing Lab</h3>
              <p>Dedicated quality checks support smooth feedability and consistent clinch performance.</p>
            </article>
            <article className="vmv-card">
              <div className="vmv-icon"><PackageCheck size={22} /></div>
              <h3>Moisture-Proof Packing</h3>
              <p>Multi-layer poly bags and poly-coated paper wrap shield coils from humidity in transit.</p>
            </article>
          </div>

          <div className="center-cta">
            <Link to="/contact" className="btn-primary">
              Request Sample Coils <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
