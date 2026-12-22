import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { PRODUCT_CATEGORIES, WIRE_PRODUCTS, type WireCategory, type WireProduct } from "../data/devaaData";

interface ProductShowcaseProps {
  onEnquireProduct: (productName: string) => void;
  onPreviewFinish: (finish: "auto" | "gi" | "brass" | "copper" | "steel") => void;
}

const FINISH_DOT: Record<WireProduct["finish"], string> = {
  gi: "#b8c3ce",
  brass: "#c99a4a",
  copper: "#c86d4b",
  steel: "#e2e8f0",
  clay: "#d6dce2"
};

export function ProductShowcase({ onEnquireProduct, onPreviewFinish }: ProductShowcaseProps) {
  const [activeCategory, setActiveCategory] = useState<"all" | WireCategory>("all");

  const featured = WIRE_PRODUCTS.filter((p) => p.image);
  const filtered =
    activeCategory === "all"
      ? WIRE_PRODUCTS
      : WIRE_PRODUCTS.filter((p) => p.category === activeCategory);

  return (
    <section id="products" className="section section-dark dot-bg-dark">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="eyebrow-mono">PRODUCT RANGE / {WIRE_PRODUCTS.length} LISTED GRADES</span>
            <h2 className="display-h2 light">
              Metallic wire precision, organized for every industry.
            </h2>
          </div>
          <p className="lead-text light-muted">
            Every product category below reflects the genuine Devaa Industries (M Wire) taxonomy —
            without invented specs, prices, or unverified certifications.
          </p>
        </div>

        {/* Featured Visual Cards */}
        <div className="featured-product-grid">
          {featured.map((item) => (
            <article
              key={item.id}
              className="featured-card"
              onMouseEnter={() => {
                if (item.finish !== "clay") onPreviewFinish(item.finish);
              }}
            >
              <div className="featured-media">
                <img src={item.image} alt={item.name} loading="lazy" />
                <span className="code-badge">{item.shortCode}</span>
              </div>
              <div className="featured-body">
                <span className="mono-xs accent-blue">{item.categoryLabel}</span>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <div className="featured-foot">
                  <span className="mono-xs muted-light">{item.application}</span>
                  <button
                    type="button"
                    className="inline-cta"
                    onClick={() => onEnquireProduct(item.name)}
                  >
                    Enquire <ArrowUpRight size={14} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Category Filter Tabs */}
        <div className="cat-tabs" role="tablist" aria-label="Filter wire categories">
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat.id}
              className={`cat-tab ${activeCategory === cat.id ? "is-active" : ""}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.label}
              <span className="tab-count">
                {cat.id === "all"
                  ? WIRE_PRODUCTS.length
                  : WIRE_PRODUCTS.filter((w) => w.category === cat.id).length}
              </span>
            </button>
          ))}
        </div>

        {/* Complete Wire Matrix */}
        <div className="wire-matrix">
          {filtered.map((product, idx) => (
            <article
              key={product.id}
              className="matrix-card"
              onMouseEnter={() => {
                if (product.finish !== "clay") onPreviewFinish(product.finish);
              }}
            >
              <div className="matrix-top">
                <span className="mono-xs muted-light">{String(idx + 1).padStart(2, "0")}</span>
                <span className="finish-badge">
                  <span className="finish-dot" style={{ background: FINISH_DOT[product.finish] }} />
                  {product.shortCode}
                </span>
              </div>
              <h4>{product.name}</h4>
              <p>{product.description}</p>
              <div className="matrix-foot">
                <span className="mono-xs">{product.application}</span>
                <button
                  type="button"
                  className="mini-enquire"
                  onClick={() => onEnquireProduct(product.name)}
                >
                  Quote →
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
