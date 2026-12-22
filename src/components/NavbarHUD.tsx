import { useState } from "react";
import { Menu, X, Phone, Mail, Clock, ArrowUpRight } from "lucide-react";
import { COMPANY } from "../data/devaaData";

interface NavbarHUDProps {
  scrollProgress: number;
  activeSceneTag: string;
}

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Products", href: "#products" },
  { label: "Infrastructure", href: "#infrastructure" },
  { label: "Clients", href: "#clients" },
  { label: "Contact", href: "#contact" }
];

export function NavbarHUD({ scrollProgress, activeSceneTag }: NavbarHUDProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className="hud-header">
      {/* Top verified business info bar */}
      <div className="info-bar">
        <div className="container info-bar-inner">
          <div className="info-group">
            <a href={`tel:${COMPANY.phones[0].replace(/\s+/g, "")}`}>
              <Phone size={12} /> {COMPANY.phones[0]}
            </a>
            <span className="info-sep">/</span>
            <a href={`tel:${COMPANY.phones[1].replace(/\s+/g, "")}`}>
              {COMPANY.phones[1]}
            </a>
            <span className="info-sep hide-sm">·</span>
            <a href={`mailto:${COMPANY.email}`} className="hide-sm">
              <Mail size={12} /> {COMPANY.email}
            </a>
          </div>
          <div className="info-group hide-md">
            <Clock size={12} />
            <span>{COMPANY.hours}</span>
          </div>
        </div>
      </div>

      {/* Main glass engineering navbar */}
      <div className="container">
        <div className="nav-frame">
          <a href="#home" className="brand-block" aria-label="Devaa Industries Home">
            <span className="brand-emblem" aria-hidden="true">
              <svg viewBox="0 0 36 36" fill="none">
                <rect x="2" y="2" width="32" height="32" rx="9" fill="#15191F" stroke="#248BFF" strokeOpacity="0.65" strokeWidth="1.2" />
                <path d="M9 23.5V12.5L14 18.5L18 13.5L22 18.5L27 12.5V23.5" stroke="#F2F4F6" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="27" cy="12.5" r="2.2" fill="#C99A4A" />
              </svg>
            </span>
            <span className="brand-meta">
              <strong>{COMPANY.name}</strong>
              <span className="mono-xs">
                {COMPANY.brand} · EST. {COMPANY.established}
              </span>
            </span>
          </a>

          <nav className="desktop-nav" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="nav-right">
            <span className="hud-status-pill hide-lg">
              <span className="pulse-dot" />
              {activeSceneTag}
            </span>
            <a href="#contact" className="btn-primary btn-sm">
              GET A QUOTE <ArrowUpRight size={14} />
            </a>
            <button
              className="mobile-btn"
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={open}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Scroll progress hairline */}
        <div className="nav-progress-track" aria-hidden="true">
          <div className="nav-progress-fill" style={{ transform: `scaleX(${scrollProgress})` }} />
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="mobile-drawer">
          {NAV_LINKS.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </a>
          ))}
          <a href="#contact" className="btn-primary" onClick={() => setOpen(false)}>
            GET A QUOTE <ArrowUpRight size={15} />
          </a>
        </div>
      )}
    </header>
  );
}
