# Devaa Industries (M Wire) — Website Structure & Routing Map

Built as a modern **React + TypeScript + Vite + React Three Fiber** multi-page application.

| Route | Component | Purpose |
| --- | --- | --- |
| `/` | `src/pages/HomePage.tsx` | Full-screen 3D CCMS Copper wire bundle hero, finish switcher, stats snapshot, 4 HD cards, CTA strip |
| `/company` | `src/pages/CompanyPage.tsx` | Three-generation heritage (Est. 1989), Vision/Mission/Core Values, 5 quality pillars |
| `/products` | `src/pages/ProductsPage.tsx` | DMart-style 4-aisle wholesale wire store room with search, pack selector, quantity stepper, Add to Cart & Purchase Order drawer |
| `/products/:productId` | `src/pages/ProductDetailPage.tsx` | Individual product detail page with finish preview, applications, Add to Cart, Buy Now & WhatsApp enquiry |
| `/infrastructure` | `src/pages/InfrastructurePage.tsx` | HD plant visual, all 8 documented equipment categories, crisp 7-stage process flowchart (`01`–`07`) |
| `/clients` | `src/pages/ClientsPage.tsx` | 5 verified application sectors & 3 buyer assurance pillars (no fabricated client logos) |
| `/contact` | `src/pages/ContactPage.tsx` | Verified contact details, embedded Google Map + Get Directions, validated enquiry form (supports `?product=` pre-selection) |
| `/privacy` | `src/pages/PrivacyPage.tsx` | Enquiry & privacy handling notice |

## Source Layout
```text
src/
  config/siteConfig.ts       # Single source of truth for contact, WhatsApp, maps & socials
  context/CartContext.tsx    # Persistent localStorage shopping cart & checkout state
  data/devaaData.ts          # Verified company facts, 22 products, machinery & process stages
  three/                     # R3F 3D metallic wire bundle, camera, lighting & particles
  components/                # NavbarHUD, Footer, CartDrawer, FloatingWhatsApp, PageHeader
  pages/                     # All 8 route views
docs/                        # Complete migration inventory & reference documentation
public/assets/devaa-hd/      # Reusable watermark-free HD studio asset library
```
