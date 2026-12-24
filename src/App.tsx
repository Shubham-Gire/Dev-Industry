import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import { CartDrawer } from "./components/CartDrawer";
import { EnquiryPopup } from "./components/EnquiryPopup";
import { FloatingWhatsApp } from "./components/FloatingWhatsApp";
import { NavbarHUD } from "./components/NavbarHUD";
import { Footer } from "./components/Footer";
import { ScrollToTop } from "./components/ScrollToTop";
import { CustomCursor } from "./components/CustomCursor";
import { WIRE_PRODUCTS } from "./data/devaaData";
import { BLOG_POSTS } from "./data/blogData";
import { HomePage } from "./pages/HomePage";
import { CompanyPage } from "./pages/CompanyPage";
import { ProductsPage } from "./pages/ProductsPage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { InfrastructurePage } from "./pages/InfrastructurePage";
import { ClientsPage } from "./pages/ClientsPage";
import { BlogPage } from "./pages/BlogPage";
import { BlogPostPage } from "./pages/BlogPostPage";
import { ContactPage } from "./pages/ContactPage";
import { PrivacyPage } from "./pages/PrivacyPage";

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
  "/blog": {
    title: "Blog & Product Guides",
    description:
      "Read practical guides on HDGI, NTBC brass, CCMS copper, book stitching gauges, electronic net weight, and wire packaging from Devaa Industries."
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
    const blogSlug = pathname.startsWith("/blog/") ? pathname.split("/")[2] : null;
    const blogPost = blogSlug ? BLOG_POSTS.find((item) => item.slug === blogSlug) : undefined;
    const route = product
      ? {
          title: product.name,
          description: `${product.description} Request a quotation from Devaa Industries (M Wire).`
        }
      : blogPost
        ? {
            title: blogPost.title,
            description: blogPost.excerpt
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
        <CustomCursor />
        <div className="app-shell">
          <NavbarHUD />
          <main>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/company" element={<CompanyPage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/:productId" element={<ProductDetailPage />} />
              <Route path="/infrastructure" element={<InfrastructurePage />} />
              <Route path="/clients" element={<ClientsPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogPostPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <CartDrawer />
          <EnquiryPopup />
          <FloatingWhatsApp />
        </div>
      </BrowserRouter>
    </CartProvider>
  );
}
