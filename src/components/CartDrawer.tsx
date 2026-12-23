import { useEffect, useRef, useState } from "react";
import { X, Plus, Minus, Trash2, ShoppingBag, Mail, MessageSquare, CheckCircle2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import { COMPANY } from "../data/devaaData";
import { SITE_CONFIG } from "../config/siteConfig";

const FINISH_COLOR: Record<string, string> = {
  gi: "#b8bec4",
  brass: "#c8a84e",
  copper: "#b86b43",
  steel: "#dce3ea",
  clay: "#cbd5e1"
};

export function CartDrawer() {
  const { items, isOpen, totalUnits, closeCart, updateQty, removeItem, clearCart } = useCart();
  const drawerRef = useRef<HTMLElement>(null);
  const closeCartRef = useRef(closeCart);
  closeCartRef.current = closeCart;

  const [buyer, setBuyer] = useState({
    name: "",
    company: "",
    phone: "",
    city: "",
    note: ""
  });
  const [error, setError] = useState("");
  const [orderReady, setOrderReady] = useState<{ mailto: string; whatsapp: string; summary: string } | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCartRef.current();
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    drawerRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      setError("Add at least one wire item from the aisles before purchasing.");
      return;
    }
    if (!buyer.name.trim() || !buyer.phone.trim()) {
      setError("Enter your name and phone/WhatsApp number to prepare your order.");
      return;
    }
    setError("");

    const lines = items.map(
      (item, idx) =>
        `${idx + 1}. ${item.name} [${item.shortCode}] — ${item.packSize} × ${item.quantity}`
    );

    const summary = [
      `M WIRE — PURCHASE / ORDER REQUEST`,
      `Buyer: ${buyer.name}${buyer.company ? ` (${buyer.company})` : ""}`,
      `Phone: ${buyer.phone}`,
      buyer.city ? `Delivery City: ${buyer.city}` : null,
      ``,
      `ITEMS (${totalUnits} total packs):`,
      ...lines,
      buyer.note ? `\nNotes: ${buyer.note}` : null,
      ``,
      `Please confirm live unit rates, GST, and dispatch schedule.`
    ]
      .filter((l) => l !== null)
      .join("\n");

    setOrderReady({
      summary,
      mailto: `mailto:${COMPANY.email}?subject=${encodeURIComponent(
        `Purchase Order Request — ${buyer.name} (${totalUnits} packs)`
      )}&body=${encodeURIComponent(summary)}`,
      whatsapp: SITE_CONFIG.buildWhatsAppUrl(summary)
    });
  };

  return (
    <div className="cart-overlay" role="dialog" aria-modal="true" aria-label="Wire Order Cart" onClick={closeCart}>
      <aside ref={drawerRef} className="cart-drawer" tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        <div className="cart-head">
          <div className="cart-head-title">
            <ShoppingBag size={18} />
            <div>
              <strong>Your Wire Cart</strong>
              <span>{items.length} products · {totalUnits} packs selected</span>
            </div>
          </div>
          <button type="button" className="cart-close" onClick={closeCart} aria-label="Close cart">
            <X size={18} />
          </button>
        </div>

        <div className="cart-body">
          {items.length === 0 ? (
            <div className="cart-empty">
              <ShoppingBag size={36} strokeWidth={1.5} />
              <h4>Your cart is empty</h4>
              <p>Walk through the M Wire store aisles and tap <strong>Add to Cart</strong> on any wire roll.</p>
            </div>
          ) : (
            <>
              <div className="cart-items-list">
                {items.map((item) => (
                  <div key={item.key} className="cart-item-row">
                    <span
                      className="cart-item-swatch"
                      style={{ background: FINISH_COLOR[item.finish] || "#b8bec4" }}
                    />
                    <div className="cart-item-info">
                      <strong>{item.name}</strong>
                      <span className="cart-item-meta">
                        {item.shortCode} · {item.packSize} · Rate on Confirmation
                      </span>
                      <div className="cart-qty-row">
                        <div className="qty-stepper sm">
                          <button type="button" onClick={() => updateQty(item.key, -1)} aria-label="Decrease quantity">
                            <Minus size={13} />
                          </button>
                          <span>{item.quantity}</span>
                          <button type="button" onClick={() => updateQty(item.key, 1)} aria-label="Increase quantity">
                            <Plus size={13} />
                          </button>
                        </div>
                        <button
                          type="button"
                          className="cart-remove"
                          onClick={() => removeItem(item.key)}
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-summary-bar">
                <div>
                  <span>Total Packs</span>
                  <strong>{totalUnits}</strong>
                </div>
                <button type="button" className="cart-clear-btn" onClick={() => { clearCart(); setOrderReady(null); }}>
                  Clear Cart
                </button>
              </div>

              <p className="cart-pricing-note">
                Wholesale wire rates vary by gauge and daily steel pricing. Our team will confirm
                current rates, GST, and dispatch timing with you.
              </p>

              <form className="cart-checkout-form" onSubmit={handleCheckout}>
                <h4>Complete Purchase Request</h4>
                <div className="cart-input-grid">
                  <input
                    type="text"
                    placeholder="Full Name *"
                    value={buyer.name}
                    onChange={(e) => setBuyer({ ...buyer, name: e.target.value })}
                    required
                  />
                  <input
                    type="tel"
                    placeholder="Phone / WhatsApp *"
                    value={buyer.phone}
                    onChange={(e) => setBuyer({ ...buyer, phone: e.target.value })}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Company Name"
                    value={buyer.company}
                    onChange={(e) => setBuyer({ ...buyer, company: e.target.value })}
                  />
                  <input
                    type="text"
                    placeholder="Delivery City"
                    value={buyer.city}
                    onChange={(e) => setBuyer({ ...buyer, city: e.target.value })}
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Optional note (e.g. exact flat size 20×25, GST needed)"
                  value={buyer.note}
                  onChange={(e) => setBuyer({ ...buyer, note: e.target.value })}
                />

                {error && <p className="form-error">{error}</p>}

                <button type="submit" className="btn-purchase-full">
                  Confirm &amp; Proceed to Purchase ({totalUnits} {totalUnits === 1 ? "Pack" : "Packs"})
                </button>
              </form>

              {orderReady && (
                <div className="order-ready-box" role="status">
                  <div className="order-ready-head">
                    <CheckCircle2 size={18} />
                    <strong>Purchase Order Ready to Dispatch!</strong>
                  </div>
                  <p>Send your cart directly to Devaa Industries to lock rates &amp; dispatch:</p>
                  <div className="dispatch-actions">
                    <a
                      href={orderReady.whatsapp}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-brass btn-sm"
                    >
                      <MessageSquare size={14} /> Purchase via WhatsApp
                    </a>
                    <a href={orderReady.mailto} className="btn-glass btn-sm">
                      <Mail size={14} /> Purchase via Email
                    </a>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
