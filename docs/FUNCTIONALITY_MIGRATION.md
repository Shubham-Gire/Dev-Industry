# Devaa Industries (M Wire) — Functionality Migration Tracker

| Feature | Legacy Website | New React + 3D Website | Status |
| --- | --- | --- | --- |
| Multi-page navigation | WordPress menus | React Router (`BrowserRouter`) + active `<NavLink>` + mobile drawer | Migrated & Verified |
| Hero visual | Static image slider | Interactive Three.js 3D metallic wire bundle (CCMS/NTBC/HDGI/SS) | Upgraded & Verified |
| Product catalogue | WordPress category pages | DMart-style 4-aisle store room + search + individual `/products/:productId` pages | Upgraded & Verified |
| Cart & Bulk Purchase Order | Not present | Persistent `localStorage` Cart + pack sizes + qty steppers + Purchase Order drawer | Added & Verified |
| WhatsApp Enquiry | Check pending | Floating WhatsApp button + product enquiry pre-filled messages + cart checkout via WhatsApp | Implemented |
| Email Enquiry Form | Contact Form 7 / WP form | Validated frontend form generating direct `mailto:` dispatch (no fake backend) | Implemented (owner may connect Formspree/SMTP later) |
| Google Maps Location | Address on `/contact/` | Interactive Google Maps embed + Get Directions link (no API key required) | Implemented |
| SPA Direct Route Refresh | Apache/WP rewrite | `public/_redirects` (`/* /index.html 200`) included for static hosts | Implemented |
| Mobile & Tablet Support | Legacy responsive CSS | Dedicated responsive 3D coil centering & mobile-first layout (`390×844` & `768×1024`) | Verified |
