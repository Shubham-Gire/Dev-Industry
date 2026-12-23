import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Search, ShoppingCart, Plus, Minus, Check, Zap, Package } from "lucide-react";
import { WIRE_PRODUCTS, type WireCategory, type WireProduct } from "../data/devaaData";
import { useCart, type PackSize } from "../context/CartContext";

const AISLES: { id: WireCategory; aisle: string; title: string; subtitle: string; accent: string }[] = [
  {
    id: "stitching",
    aisle: "AISLE 01",
    title: "Stitching Wire",
    subtitle: "Flat coils engineered for automatic, semi-auto and box stitching machines",
    accent: "#239cc5"
  },
  {
    id: "book",
    aisle: "AISLE 02",
    title: "Book Stitching & Binding",
    subtitle: "Fine round galvanized spools & spiral wire for printing and stationery",
    accent: "#239cc5"
  },
  {
    id: "steel",
    aisle: "AISLE 03",
    title: "Mild Steel Wire",
    subtitle: "HB, HBB, furnace-annealed & binding wires for industrial forming and baling",
    accent: "#239cc5"
  },
  {
    id: "other",
    aisle: "AISLE 04",
    title: "Specialty & Construction",
    subtitle: "Spring, nails, spoke, profile, poultry mesh, cable armour & fencing wire",
    accent: "#239cc5"
  }
];

const PACK_SIZES: PackSize[] = ["2 kg Coil", "5 kg Coil", "25 kg Bundle", "Custom Lot"];

const FINISH_GRADIENT: Record<WireProduct["finish"], [string, string, string]> = {
  copper: ["#e8a882", "#b86b43", "#642f18"],
  brass: ["#f4e59e", "#c8a84e", "#6d5518"],
  gi: ["#eef2f6", "#b8bec4", "#5c6570"],
  steel: ["#ffffff", "#d1d9e2", "#687584"],
  clay: ["#f8fafc", "#cbd5e1", "#64748b"]
};

function CoilThumb({ product }: { product: WireProduct }) {
  if (product.id === "ntbc-brass") {
    return <img src="/assets/devaa-hd/ntbc-brass-pair-hd.jpg" alt={product.name} loading="lazy" />;
  }
  if (product.id === "hdgi-flat" || product.id === "rust-proof") {
    return <img src="/assets/devaa-hd/hdgi-silver-pair-hd.jpg" alt={product.name} loading="lazy" />;
  }
  if (product.id === "ccms-copper") {
    return <img src="/assets/devaa-hd/all-three-macro-hd.jpg" alt={product.name} loading="lazy" />;
  }
  const [hi, mid, lo] = FINISH_GRADIENT[product.finish];
  const gid = `cg-${product.id}`;
  return (
    <div className="svg-coil-stage" aria-hidden="true">
      <svg viewBox="0 0 180 120" fill="none">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="180" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={hi} />
            <stop offset="48%" stopColor={mid} />
            <stop offset="100%" stopColor={lo} />
          </linearGradient>
        </defs>
        <ellipse cx="90" cy="96" rx="58" ry="12" fill="rgba(15,23,42,0.12)" />
        <ellipse cx="90" cy="54" rx="52" ry="36" fill={`url(#${gid})`} />
        <ellipse cx="90" cy="54" rx="22" ry="15" fill="#f1f5f9" />
        <ellipse cx="90" cy="54" rx="44" ry="30" stroke="rgba(255,255,255,0.45)" strokeWidth="1.4" />
        <ellipse cx="90" cy="54" rx="36" ry="24" stroke="rgba(15,23,42,0.14)" strokeWidth="1.2" />
        <ellipse cx="90" cy="54" rx="29" ry="19" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" />
        <rect x="64" y="21" width="4" height="19" rx="2" fill="rgba(255,255,255,0.75)" />
        <rect x="112" y="21" width="4" height="19" rx="2" fill="rgba(255,255,255,0.75)" />
        <rect x="88" y="80" width="4" height="13" rx="2" fill="rgba(15,23,42,0.22)" />
      </svg>
      <span className="svg-coil-code">{product.shortCode}</span>
    </div>
  );
}

