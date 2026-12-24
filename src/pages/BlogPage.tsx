import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BLOG_POSTS } from "../data/blogData";

gsap.registerPlugin(ScrollTrigger);

export function BlogPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = pageRef.current;
    const hero = heroRef.current;
    if (!root || !hero) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power1.out" } });
      tl.from(".atp-post-crumb", { opacity: 0, y: 30, duration: 0.6 })
        .from(".atp-post-title", { opacity: 0, y: 80, duration: 0.6, ease: "power4.out" }, "-=0.35")
        .from(".atp-post-excerpt", { opacity: 0, y: 30, duration: 0.6 }, "-=0.3")
        .from(".atp-post-mark", { opacity: 0, x: 120, duration: 0.6, ease: "power4.out" }, 0.2);

      gsap.to(".atp-post-mark", {
        xPercent: -12,
        ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 1 }
      });

      const list = root.querySelector(".atp-blog-grid");
      if (list) {
        gsap.fromTo(
          list.querySelectorAll(".atp-blog-card"),
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.08,
            duration: 0.6,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: { trigger: list, start: "top 92%", once: true }
          }
        );
      }
    }, root);

    const glowPos = { x: 50, y: 50 };
    const handleHeroMove = (e: MouseEvent) => {
      const rect = hero.getBoundingClientRect();
      const tx = ((e.clientX - rect.left) / rect.width) * 100;
      const ty = ((e.clientY - rect.top) / rect.height) * 100;
      gsap.to(glowPos, {
        x: tx,
        y: ty,
        duration: 0.6,
        ease: "power3.out",
        onUpdate: () => {
          hero.style.setProperty("--mx", `${glowPos.x.toFixed(1)}%`);
          hero.style.setProperty("--my", `${glowPos.y.toFixed(1)}%`);
        }
      });
    };
    hero.addEventListener("mousemove", handleHeroMove, { passive: true });

    ScrollTrigger.refresh();

    return () => {
      hero.removeEventListener("mousemove", handleHeroMove);
      ctx.revert();
    };
  }, []);

  return (
    <div className="subpage atp-blog-page" ref={pageRef}>
      <section className="atp-post-hero" ref={heroRef}>
        <div className="atp-post-grid-bg" aria-hidden="true" />
        <div className="atp-post-grid-glow" aria-hidden="true" />
        <div className="atp-post-scan" aria-hidden="true" />
        <span className="atp-post-mark" aria-hidden="true">
          0{BLOG_POSTS.length}
        </span>

        <div className="container atp-post-hero-inner">
          <div className="atp-post-crumb">
            <span className="atp-dot-red" aria-hidden="true" />
            <Link to="/">HOME</Link>
            <span>/</span>
            <span className="is-cat">BLOG &amp; PRODUCT GUIDES</span>
          </div>

          <h1 className="atp-post-title">
            Wire insights. <span className="is-blue">Built for buyers.</span>
          </h1>
          <p className="atp-post-excerpt">
            Practical product guides covering stitching wire finishes, corrosion protection,
            bookbinding gauges, electronic net weight, and moisture-proof packing.
          </p>
        </div>
      </section>

      <section className="atp-blog-section" id="posts">
        <div className="container">
          <div className="atp-section-head">
            <div>
              <span className="atp-label">TECHNICAL &amp; PRODUCT GUIDES</span>
              <h2 className="atp-h2">
                KNOW YOUR <span className="is-blue">WIRE.</span>
              </h2>
            </div>
            <p className="atp-body atp-head-sub">
              Honest, practical information straight from our MIDC Ahmednagar manufacturing floor
              to help packaging and printing buyers order with confidence.
            </p>
          </div>

          <div className="atp-blog-grid">
            {BLOG_POSTS.map((post) => (
              <Link
                key={post.slug}
                to={`/blog/${post.slug}`}
                className="atp-blog-card"
              >
                <div className="atp-blog-card-img">
                  <img src={post.image} alt={post.imageAlt} loading="lazy" />
                </div>
                <span className="atp-blog-meta">
                  {post.number} · {post.category} · {post.readTime}
                </span>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
                <span className="atp-blog-link">
                  READ GUIDE <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="atp-blue-strip">
        <div className="container atp-blue-strip-inner">
          <p>
            <strong>NEED HELP PICKING A GAUGE OR FINISH?</strong> Speak directly with our
            Ahmednagar dispatch desk.
          </p>
          <Link to="/contact" className="atp-blue-strip-btn">
            GET IN TOUCH <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
}
