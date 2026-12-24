import { Link } from "react-router-dom";
import { ArrowUp, ExternalLink } from "lucide-react";
import { COMPANY } from "../data/devaaData";
import { SITE_CONFIG } from "../config/siteConfig";

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="atp-footer">
      <div className="container">
        <div className="atp-footer-top">
          <div className="atp-footer-brand">
            <Link to="/" aria-label="Devaa Industries — M Wire Home">
              <img
                src="/assets/logo/devaa-logo-footer.png"
                alt="Devaa Industries · M Wire"
                className="atp-footer-logo"
              />
            </Link>
            <p className="atp-footer-intro">
              Established in 1989 in MIDC Ahmednagar. Three generations dedicated to precision
              industrial stitching wire and steel wire manufacturing.
            </p>
          </div>

          <div className="atp-footer-col">
            <span className="atp-footer-heading">Company</span>
            <Link to="/">Home</Link>
            <Link to="/company">About &amp; Heritage</Link>
            <Link to="/infrastructure">Infrastructure</Link>
            <Link to="/clients">Sectors Served</Link>
            <Link to="/blog">Blog &amp; Guides</Link>
            <Link to="/privacy">Privacy Policy</Link>
          </div>

          <div className="atp-footer-col">
            <span className="atp-footer-heading">Products</span>
            <Link to="/products?category=stitching">Stitching Wire</Link>
            <Link to="/products?category=book">Book Stitching Wire</Link>
            <Link to="/products?category=steel">Mild Steel Wire</Link>
            <Link to="/products?category=other">Specialty &amp; Mesh Wire</Link>
            <Link to="/products">All 22 Products</Link>
          </div>

          <div className="atp-footer-col">
            <span className="atp-footer-heading">Direct Desk</span>
            <a href={`tel:${COMPANY.phones[0].replace(/\s+/g, "")}`}>{COMPANY.phones[0]}</a>
            <a href={`tel:${COMPANY.phones[1].replace(/\s+/g, "")}`}>{COMPANY.phones[1]}</a>
            <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
            <span className="atp-footer-muted">{COMPANY.hours}</span>
          </div>
        </div>

        {/* Hairline Factory & Location Strip */}
        <div className="atp-footer-nap">
          <div className="atp-nap-card">
            <span className="atp-nap-title">Manufacturing Unit — MIDC Ahmednagar</span>
            <p>{COMPANY.address}</p>
            <a href={SITE_CONFIG.mapsDirectionsUrl} target="_blank" rel="noreferrer" className="atp-nap-link">
              View on Google Maps <ExternalLink size={12} />
            </a>
          </div>
          <div className="atp-nap-card">
            <span className="atp-nap-title">Sales &amp; Dispatch Enquiries</span>
            <p>Direct telephone, WhatsApp &amp; email desk for coil sizes, gauges &amp; bulk quotations.</p>
            <Link to="/contact" className="atp-nap-link">
              Open Enquiry Form →
            </Link>
          </div>
        </div>

        <div className="atp-footer-bottom">
          <div className="atp-copy-row">
            <span>© 2026 {COMPANY.name} ({COMPANY.brand}). All rights reserved.</span>
            <span className="atp-copy-sep">|</span>
            <span>Established 1989 · Ahmednagar, Maharashtra</span>
            <span className="atp-copy-sep">|</span>
            <span className="atp-dev-credit">
              Developed by <strong>Shubham Rameshwar Gire</strong>{" "}
              <a href="mailto:shubhamgire96k@gmail.com">shubhamgire96k@gmail.com</a>
            </span>
          </div>
          <button type="button" className="atp-back-top" onClick={scrollToTop}>
            <span>BACK TO TOP</span>
            <i aria-hidden="true">
              <ArrowUp size={15} />
            </i>
          </button>
        </div>
      </div>
    </footer>
  );
}
