import { useEffect, useRef, useState } from "react";
import { X, Plus, Minus, Trash2, ShoppingBag, Mail, MessageSquare, CheckCircle2, FileDown } from "lucide-react";
import { useCart } from "../context/CartContext";
import { COMPANY } from "../data/devaaData";
import { SITE_CONFIG } from "../config/siteConfig";
import { generateOrderPdf, triggerPdfDownload, type GeneratedOrderPdf } from "../utils/orderPdf";
import { validateBuyerOrderForm, type FieldErrors } from "../utils/formValidation";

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
    note: "",
    website: "" // honeypot spam guard
  });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<"name" | "phone" | "company" | "city" | "note">>({});
  const [pdfNotice, setPdfNotice] = useState("");
  const [orderReady, setOrderReady] = useState<{
    mailto: string;
    whatsapp: string;
    summary: string;
    pdf: GeneratedOrderPdf;
  } | null>(null);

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

  const updateBuyerField = (field: keyof typeof buyer, value: string) => {
    setBuyer((prev) => ({ ...prev, [field]: value }));
    if (field !== "website" && fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (error) setError("");
  };

  const handleCheckout = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (buyer.website.trim()) return; // silent honeypot block
    if (items.length === 0) {
      setError("Add at least one wire item from the aisles before purchasing.");
      setOrderReady(null);
      return;
    }

    const validation = validateBuyerOrderForm(buyer);
    setFieldErrors(validation);
    const firstKey = Object.keys(validation)[0] as keyof typeof validation | undefined;
    if (firstKey) {
      setError("Please fix the highlighted fields below to generate your order PDF.");
      setOrderReady(null);
      e.currentTarget.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus();
      return;
    }

    setError("");
    setPdfNotice("");

    const pdf = generateOrderPdf(items, buyer, totalUnits);

    const lines = items.map(
      (item, idx) =>
        `${idx + 1}. ${item.name} [${item.shortCode}] — ${item.packSize} × ${item.quantity}`
    );

    const summary = [
      `M WIRE — PURCHASE / ORDER REQUEST (${pdf.refId})`,
      `Buyer: ${buyer.name}${buyer.company ? ` (${buyer.company})` : ""}`,
      `Phone: ${buyer.phone}`,
      buyer.city ? `Delivery City: ${buyer.city}` : null,
      ``,
      `ITEMS (${totalUnits} total packs):`,
      ...lines,
      buyer.note ? `\nNotes: ${buyer.note}` : null,
      ``,
      `Order PDF (${pdf.filename}) attached.`,
      `Please confirm live unit rates, GST, and dispatch schedule.`
    ]
      .filter((l) => l !== null)
      .join("\n");

    setOrderReady({
      summary,
      pdf,
      mailto: `mailto:${COMPANY.email}?subject=${encodeURIComponent(
        `Purchase Order Request ${pdf.refId} — ${buyer.name} (${totalUnits} packs)`
      )}&body=${encodeURIComponent(summary)}`,
      whatsapp: SITE_CONFIG.buildWhatsAppUrl(summary)
    });
  };

  const handleDownloadPdfOnly = () => {
    if (!orderReady) return;
    triggerPdfDownload(orderReady.pdf.blob, orderReady.pdf.filename);
    setPdfNotice(`Downloaded ${orderReady.pdf.filename}. Attach it in WhatsApp or Email.`);
  };

  const handleWhatsAppWithPdf = async () => {
    if (!orderReady) return;
    const { file, blob, filename } = orderReady.pdf;

    // On phones supporting Web Share with files, open native share sheet with the actual PDF attached.
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function" &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({
          files: [file],
          title: `Devaa Industries Order ${orderReady.pdf.refId}`,
          text: orderReady.summary
        });
        setPdfNotice("PDF shared! Choose WhatsApp and send to Devaa Industries.");
        return;
      } catch (err) {
        // User cancelled share dialog — don't force an extra popup unless it wasn't an AbortError.
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }

    // Desktop fallback: download the branded PDF immediately and open WhatsApp Web prefilled.
    triggerPdfDownload(blob, filename);
    window.open(orderReady.whatsapp, "_blank", "noopener,noreferrer");
    setPdfNotice(`Downloaded ${filename}. Just drag & drop it into the open WhatsApp chat.`);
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

              <form className="cart-checkout-form" onSubmit={handleCheckout} noValidate>
                <h4>Complete Purchase Request</h4>
                {/* Honeypot anti-spam field */}
                <input
                  type="text"
                  name="website"
                  value={buyer.website}
                  onChange={(e) => updateBuyerField("website", e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hp-field"
                  aria-hidden="true"
                />
                <div className="cart-input-grid">
                  <div className="cart-field-wrap">
                    <input
                      type="text"
                      name="name"
                      placeholder="Full Name *"
                      value={buyer.name}
                      onChange={(e) => updateBuyerField("name", e.target.value)}
                      className={fieldErrors.name ? "is-invalid" : ""}
                      aria-invalid={Boolean(fieldErrors.name)}
                    />
                    {fieldErrors.name && <span className="field-err-msg">{fieldErrors.name}</span>}
                  </div>
                  <div className="cart-field-wrap">
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Phone / WhatsApp *"
                      value={buyer.phone}
                      onChange={(e) => updateBuyerField("phone", e.target.value)}
                      className={fieldErrors.phone ? "is-invalid" : ""}
                      aria-invalid={Boolean(fieldErrors.phone)}
                    />
                    {fieldErrors.phone && <span className="field-err-msg">{fieldErrors.phone}</span>}
                  </div>
                  <div className="cart-field-wrap">
                    <input
                      type="text"
                      name="company"
                      placeholder="Company Name"
                      value={buyer.company}
                      onChange={(e) => updateBuyerField("company", e.target.value)}
                      className={fieldErrors.company ? "is-invalid" : ""}
                      aria-invalid={Boolean(fieldErrors.company)}
                    />
                    {fieldErrors.company && <span className="field-err-msg">{fieldErrors.company}</span>}
                  </div>
                  <div className="cart-field-wrap">
                    <input
                      type="text"
                      name="city"
                      placeholder="Delivery City"
                      value={buyer.city}
                      onChange={(e) => updateBuyerField("city", e.target.value)}
                      className={fieldErrors.city ? "is-invalid" : ""}
                      aria-invalid={Boolean(fieldErrors.city)}
                    />
                    {fieldErrors.city && <span className="field-err-msg">{fieldErrors.city}</span>}
                  </div>
                </div>
                <div className="cart-field-wrap">
                  <textarea
                    rows={2}
                    name="note"
                    maxLength={1000}
                    placeholder="Optional note (e.g. exact flat size 20×25, GST needed)"
                    value={buyer.note}
                    onChange={(e) => updateBuyerField("note", e.target.value)}
                    className={fieldErrors.note ? "is-invalid" : ""}
                    aria-invalid={Boolean(fieldErrors.note)}
                  />
                  {fieldErrors.note && <span className="field-err-msg">{fieldErrors.note}</span>}
                </div>

                {error && <p className="form-error" role="alert">{error}</p>}

                <button type="submit" className="btn-purchase-full">
                  Confirm &amp; Proceed to Purchase ({totalUnits} {totalUnits === 1 ? "Pack" : "Packs"})
                </button>
              </form>

              {orderReady && (
                <div className="order-ready-box" role="status">
                  <div className="order-ready-head">
                    <CheckCircle2 size={18} />
                    <strong>Order PDF Ready ({orderReady.pdf.refId})</strong>
                  </div>
                  <p>Send your branded order PDF directly to Devaa Industries to confirm rates &amp; dispatch:</p>
                  <div className="dispatch-actions">
                    <button
                      type="button"
                      className="btn-brass btn-sm"
                      onClick={handleWhatsAppWithPdf}
                    >
                      <MessageSquare size={14} /> Send PDF via WhatsApp
                    </button>
                    <button
                      type="button"
                      className="btn-glass btn-sm"
                      onClick={handleDownloadPdfOnly}
                    >
                      <FileDown size={14} /> Download PDF
                    </button>
                    <a href={orderReady.mailto} className="btn-glass btn-sm">
                      <Mail size={14} /> Email
                    </a>
                  </div>
                  <p className="cart-pdf-hint">
                    {pdfNotice ||
                      "On supported phones, this opens Share with your PDF attached. On desktop, the PDF downloads automatically to attach in WhatsApp chat."}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
