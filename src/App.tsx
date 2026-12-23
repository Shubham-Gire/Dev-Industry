import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import { CartDrawer } from "./components/CartDrawer";
import { FloatingWhatsApp } from "./components/FloatingWhatsApp";
import { NavbarHUD } from "./components/NavbarHUD";
import { Footer } from "./components/Footer";
import { ScrollToTop } from "./components/ScrollToTop";
import { WIRE_PRODUCTS } from "./data/devaaData";

const HomePage = lazy(() => import("./pages/HomePage").then((page) => ({ default: page.HomePage })));
const CompanyPage = lazy(() => import("./pages/CompanyPage").then((page) => ({ default: page.CompanyPage })));
const ProductsPage = lazy(() => import("./pages/ProductsPage").then((page) => ({ default: page.ProductsPage })));
const ProductDetailPage = lazy(() => import("./pages/ProductDetailPage").then((page) => ({ default: page.ProductDetailPage })));
const InfrastructurePage = lazy(() => import("./pages/InfrastructurePage").then((page) => ({ default: page.InfrastructurePage })));
const ClientsPage = lazy(() => import("./pages/ClientsPage").then((page) => ({ default: page.ClientsPage })));
const ContactPage = lazy(() => import("./pages/ContactPage").then((page) => ({ default: page.ContactPage })));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage").then((page) => ({ default: page.PrivacyPage })));

const ROUTE_METADATA: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Devaa Industries · M Wire",
    description:
      "Established in 1989 in MIDC Ahmednagar, Devaa Industries manufactures precision stitching and industrial steel wires."
  },
  "/company": {
    title: "Company",
    description:
      "Learn about Devaa Industries, a family-led wire manufacturer serving industrial customers from Ahmednagar since 1989."
  },
  "/products": {
    title: "Wire Products",
    description:
      "Browse Devaa Industries' stitching, bookbinding, mild steel, and specialty wire products and request a factory quotation."
  },
  "/infrastructure": {
    title: "Manufacturing Infrastructure",
    description:
      "Explore Devaa Industries' wire drawing, annealing, hot-dip galvanizing, flattening, recoiling, and testing capabilities."
  },
  "/clients": {
    title: "Industries Served",
    description:
      "Discover the packaging, printing, construction, agriculture, and industrial sectors served by Devaa Industries."
  },
  "/contact": {
    title: "Contact & Enquiries",
    description:
      "Contact Devaa Industries in MIDC Ahmednagar for wire specifications, samples, and wholesale quotations."
  },
  "/privacy": {
    title: "Privacy Policy",
    description:
      "Read how Devaa Industries handles information shared through product and business enquiries."
  }
};

function RouteMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    const productId = pathname.startsWith("/products/") ? pathname.split("/")[2] : null;
    const product = productId ? WIRE_PRODUCTS.find((item) => item.id === productId) : undefined;
    const route = product
      ? {
          title: product.name,
          description: `${product.description} Request a quotation from Devaa Industries (M Wire).`
        }
      : ROUTE_METADATA[pathname] || ROUTE_METADATA["/"];

    document.title = `${route.title} | Devaa Industries (M Wire)`;

    let descriptionTag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!descriptionTag) {
      descriptionTag = document.createElement("meta");
      descriptionTag.name = "description";
      document.head.appendChild(descriptionTag);
    }
    descriptionTag.content = route.description;
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <RouteMetadata />
        <ScrollToTop />
        <div className="app-shell">
          <NavbarHUD />
          <main>
            <Suspense fallback={<div className="route-loading" role="status">Loading page…</div>}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/company" element={<CompanyPage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/products/:productId" element={<ProductDetailPage />} />
                <Route path="/infrastructure" element={<InfrastructurePage />} />
                <Route path="/clients" element={<ClientsPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
          <CartDrawer />
          <FloatingWhatsApp />
        </div>
      </BrowserRouter>
    </CartProvider>
  );
}
