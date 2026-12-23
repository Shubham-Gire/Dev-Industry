import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ShoppingCart, Zap, MessageCircle, Plus, Minus, Check, ShieldCheck } from "lucide-react";
import { WIRE_PRODUCTS, type WireProduct } from "../data/devaaData";
import { useCart, type PackSize } from "../context/CartContext";
import { SITE_CONFIG } from "../config/siteConfig";

const PACK_SIZES: PackSize[] = ["2 kg Coil", "5 kg Coil", "25 kg Bundle", "Custom Lot"];

function resolveProductImage(product: WireProduct): string {
  if (product.id === "ntbc-brass") return "/assets/devaa-hd/ntbc-brass-pair-hd.jpg";
  if (product.id === "hdgi-flat" || product.id === "rust-proof") return "/assets/devaa-hd/hdgi-silver-pair-hd.jpg";
  if (product.id === "ccms-copper") return "/assets/devaa-hd/all-three-macro-hd.jpg";
  return "/assets/devaa-hd/banner-all-hd.jpg";
}

export function ProductDetailPage() {
  const { productId } = useParams();
  const { addItem, openCart } = useCart();

  const product = WIRE_PRODUCTS.find((p) => p.id === productId);
  const [packSize, setPackSize] = useState<PackSize>("5 kg Coil");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product) {
    return (
      <section className="section section-pearl" style={{ paddingTop: 180, textAlign: "center" }}>
        <div className="container">
          <h1 className="display-h2 dark">Product not found</h1>
          <p className="lead-text dark-muted" style={{ margin: "14px auto 26px", maxWidth: 460 }}>
            Browse our full M Wire Store Room to pick from all {WIRE_PRODUCTS.length} documented wire products.
          </p>
          <Link to="/products" className="btn-primary">Back to Products</Link>
        </div>
      </section>
    );
  }

  const related = WIRE_PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  const waUrl = SITE_CONFIG.buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.companyName}, I am interested in your ${product.name} [${product.shortCode}] (${packSize} × ${qty}). Please share the product details, specifications and quotation.`
  );

  const handleAdd = () => {
    addItem(product, packSize, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  const handleBuy = () => {
    addItem(product, packSize, qty);
    openCart();
  };

  return (
    <div className="store-page">
      <section className="detail-section">
        <div className="container">
          <Link to="/products" className="detail-back">
            <ArrowLeft size={16} /> Back to M Wire Store Room
          </Link>

          <div className="detail-grid">
            <div className="detail-media">
              <img src={resolveProductImage(product)} alt={product.name} />
              <span className="shelf-badge">{product.shortCode}</span>
            </div>

            <div className="detail-info">
              <span className="store-pill">{product.categoryLabel.toUpperCase()}</span>
              <h1 className="detail-title">{product.name}</h1>
              <p className="detail-desc">{product.description}</p>

              <div className="detail-meta-grid">
                <div className="detail-meta-box">
                  <span className="mono-xs dark-subtle">PRODUCT CODE</span>
                  <strong>{product.shortCode}</strong>
                </div>
                <div className="detail-meta-box">
                  <span className="mono-xs dark-subtle">PRIMARY APPLICATION</span>
                  <strong>{product.application}</strong>
                </div>
                <div className="detail-meta-box">
                  <span className="mono-xs dark-subtle">PRICING</span>
                  <strong>Quote on Order</strong>
                </div>
                <div className="detail-meta-box">
                  <span className="mono-xs dark-subtle">DISPATCH</span>
                  <strong>MIDC Ahmednagar</strong>
                </div>
              </div>

              <div className="detail-controls">
                <div>
                  <span className="mono-xs dark-subtle" style={{ display: "block", marginBottom: 6 }}>
                    SELECT PACK SIZE
                  </span>
                  <div className="detail-pack-row">
                    {PACK_SIZES.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        className={`aisle-chip ${packSize === sz ? "is-active" : ""}`}
                        onClick={() => setPackSize(sz)}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="detail-buy-row">
                  <div className="qty-stepper">
                    <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
                      <Minus size={15} />
                    </button>
                    <span>{qty}</span>
                    <button type="button" onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity">
                      <Plus size={15} />
                    </button>
                  </div>

                  <button type="button" className={`btn-add-cart ${added ? "is-added" : ""}`} onClick={handleAdd}>
                    {added ? <><Check size={16} /> Added to Cart</> : <><ShoppingCart size={16} /> Add to Cart</>}
                  </button>

                  <button type="button" className="btn-buy-now detail-buy-btn" onClick={handleBuy}>
                    <Zap size={15} /> Purchase / Order Now
                  </button>
                </div>

                <a href={waUrl} target="_blank" rel="noreferrer" className="btn-wa-product">
                  <MessageCircle size={17} /> Enquire This Product on WhatsApp
                </a>
              </div>

              <p className="detail-trust">
                <ShieldCheck size={15} /> Verified product listing from Devaa Industries (Est. 1989). Exact gauge tolerances &amp; pricing confirmed on quotation.
              </p>
            </div>
          </div>

          {related.length > 0 && (
            <div style={{ marginTop: 64 }}>
              <h2 className="display-h2 dark" style={{ fontSize: "1.6rem", marginBottom: 20 }}>
                More in {product.categoryLabel}
              </h2>
              <div className="shelf-bay">
                {related.map((rel) => (
                  <Link key={rel.id} to={`/products/${rel.id}`} className="shelf-card" style={{ padding: 18 }}>
                    <span className="shelf-cat">{rel.shortCode}</span>
                    <h3 className="shelf-title">{rel.name}</h3>
                    <p className="shelf-desc" style={{ marginBottom: 0 }}>{rel.application}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
