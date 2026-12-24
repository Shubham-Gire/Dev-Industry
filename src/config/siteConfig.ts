/**
 * Centralized Site Configuration — Single Source of Truth
 * Update phone, WhatsApp, email, maps, or socials here to propagate across the entire site.
 */
export const SITE_CONFIG = {
  companyName: "Devaa Industries",
  brandName: "M Wire",
  established: 1989,
  address: "Office W 31. (A), MIDC Area, Ahmednagar, Maharashtra - 414 111, India",
  primaryPhone: "+91 98220 69696",
  secondaryPhone: "+91 97636 36421",
  // Flagged in docs/MISSING_INFORMATION.md — confirm official WhatsApp Business number with owner
  whatsappDigits: "919822069696",
  email: "devaaind1970@gmail.com",
  businessHours: "Mon – Sat: 9:00 AM – 6:00 PM",
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=Devaa%20Industries%20W%2031%20A%20MIDC%20Area%20Ahmednagar%20Maharashtra%20414111&t=&z=15&ie=UTF8&iwloc=&output=embed",
  mapsDirectionsUrl:
    "https://www.google.com/maps?cid=6455491460677763859&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF",
  buildWhatsAppUrl(message: string) {
    return `https://wa.me/${this.whatsappDigits}?text=${encodeURIComponent(message)}`;
  }
} as const;
