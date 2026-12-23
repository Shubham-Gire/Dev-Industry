import { SITE_CONFIG } from "../config/siteConfig";
import { useCart } from "../context/CartContext";

export function FloatingWhatsApp() {
  const { items } = useCart();
  const href = SITE_CONFIG.buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.companyName}, I would like to enquire about your M Wire products, specifications, and quotation.`
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`wa-float-btn ${items.length > 0 ? "is-raised" : ""}`}
      aria-label="Chat with Devaa Industries on WhatsApp"
      title="Enquire on WhatsApp"
    >
      <svg
        className="wa-float-icon"
        viewBox="0 0 24 24"
        width="24"
        height="24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M20.52 3.48A11.86 11.86 0 0 0 12.05 0C5.46 0 .08 5.38.08 12c0 2.12.55 4.18 1.6 6L.03 24l6.15-1.61A11.95 11.95 0 0 0 12.05 24C18.64 24 24 18.62 24 12c0-3.18-1.23-6.17-3.48-8.52ZM12.05 21.9a9.9 9.9 0 0 1-5.04-1.38l-.36-.22-3.65.96.98-3.56-.24-.37A9.86 9.86 0 0 1 2.15 12c0-5.45 4.44-9.9 9.91-9.9a9.86 9.86 0 0 1 7 2.9 9.84 9.84 0 0 1 2.87 7c0 5.46-4.43 9.9-9.88 9.9Zm5.43-7.42c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.29-.77.96-.94 1.16-.18.2-.35.22-.65.08-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.65-2.05-.17-.29-.02-.45.13-.6.14-.13.3-.35.45-.52.15-.18.2-.3.3-.49.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.1 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"
          fill="currentColor"
        />
      </svg>
    </a>
  );
}
