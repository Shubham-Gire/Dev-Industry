import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Mail, MessageSquare, ArrowRight, FileDown, CheckCircle2 } from "lucide-react";
import { COMPANY, WIRE_PRODUCTS } from "../data/devaaData";
import { SITE_CONFIG } from "../config/siteConfig";
import { PageHeader } from "../components/PageHeader";
import { validateContactEnquiryForm, type FieldErrors } from "../utils/formValidation";
import { generateEnquiryPdf, triggerPdfDownload, type GeneratedOrderPdf } from "../utils/orderPdf";

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const initialProduct = searchParams.get("product") || WIRE_PRODUCTS[0].name;

  const [formData, setFormData] = useState({
    name: "",
    company: "",
    phone: "",
    email: "",
    product: initialProduct,
    quantity: "",
    message: "",
    hpField: "" // honeypot spam guard (non-autofill name)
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
  const dispatchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const p = searchParams.get("product");
    if (p) setFormData((prev) => ({ ...prev, product: p }));
  }, [searchParams]);

  const updateField = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (field !== "hpField" && field !== "product" && fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formError) setFormError("");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (formData.hpField.trim()) return; // silent honeypot block

    const validation = validateContactEnquiryForm(formData);
    setFieldErrors(validation);
    const firstKey = Object.keys(validation)[0] as keyof typeof validation | undefined;
    if (firstKey) {
      setFormError("Please fix the highlighted fields above before sending your enquiry.");
      setDispatchReady(null);
      e.currentTarget.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus();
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
      `New Wire Enquiry — Devaa Industries (M Wire) (${pdf.refId})`,
      `Name: ${formData.name.trim()}`,
      formData.company.trim() ? `Company: ${formData.company.trim()}` : null,
      `Phone: ${formData.phone.trim()}`,
      formData.email.trim() ? `Email: ${formData.email.trim()}` : null,
      `Product: ${formData.product}`,
      formData.quantity.trim() ? `Quantity / Size: ${formData.quantity.trim()}` : null,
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

    window.setTimeout(() => {
      dispatchBoxRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);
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

  return (
    <div className="subpage atp-contact-page">
      <PageHeader
        eyebrow="CONTACT &amp; ENQUIRY"
        title="Let’s build stronger connections."
        subtitle="Reach our Ahmednagar manufacturing team directly for product gauges, samples, and bulk dispatch quotations."
        currentPage="Contact"
      />

      {/* Asymmetric Architectural Contact Split */}
      <section className="atp-contact-section" id="enquiry">
        <div className="container atp-contact-grid">
          {/* Left Column: Notice + Sharp Numbered Form Sheet */}
          <div className="atp-contact-main">
            <span className="atp-label">FACTORY &amp; OFFICE</span>
            <h2 className="atp-contact-title">
              GET IN <span className="is-blue">TOUCH.</span>
            </h2>

            <div className="atp-moq-note">
              <span>DIRECT DISPATCH</span>
              <p>
                We respond promptly during business hours on phone, WhatsApp, and email for all
                stitching, bookbinding, mild steel &amp; specialty wire requirements.
              </p>
            </div>

            <form className="atp-form-card" onSubmit={handleSubmit} noValidate>
              {/* Honeypot anti-spam field (autofill-safe name) */}
              <input
                type="text"
                name="devaa_hp_check"
                value={formData.hpField}
                onChange={(e) => updateField("hpField", e.target.value)}
                tabIndex={-1}
                autoComplete="new-password"
                data-lpignore="true"
                data-1p-ignore="true"
                className="hp-field"
                aria-hidden="true"
              />
              <div className="atp-form-head">
                <h3>SEND A PRODUCT ENQUIRY</h3>
                <span>
                  <em className="atp-req">*</em> Required fields
                </span>
              </div>

              <div className="atp-form-fields">
                <label className="atp-field">
                  <span className="atp-field-label">
                    <span className="atp-field-num">01</span> FULL NAME <em className="atp-req">*</em>
                  </span>
                  <span className={`atp-input-wrap ${fieldErrors.name ? "is-invalid" : ""}`}>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      placeholder="Your full name"
                      aria-invalid={Boolean(fieldErrors.name)}
                    />
                  </span>
                  {fieldErrors.name && <span className="field-err-msg">{fieldErrors.name}</span>}
                </label>

                <label className="atp-field">
                  <span className="atp-field-label">
                    <span className="atp-field-num">02</span> COMPANY NAME
                  </span>
                  <span className={`atp-input-wrap ${fieldErrors.company ? "is-invalid" : ""}`}>
                    <input
                      type="text"
                      name="company"
                      value={formData.company}
                      onChange={(e) => updateField("company", e.target.value)}
                      placeholder="Organization"
                      aria-invalid={Boolean(fieldErrors.company)}
                    />
                  </span>
                  {fieldErrors.company && <span className="field-err-msg">{fieldErrors.company}</span>}
                </label>

                <label className="atp-field">
                  <span className="atp-field-label">
                    <span className="atp-field-num">03</span> PHONE / WHATSAPP{" "}
                    <em className="atp-req">*</em>
                  </span>
                  <span className={`atp-input-wrap ${fieldErrors.phone ? "is-invalid" : ""}`}>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      placeholder="+91 XXXXX XXXXX"
                      aria-invalid={Boolean(fieldErrors.phone)}
                    />
                  </span>
                  {fieldErrors.phone && <span className="field-err-msg">{fieldErrors.phone}</span>}
                </label>

                <label className="atp-field">
                  <span className="atp-field-label">
                    <span className="atp-field-num">04</span> EMAIL ADDRESS
                  </span>
                  <span className={`atp-input-wrap ${fieldErrors.email ? "is-invalid" : ""}`}>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      placeholder="name@company.com"
                      aria-invalid={Boolean(fieldErrors.email)}
                    />
                  </span>
                  {fieldErrors.email && <span className="field-err-msg">{fieldErrors.email}</span>}
                </label>

                <label className="atp-field">
                  <span className="atp-field-label">
                    <span className="atp-field-num">05</span> PRODUCT REQUIREMENT
                  </span>
                  <span className="atp-input-wrap">
                    <select
                      name="product"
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

                <label className="atp-field">
                  <span className="atp-field-label">
                    <span className="atp-field-num">06</span> QUANTITY / GAUGE
                  </span>
                  <span className={`atp-input-wrap ${fieldErrors.quantity ? "is-invalid" : ""}`}>
                    <input
                      type="text"
                      name="quantity"
                      value={formData.quantity}
                      onChange={(e) => updateField("quantity", e.target.value)}
                      placeholder="e.g. 500 kg · 20×25 flat"
                      aria-invalid={Boolean(fieldErrors.quantity)}
                    />
                  </span>
                  {fieldErrors.quantity && <span className="field-err-msg">{fieldErrors.quantity}</span>}
                </label>

                <label className="atp-field atp-field--full">
                  <span className="atp-field-label">
                    <span className="atp-field-num">07</span> MESSAGE
                  </span>
                  <span className={`atp-input-wrap ${fieldErrors.message ? "is-invalid" : ""}`}>
                    <textarea
                      rows={5}
                      name="message"
                      maxLength={1000}
                      value={formData.message}
                      onChange={(e) => updateField("message", e.target.value)}
                      placeholder="Share packaging preference, coil weight, or delivery city..."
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

              <div className="atp-form-foot">
                <p className="atp-form-privacy">
                  Your details are only used to respond to this enquiry.{" "}
                  <Link to="/privacy">Privacy Policy</Link>
                </p>
                <button type="submit" className="atp-submit-btn">
                  PREPARE ENQUIRY <ArrowRight size={15} />
                </button>
              </div>

              {dispatchReady && (
                <div ref={dispatchBoxRef} className="atp-dispatch-box" role="status">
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

          {/* Right Column: Sticky Dark Contact Card */}
          <aside className="atp-contact-aside" aria-label="Direct contact information">
            <div className="atp-aside-grid" aria-hidden="true" />

            <div className="atp-aside-inner">
              <div className="atp-aside-item">
                <span className="atp-aside-label">PHONE / WHATSAPP</span>
                <div className="atp-aside-phones">
                  <a href={`tel:${COMPANY.phones[0].replace(/\s+/g, "")}`}>{COMPANY.phones[0]}</a>
                  <a href={`tel:${COMPANY.phones[1].replace(/\s+/g, "")}`}>{COMPANY.phones[1]}</a>
                </div>
                <span className="atp-aside-note">Direct desk for coil weights &amp; dispatch</span>
              </div>

              <div className="atp-aside-item">
                <span className="atp-aside-label">EMAIL</span>
                <a className="atp-aside-link-lg" href={`mailto:${COMPANY.email}`}>
                  {COMPANY.email}
                </a>
                <span className="atp-aside-note">Send specs, gauge charts &amp; purchase orders</span>
              </div>

              <div className="atp-aside-item">
                <span className="atp-aside-label">ADDRESS</span>
                <p className="atp-aside-text">{SITE_CONFIG.address}</p>
                <a
                  href={SITE_CONFIG.mapsDirectionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="atp-aside-dir"
                >
                  GET DIRECTIONS <ArrowRight size={13} />
                </a>
              </div>

              <div className="atp-aside-item">
                <span className="atp-aside-label">WORKING HOURS</span>
                <p className="atp-aside-text">{COMPANY.hours}</p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Full-Width Map Band */}
      <section className="atp-map-band">
        <div className="container atp-map-head">
          <div>
            <span className="atp-label">FACTORY LOCATION</span>
            <h3>{SITE_CONFIG.address}</h3>
          </div>
          <a
            href={SITE_CONFIG.mapsDirectionsUrl}
            target="_blank"
            rel="noreferrer"
            className="atp-btn atp-btn-dark"
          >
            GET DIRECTIONS <ArrowRight size={14} />
          </a>
        </div>
        <div className="atp-map-frame">
          <iframe
            title="Devaa Industries MIDC Ahmednagar Location Map"
            src={SITE_CONFIG.mapsEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>

      {/* Full-Width Electric Blue Strip */}
      <section className="atp-blue-strip">
        <div className="container atp-blue-strip-inner">
          <p>
            <strong>EST. 1989 · MIDC AHMEDNAGAR.</strong> Moisture-proof packing &amp; electronically
            verified net weight on every coil.
          </p>
          <Link to="/products" className="atp-blue-strip-btn">
            EXPLORE STORE ROOM <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
}
