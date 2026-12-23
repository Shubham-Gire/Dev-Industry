import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Phone, Mail, MapPin, Clock, Send, MessageSquare, Navigation } from "lucide-react";
import { COMPANY, WIRE_PRODUCTS } from "../data/devaaData";
import { SITE_CONFIG } from "../config/siteConfig";
import { PageHeader } from "../components/PageHeader";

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
    message: ""
  });
  const [formError, setFormError] = useState("");
  const [dispatchReady, setDispatchReady] = useState<{ mailto: string; whatsapp: string } | null>(null);

  useEffect(() => {
    const p = searchParams.get("product");
    if (p) setFormData((prev) => ({ ...prev, product: p }));
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      setFormError("Please enter your name and phone number so our team can reach you.");
      setDispatchReady(null);
      return;
    }
    if (!e.currentTarget.checkValidity()) {
      setFormError("Please check your email address and other highlighted fields.");
      setDispatchReady(null);
      e.currentTarget.reportValidity();
      return;
    }
    setFormError("");
    const bodyText = [
      `New Wire Enquiry — Devaa Industries (M Wire)`,
      `Name: ${formData.name}`,
      formData.company ? `Company: ${formData.company}` : null,
      `Phone: ${formData.phone}`,
      formData.email ? `Email: ${formData.email}` : null,
      `Product: ${formData.product}`,
      formData.quantity ? `Quantity / Size: ${formData.quantity}` : null,
      formData.message ? `Message: ${formData.message}` : null
    ]
      .filter(Boolean)
      .join("\n");

    setDispatchReady({
      mailto: `mailto:${COMPANY.email}?subject=${encodeURIComponent(`Enquiry: ${formData.product} — ${formData.name}`)}&body=${encodeURIComponent(bodyText)}`,
      whatsapp: SITE_CONFIG.buildWhatsAppUrl(bodyText)
    });
  };

  return (
    <div className="subpage">
      <PageHeader
        eyebrow="CONTACT &amp; ENQUIRY"
        title="Let’s build stronger connections."
        subtitle="Reach our Ahmednagar manufacturing team directly for product gauges, samples, and bulk dispatch quotations."
        currentPage="Contact"
      />

      <section className="section section-pearl">
        <div className="container contact-layout">
          <div className="contact-left">
            <span className="eyebrow-mono">FACTORY &amp; OFFICE</span>
            <h2 className="display-h2 dark" style={{ marginBottom: 14 }}>Direct contact details.</h2>
            <p className="lead-text dark-muted" style={{ marginBottom: 26 }}>
              We respond promptly during business hours on phone, WhatsApp, and email.
            </p>

            <div className="contact-detail-list">
              <div className="infra-item-card">
                <MapPin size={20} color="#b85d3b" />
                <div>
                  <span className="mono-xs dark-subtle">ADDRESS</span>
                  <strong>{COMPANY.address}</strong>
                </div>
              </div>
              <div className="infra-item-card">
                <Phone size={20} color="#b85d3b" />
                <div>
                  <span className="mono-xs dark-subtle">PHONE / WHATSAPP</span>
                  <div className="phone-links">
                    <a href={`tel:${COMPANY.phones[0].replace(/\s+/g, "")}`}><strong>{COMPANY.phones[0]}</strong></a>
                    <a href={`tel:${COMPANY.phones[1].replace(/\s+/g, "")}`}><strong>{COMPANY.phones[1]}</strong></a>
                  </div>
                </div>
              </div>
              <div className="infra-item-card">
                <Mail size={20} color="#b85d3b" />
                <div>
                  <span className="mono-xs dark-subtle">EMAIL</span>
                  <a href={`mailto:${COMPANY.email}`}><strong>{COMPANY.email}</strong></a>
                </div>
              </div>
              <div className="infra-item-card">
                <Clock size={20} color="#b85d3b" />
                <div>
                  <span className="mono-xs dark-subtle">WORKING HOURS</span>
                  <strong>{COMPANY.hours}</strong>
                </div>
              </div>
            </div>
          </div>

          <form className="enquiry-form" onSubmit={handleSubmit} noValidate>
            <div className="form-header">
              <h3>Send a Product Enquiry</h3>
              <span className="mono-xs accent-blue">DIRECT DISPATCH</span>
            </div>

            <div className="form-row-2">
              <label>
                <span>Full Name *</span>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Your name"
                />
              </label>
              <label>
                <span>Company Name</span>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  placeholder="Organization"
                />
              </label>
            </div>

            <div className="form-row-2">
              <label>
                <span>Phone / WhatsApp *</span>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 XXXXX XXXXX"
                />
              </label>
              <label>
                <span>Email Address</span>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@company.com"
                />
              </label>
            </div>

            <div className="form-row-2">
              <label>
                <span>Product Requirement</span>
                <select
                  value={formData.product}
                  onChange={(e) => setFormData({ ...formData, product: e.target.value })}
                >
                  {WIRE_PRODUCTS.map((p) => (
                    <option key={p.id} value={p.name}>{p.name}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Quantity / Gauge</span>
                <input
                  type="text"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  placeholder="e.g. 500 kg · 20×25 flat"
                />
              </label>
            </div>

            <label>
              <span>Message</span>
              <textarea
                rows={3}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Share packaging preference, coil weight, or delivery city..."
              />
            </label>

            {formError && <p className="form-error" role="alert">{formError}</p>}

            <button type="submit" className="btn-primary btn-full">
              Prepare Enquiry Dispatch <Send size={15} />
            </button>

            {dispatchReady && (
              <div className="dispatch-box" role="status">
                <p>Your enquiry is formatted and ready to send directly to Devaa Industries:</p>
                <div className="dispatch-actions">
                  <a href={dispatchReady.mailto} className="btn-glass btn-sm">
                    <Mail size={14} /> Open in Email
                  </a>
                  <a href={dispatchReady.whatsapp} target="_blank" rel="noreferrer" className="btn-brass btn-sm">
                    <MessageSquare size={14} /> Send via WhatsApp
                  </a>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Interactive Google Maps Location & Directions */}
        <div className="container map-section">
          <div className="map-card">
            <div className="map-head">
              <div>
                <span className="eyebrow-mono">FACTORY LOCATION</span>
                <h3>{SITE_CONFIG.address}</h3>
              </div>
              <a
                href={SITE_CONFIG.mapsDirectionsUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary btn-sm"
              >
                <Navigation size={14} /> Get Directions
              </a>
            </div>
            <div className="map-embed-wrap">
              <iframe
                title="Devaa Industries MIDC Ahmednagar Location Map"
                src={SITE_CONFIG.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
