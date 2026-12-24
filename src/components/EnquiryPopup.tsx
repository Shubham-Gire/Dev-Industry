import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { X, ArrowRight, Mail, MessageSquare } from "lucide-react";
import { COMPANY, WIRE_PRODUCTS } from "../data/devaaData";
import { SITE_CONFIG } from "../config/siteConfig";
import { validateContactEnquiryForm, type FieldErrors } from "../utils/formValidation";

const POPUP_DELAY_MS = 15_000;
const DISMISS_STORAGE_KEY = "devaa_enquiry_popup_dismissed";

export function EnquiryPopup() {
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const hasTriggeredRef = useRef(false);

  const [formData, setFormData] = useState({
    name: "",
    company: "",
    phone: "",
    email: "",
    product: WIRE_PRODUCTS[0].name,
    quantity: "",
    message: "",
    website: "" // honeypot anti-spam field
  });
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<
    FieldErrors<"name" | "company" | "phone" | "email" | "quantity" | "message">
  >({});
  const [dispatchReady, setDispatchReady] = useState<{ mailto: string; whatsapp: string } | null>(null);

  // Trigger 15 seconds after the visitor first scrolls (once per session, skipped on /contact)
  useEffect(() => {
    if (hasTriggeredRef.current) return;
    if (pathname === "/contact") return;

    try {
      if (sessionStorage.getItem(DISMISS_STORAGE_KEY) === "1") return;
    } catch {
      // sessionStorage may be blocked in strict privacy modes
    }

    let timerId: number | null = null;
    let started = false;

    const tryOpen = () => {
      if (hasTriggeredRef.current) return;
      if (window.location.pathname === "/contact") return;
      // If Cart Drawer is open right now, wait briefly and check again
      if (document.querySelector(".cart-overlay")) {
        timerId = window.setTimeout(tryOpen, 2500);
        return;
      }
      hasTriggeredRef.current = true;
      setIsOpen(true);
    };

    const onScroll = () => {
      if (started || window.scrollY < 40) return;
      started = true;
      window.removeEventListener("scroll", onScroll);
      timerId = window.setTimeout(tryOpen, POPUP_DELAY_MS);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    // If the user is already scrolled down on load/navigation, start the 15s timer right away
    if (window.scrollY >= 40) {
      onScroll();
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [pathname]);

  // Close automatically if the user navigates to /contact
  useEffect(() => {
    if (pathname === "/contact" && isOpen) {
      setIsOpen(false);
    }
  }, [pathname, isOpen]);

  // Lock body scroll & handle Escape key while popup is open
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
    try {
      sessionStorage.setItem(DISMISS_STORAGE_KEY, "1");
    } catch {
      // ignore storage failure
    }
  };

  const updateField = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (field !== "website" && field !== "product" && fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formError) setFormError("");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (formData.website.trim()) return;

    const validation = validateContactEnquiryForm(formData);
    setFieldErrors(validation);
    const firstKey = Object.keys(validation)[0] as keyof typeof validation | undefined;
    if (firstKey) {
      setFormError("Please fix the highlighted fields above before sending.");
      setDispatchReady(null);
      e.currentTarget.querySelector<HTMLElement>(`[name="popup_${firstKey}"]`)?.focus();
      return;
    }

    setFormError("");
    const bodyText = [
      `Quick Wire Enquiry — Devaa Industries (M Wire)`,
      `Name: ${formData.name.trim()}`,
      formData.company.trim() ? `Company: ${formData.company.trim()}` : null,
      `Phone: ${formData.phone.trim()}`,
      formData.email.trim() ? `Email: ${formData.email.trim()}` : null,
      `Product: ${formData.product}`,
      formData.quantity.trim() ? `Quantity / Gauge: ${formData.quantity.trim()}` : null,
      formData.message.trim() ? `Message: ${formData.message.trim()}` : null
    ]
      .filter(Boolean)
      .join("\n");

    setDispatchReady({
      mailto: `mailto:${COMPANY.email}?subject=${encodeURIComponent(
        `Enquiry: ${formData.product} — ${formData.name.trim()}`
      )}&body=${encodeURIComponent(bodyText)}`,
      whatsapp: SITE_CONFIG.buildWhatsAppUrl(bodyText)
    });

    try {
      sessionStorage.setItem(DISMISS_STORAGE_KEY, "1");
    } catch {
      // ignore storage failure
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="enq-popup-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enq-popup-title"
      onClick={handleClose}
    >
      <div
        ref={dialogRef}
        className="enq-popup-card"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="enq-popup-head">
          <div>
            <span className="enq-popup-eyebrow">DIRECT FACTORY DESK · EST. 1989</span>
            <h2 id="enq-popup-title">
              SEND AN <span>ENQUIRY.</span>
            </h2>
          </div>
          <button
            type="button"
            className="enq-popup-close"
            onClick={handleClose}
            aria-label="Close enquiry popup"
          >
            <X size={18} />
          </button>
        </div>

        <p className="enq-popup-sub">
          Need stitching wire rates, gauges, or sample coils? Share your requirement and our MIDC
          Ahmednagar team will reply promptly.
        </p>

        <form className="enq-popup-form" onSubmit={handleSubmit} noValidate>
          <input
            type="text"
            name="website"
            value={formData.website}
            onChange={(e) => updateField("website", e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            className="hp-field"
            aria-hidden="true"
          />

          <div className="enq-popup-grid">
            <label className="atp-field">
              <span className="atp-field-label">
                <span className="atp-field-num">01</span> FULL NAME <em className="atp-req">*</em>
              </span>
              <span className={`atp-input-wrap ${fieldErrors.name ? "is-invalid" : ""}`}>
                <input
                  type="text"
                  name="popup_name"
                  placeholder="Your full name"
                  value={formData.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.name)}
                />
              </span>
              {fieldErrors.name && <span className="field-err-msg">{fieldErrors.name}</span>}
            </label>

            <label className="atp-field">
              <span className="atp-field-label">
                <span className="atp-field-num">02</span> PHONE / WHATSAPP{" "}
                <em className="atp-req">*</em>
              </span>
              <span className={`atp-input-wrap ${fieldErrors.phone ? "is-invalid" : ""}`}>
                <input
                  type="tel"
                  name="popup_phone"
                  placeholder="+91 XXXXX XXXXX"
                  value={formData.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.phone)}
                />
              </span>
              {fieldErrors.phone && <span className="field-err-msg">{fieldErrors.phone}</span>}
            </label>

            <label className="atp-field">
              <span className="atp-field-label">
                <span className="atp-field-num">03</span> COMPANY
              </span>
              <span className={`atp-input-wrap ${fieldErrors.company ? "is-invalid" : ""}`}>
                <input
                  type="text"
                  name="popup_company"
                  placeholder="Organization"
                  value={formData.company}
                  onChange={(e) => updateField("company", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.company)}
                />
              </span>
              {fieldErrors.company && <span className="field-err-msg">{fieldErrors.company}</span>}
            </label>

            <label className="atp-field">
              <span className="atp-field-label">
                <span className="atp-field-num">04</span> PRODUCT
              </span>
              <span className="atp-input-wrap">
                <select
                  name="popup_product"
                  value={formData.product}
                  onChange={(e) => updateField("product", e.target.value)}
                >
                  {WIRE_PRODUCTS.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </span>
            </label>

            <label className="atp-field atp-field--full">
              <span className="atp-field-label">
                <span className="atp-field-num">05</span> MESSAGE / QUANTITY
              </span>
              <span className={`atp-input-wrap ${fieldErrors.message ? "is-invalid" : ""}`}>
                <textarea
                  rows={2}
                  name="popup_message"
                  maxLength={1000}
                  placeholder="e.g. 500 kg · 20×25 flat wire, delivery to Pune..."
                  value={formData.message}
                  onChange={(e) => updateField("message", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.message)}
                />
              </span>
              {fieldErrors.message && <span className="field-err-msg">{fieldErrors.message}</span>}
            </label>
          </div>

          {formError && (
            <p className="atp-form-error" role="alert">
              {formError}
            </p>
          )}

          <div className="enq-popup-foot">
            <span className="enq-popup-privacy">
              Direct dispatch · <Link to="/privacy" onClick={handleClose}>Privacy Policy</Link>
            </span>
            <button type="submit" className="atp-submit-btn">
              SEND ENQUIRY <ArrowRight size={15} />
            </button>
          </div>

          {dispatchReady && (
            <div className="atp-dispatch-box" role="status">
              <p>Enquiry ready — choose how to send it directly to Devaa Industries:</p>
              <div className="atp-dispatch-actions">
                <a
                  href={dispatchReady.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="atp-btn atp-btn-blue"
                  onClick={handleClose}
                >
                  <MessageSquare size={14} /> SEND VIA WHATSAPP
                </a>
                <a
                  href={dispatchReady.mailto}
                  className="atp-btn atp-btn-outline"
                  onClick={handleClose}
                >
                  <Mail size={14} /> OPEN IN EMAIL
                </a>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