function ShelfProductCard({ product }: { product: WireProduct }) {
  const { addItem, openCart } = useCart();
  const [packSize, setPackSize] = useState<PackSize>("5 kg Coil");
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    addItem(product, packSize, qty);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const handleBuyNow = () => {
    addItem(product, packSize, qty);
    openCart();
  };

  return (
    <article className="shelf-card">
      <div className="shelf-media">
        <Link to={`/products/${product.id}`} className="shelf-media-link" aria-label={`View details for ${product.name}`}>
          <CoilThumb product={product} />
        </Link>
        <span className="shelf-badge">{product.shortCode}</span>
        <span className="shelf-stock">QUOTE REQUIRED</span>
      </div>

      <div className="shelf-body">
        <span className="shelf-cat">{product.application}</span>
        <h3 className="shelf-title">
          <Link to={`/products/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="shelf-desc">{product.description}</p>

        <div className="shelf-price-row">
          <div>
            <strong>Quote on Order</strong>
            <span>Factory-direct wholesale rate</span>
          </div>
          <select
            className="pack-select"
            value={packSize}
            onChange={(e) => setPackSize(e.target.value as PackSize)}
            aria-label={`Select pack size for ${product.name}`}
          >
            {PACK_SIZES.map((sz) => (
              <option key={sz} value={sz}>{sz}</option>
            ))}
          </select>
        </div>

        <div className="shelf-actions">
          <div className="qty-stepper" aria-label="Quantity selector">
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
              <Minus size={14} />
            </button>
            <span>{qty}</span>
            <button type="button" onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity">
              <Plus size={14} />
            </button>
          </div>

          <button
            type="button"
            className={`btn-add-cart ${justAdded ? "is-added" : ""}`}
            onClick={handleAdd}
          >
            {justAdded ? (
              <>
                <Check size={15} /> Added
              </>
            ) : (
              <>
                <ShoppingCart size={14} /> Add
              </>
            )}
          </button>
        </div>

        <button type="button" className="btn-buy-now" onClick={handleBuyNow}>
          <Zap size={14} /> Purchase / Order Now
        </button>
      </div>
    </article>
  );
}

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { items, totalUnits, openCart } = useCart();

  const initialCat = (searchParams.get("category") as "all" | WireCategory) || "all";
  const [activeAisle, setActiveAisle] = useState<"all" | WireCategory>(
    AISLES.some((a) => a.id === initialCat) ? initialCat : "all"
  );
  const [query, setQuery] = useState("");

  useEffect(() => {
    const paramCat = searchParams.get("category") as "all" | WireCategory | null;
    if (paramCat && AISLES.some((a) => a.id === paramCat)) {
      setActiveAisle(paramCat);
    }
  }, [searchParams]);

  const selectAisle = (cat: "all" | WireCategory) => {
    setActiveAisle(cat);
    if (cat === "all") setSearchParams({});
    else setSearchParams({ category: cat });
  };

  const q = query.trim().toLowerCase();
  const matchProduct = (p: WireProduct) =>
    !q ||
    p.name.toLowerCase().includes(q) ||
    p.shortCode.toLowerCase().includes(q) ||
    p.description.toLowerCase().includes(q) ||
    p.application.toLowerCase().includes(q);

  const visibleAisles = AISLES.filter((a) => activeAisle === "all" || a.id === activeAisle).map(
    (aisle) => ({
      ...aisle,
      products: WIRE_PRODUCTS.filter((p) => p.category === aisle.id && matchProduct(p))
    })
  );

  const totalMatches = visibleAisles.reduce((sum, a) => sum + a.products.length, 0);

  return (
    <div className="store-page">
      <section className="store-hero">
        <div className="container">
          <div className="store-hero-top">
            <div>
              <span className="store-pill">
                <Package size={13} /> M WIRE / PRODUCT CATALOGUE
              </span>
              <h1 className="store-title">Engineered wire.<br /><span>Ready for production.</span></h1>
              <p className="store-sub">
                Specify your application, select a format, and send a consolidated factory quotation.
              </p>
            </div>

            <button type="button" className="store-cart-tile" onClick={openCart}>
              <div className="tile-icon">
                <ShoppingCart size={22} />
                {totalUnits > 0 && <span className="tile-count">{totalUnits}</span>}
              </div>
              <div>
                <strong>{items.length === 0 ? "No items selected" : `${totalUnits} units selected`}</strong>
                <span>{items.length === 0 ? "Build your enquiry" : "Review enquiry →"}</span>
              </div>
            </button>
          </div>

          {/* Search + Aisle Quick-Jump Strip */}
          <div className="store-toolbar">
            <div className="store-search">
              <Search size={17} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search product name, finish or application..."
                aria-label="Search store room products"
              />
            </div>

            <div className="aisle-chips" role="group" aria-label="Filter store aisles">
              <button
                type="button"
                className={`aisle-chip ${activeAisle === "all" ? "is-active" : ""}`}
                aria-pressed={activeAisle === "all"}
                onClick={() => selectAisle("all")}
              >
                All Aisles ({WIRE_PRODUCTS.length})
              </button>
              {AISLES.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className={`aisle-chip ${activeAisle === a.id ? "is-active" : ""}`}
                  aria-pressed={activeAisle === a.id}
                  onClick={() => selectAisle(a.id)}
                >
                  {a.aisle}: {a.title.replace(" Bay", "")}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* DMart-Style Walk-In Store Room Aisles */}
      <section className="store-floor">
        <div className="container">
          <div className="catalogue-status">
            <span>{totalMatches.toString().padStart(2, "0")} MATCHING PRODUCTS</span>
            <span>FACTORY-DIRECT / WHOLESALE ENQUIRY</span>
          </div>
          {totalMatches === 0 ? (
            <div className="store-empty">
              <p>No wire products matched “{query}”.</p>
              <button
                type="button"
                className="btn-primary btn-sm"
                onClick={() => {
                  setQuery("");
                  selectAisle("all");
                }}
              >
                Show All Aisles
              </button>
            </div>
          ) : (
            visibleAisles.map(
              (aisle) =>
                aisle.products.length > 0 && (
                  <div key={aisle.id} className="aisle-room">
                    <div className="aisle-sign" style={{ borderLeftColor: aisle.accent }}>
                      <div className="aisle-sign-left">
                        <span className="aisle-code" style={{ background: aisle.accent }}>
                          {aisle.aisle}
                        </span>
                        <div>
                          <h2>{aisle.title}</h2>
                          <p>{aisle.subtitle}</p>
                        </div>
                      </div>
                      <span className="aisle-count">{aisle.products.length} ITEMS</span>
                    </div>

                    <div className="shelf-bay">
                      {aisle.products.map((product) => (
                        <ShelfProductCard key={product.id} product={product} />
                      ))}
                    </div>
                  </div>
                )
            )
          )}
        </div>
      </section>

      {/* Sticky Bottom Mini Checkout Bar when Cart has items */}
      {items.length > 0 && (
        <div className="floating-cart-bar">
          <div className="container floating-cart-inner">
            <div>
              <strong>{items.length} products · {totalUnits} total packs</strong>
              <span>Wholesale proforma invoice ready</span>
            </div>
            <button type="button" className="btn-purchase-bar" onClick={openCart}>
              <ShoppingCart size={16} /> View Cart &amp; Purchase →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
