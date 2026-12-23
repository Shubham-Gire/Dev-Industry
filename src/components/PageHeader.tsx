import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  currentPage: string;
}

export function PageHeader({ eyebrow, title, subtitle, currentPage }: PageHeaderProps) {
  return (
    <section className="atp-page-hero">
      <div className="atp-cta-grid-bg" aria-hidden="true" />
      <div className="container" style={{ position: "relative", zIndex: 2 }}>
        <nav className="atp-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">HOME</Link>
          <ChevronRight size={13} />
          <span>{currentPage.toUpperCase()}</span>
        </nav>
        <span className="atp-label">{eyebrow}</span>
        <h1 className="atp-page-hero-title">{title}</h1>
        <p className="atp-page-hero-sub">{subtitle}</p>
      </div>
    </section>
  );
}
