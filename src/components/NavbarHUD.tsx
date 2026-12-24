import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { Menu, X, ShoppingCart } from "lucide-react";
import { useCart } from "../context/CartContext";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Company", to: "/company" },
  { label: "Products", to: "/products" },
  { label: "Infrastructure", to: "/infrastructure" },
  { label: "Clients", to: "/clients" },
  { label: "Blog", to: "/blog" },
  { label: "Contact", to: "/contact" }
];

export function NavbarHUD() {
  const [open, setOpen] = useState(false);
  const { totalUnits, openCart } = useCart();

  return (
    <header className="atp-header">
      <div className="container atp-nav-inner">
        <Link
          to="/"
          className="atp-brand"
          aria-label="Devaa Industries — M Wire Home"
          onClick={() => setOpen(false)}
        >
          <img
            src="/assets/logo/devaa-logo-header.png"
            alt="Devaa Industries · M Wire"
            className="atp-logo"
          />
        </Link>

        <nav className="atp-desktop-nav" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) => (isActive ? "is-active" : "")}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="atp-nav-actions">
          <button
            type="button"
            className="atp-cart-btn"
            onClick={openCart}
            aria-label={`Open cart (${totalUnits} packs)`}
          >
            <ShoppingCart size={15} />
            <span className="hide-sm">Cart</span>
            {totalUnits > 0 && <span className="atp-cart-count">{totalUnits}</span>}
          </button>

          <Link to="/contact" className="atp-nav-cta hide-sm">
            GET A QUOTE
          </Link>

          <button
            className="atp-menu-toggle"
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="atp-mobile-drawer">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) => (isActive ? "is-active" : "")}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          <Link to="/contact" className="atp-btn atp-btn-dark" onClick={() => setOpen(false)}>
            GET A QUOTE
          </Link>
        </div>
      )}
    </header>
  );
}
