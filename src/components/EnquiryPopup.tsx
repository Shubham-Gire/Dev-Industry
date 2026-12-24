import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { X, ArrowRight, Mail, MessageSquare, FileDown, CheckCircle2 } from "lucide-react";
import { COMPANY, WIRE_PRODUCTS } from "../data/devaaData";
import { SITE_CONFIG } from "../config/siteConfig";
import { validateContactEnquiryForm, type FieldErrors } from "../utils/formValidation";
import { generateEnquiryPdf, triggerPdfDownload, type GeneratedOrderPdf } from "../utils/orderPdf";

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
    hpField: "" // honeypot anti-spam field (autofill-safe name)
  });
  const [formError, setFormError] = useState("");
  const [pdfNotice, setPdfNotice] = useState("");
  const [fieldErrors, setFieldErrors] = useState<
    FieldErrors<"name" | "company" | "phone" | "email" | "quantity" | "message">
  >({});
  const [dispatchReady, setDispatchReady] = useState<{
    mailto: string;
    whatsapp: string;
    summary: string;
    pdf: GeneratedOrderPdf;
  } | null>(null);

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
    if (field !== "hpField" && field !== "product" && fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formError) setFormError("");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (formData.hpField.trim()) return;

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
    setPdfNotice("");

    const pdf = generateEnquiryPdf({
      name: formData.name.trim(),
      company: formData.company.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      product: formData.product,
      quantity: formData.quantity.trim(),
      message: formData.message.trim()
    });

    const bodyText = [
      `Quick Wire Enquiry — Devaa Industries (M Wire) (${pdf.refId})`,
      `Name: ${formData.name.trim()}`,
      formData.company.trim() ? `Company: ${formData.company.trim()}` : null,
      `Phone: ${formData.phone.trim()}`,
      formData.email.trim() ? `Email: ${formData.email.trim()}` : null,
      `Product: ${formData.product}`,
      formData.quantity.trim() ? `Quantity / Gauge: ${formData.quantity.trim()}` : null,
      formData.message.trim() ? `Message: ${formData.message.trim()}` : null,
      ``,
      `Enquiry PDF (${pdf.filename}) attached.`
    ]
      .filter((line) => line !== null)
      .join("\n");

    setDispatchReady({
      summary: bodyText,
      pdf,
      mailto: `mailto:${COMPANY.email}?subject=${encodeURIComponent(
        `Enquiry ${pdf.refId}: ${formData.product} — ${formData.name.trim()}`
      )}&body=${encodeURIComponent(bodyText)}`,
      whatsapp: SITE_CONFIG.buildWhatsAppUrl(bodyText)
    });

    try {
      sessionStorage.setItem(DISMISS_STORAGE_KEY, "1");
    } catch {
      // ignore storage failure
    }
  };

  const handleDownloadPdfOnly = () => {
    if (!dispatchReady) return;
    triggerPdfDownload(dispatchReady.pdf.blob, dispatchReady.pdf.filename);
    setPdfNotice(`Downloaded ${dispatchReady.pdf.filename}. Attach it in WhatsApp or Email.`);
  };

  const handleWhatsAppWithPdf = () => {
    if (!dispatchReady) return;
    const { blob, filename } = dispatchReady.pdf;

    // Always download the branded PDF and open WhatsApp directly to Devaa Industries' number.
    triggerPdfDownload(blob, filename);
    window.open(dispatchReady.whatsapp, "_blank", "noopener,noreferrer");
    setPdfNotice(`Downloaded ${filename} and opened WhatsApp to ${SITE_CONFIG.primaryPhone}. Attach the PDF right inside that chat.`);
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
            name="devaa_popup_hp"
            value={formData.hpField}
            onChange={(e) => updateField("hpField", e.target.value)}
            tabIndex={-1}
            autoComplete="new-password"
            data-lpignore="true"
            data-1p-ignore="true"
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
              <div className="order-ready-head" style={{ marginBottom: 8 }}>
                <CheckCircle2 size={17} />
                <strong>Enquiry PDF Ready ({dispatchReady.pdf.refId})</strong>
              </div>
              <p>Send your branded enquiry PDF directly to Devaa Industries:</p>
              <div className="atp-dispatch-actions">
                <button
                  type="button"
                  className="atp-btn atp-btn-blue"
                  onClick={handleWhatsAppWithPdf}
                >
                  <MessageSquare size={14} /> WHATSAPP ({SITE_CONFIG.primaryPhone})
                </button>
                <button
                  type="button"
                  className="atp-btn atp-btn-outline"
                  onClick={handleDownloadPdfOnly}
                >
                  <FileDown size={14} /> DOWNLOAD PDF
                </button>
                <a href={dispatchReady.mailto} className="atp-btn atp-btn-outline">
                  <Mail size={14} /> EMAIL
                </a>
              </div>
              <p className="cart-pdf-hint">
                {pdfNotice ||
                  `Downloads your enquiry PDF and opens WhatsApp directly to ${SITE_CONFIG.primaryPhone} with your details prefilled — just attach the downloaded PDF in chat.`}
              </p>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
