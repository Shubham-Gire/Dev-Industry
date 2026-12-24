import { useEffect, useRef } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BLOG_POSTS } from "../data/blogData";

gsap.registerPlugin(ScrollTrigger);

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const post = BLOG_POSTS.find((item) => item.slug === slug);
  const pageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = pageRef.current;
    const hero = heroRef.current;
    if (!root || !hero || !post) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const cleanups: Array<() => void> = [];

    const ctx = gsap.context(() => {
      // 1. Sequential hero entrance matching reference blog post choreography
      const tl = gsap.timeline({ defaults: { ease: "power1.out" } });
      tl.from(".atp-post-crumb", { opacity: 0, y: 30, duration: 0.6 })
        .from(".atp-post-title", { opacity: 0, y: 80, duration: 0.6, ease: "power4.out" }, "-=0.35")
        .from(".atp-post-excerpt", { opacity: 0, y: 30, duration: 0.6 }, "-=0.3")
        .from(".atp-post-mark", { opacity: 0, x: 120, duration: 0.6, ease: "power4.out" }, 0.2);

      // 2. Scroll-scrubbed watermark parallax
      gsap.to(".atp-post-mark", {
        xPercent: -12,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: 1
        }
      });

      // 3. Cover & article block staggered reveals
      gsap.from(".atp-blog-cover", {
        opacity: 0,
        y: 40,
        duration: 0.65,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: ".atp-blog-cover", start: "top 92%", once: true }
      });

      gsap.utils.toArray<HTMLElement>(".atp-article-block").forEach((block) => {
        gsap.from(block, {
          opacity: 0,
          y: 44,
          duration: 0.6,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: { trigger: block, start: "top 90%", once: true }
        });
      });

      // 4. Related posts staggered entrance
      const moreList = root.querySelector(".atp-blog-more .atp-blog-grid");
      if (moreList) {
        const cards = moreList.querySelectorAll(".atp-blog-card");
        gsap.fromTo(
          cards,
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.08,
            duration: 0.6,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: { trigger: moreList, start: "top 92%", once: true }
          }
        );
      }
    }, root);

    // 5. Cursor-tracked grid glow inside post hero (smoothed via GSAP)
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
    cleanups.push(() => hero.removeEventListener("mousemove", handleHeroMove));

    // 6. Magnetic CTA buttons matching reference site micro-interaction
    root.querySelectorAll<HTMLElement>(".atp-magnetic").forEach((btn) => {
      const onMove = (e: MouseEvent) => {
        const rect = btn.getBoundingClientRect();
        const ox = e.clientX - (rect.left + rect.width / 2);
        const oy = e.clientY - (rect.top + rect.height / 2);
        gsap.to(btn, { x: ox * 0.15, y: oy * 0.15, duration: 0.3, ease: "power2.out" });
      };
      const onLeave = () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.4, ease: "power3.out" });
      };
      btn.addEventListener("mousemove", onMove);
      btn.addEventListener("mouseleave", onLeave);
      cleanups.push(() => {
        btn.removeEventListener("mousemove", onMove);
        btn.removeEventListener("mouseleave", onLeave);
      });
    });

    ScrollTrigger.refresh();

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, [slug, post]);

  if (!post) {
    return <Navigate to="/blog" replace />;
  }

  const relatedPosts = BLOG_POSTS.filter((item) => item.slug !== post.slug).slice(0, 2);

  return (
    <div className="subpage atp-blog-post-page" ref={pageRef}>
      {/* Animated Reference-Style Post Hero */}
      <section className="atp-post-hero" ref={heroRef}>
        <div className="atp-post-grid-bg" aria-hidden="true" />
        <div className="atp-post-grid-glow" aria-hidden="true" />
        <div className="atp-post-scan" aria-hidden="true" />
        <span className="atp-post-mark" aria-hidden="true">
          {post.number}
        </span>

        <div className="container atp-post-hero-inner">
          <div className="atp-post-crumb">
            <span className="atp-dot-red" aria-hidden="true" />
            <Link to="/">HOME</Link>
            <span>/</span>
            <Link to="/blog">BLOG</Link>
            <span>/</span>
            <span className="is-cat">{post.category}</span>
          </div>

          <h1 className="atp-post-title">{post.title}</h1>
          <p className="atp-post-excerpt">{post.excerpt}</p>

          <div className="atp-post-facts">
            <div>
              <span>TYPE</span>
              <strong>{post.date}</strong>
            </div>
            <div>
              <span>READ TIME</span>
              <strong>{post.readTime}</strong>
            </div>
            <div>
              <span>GUIDE</span>
              <strong>{post.number} / 0{BLOG_POSTS.length}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="atp-blog-post-section">
        <div className="container atp-blog-layout">
          <aside className="atp-blog-aside" aria-label="Article details">
            <div className="atp-blog-aside-row">
              <span>GUIDE</span>
              <strong>{post.number}</strong>
            </div>
            <div className="atp-blog-aside-row">
              <span>TOPIC</span>
              <strong>{post.category}</strong>
            </div>
            <div className="atp-blog-aside-row">
              <span>TYPE</span>
              <strong>{post.date}</strong>
            </div>
            <div className="atp-blog-aside-row">
              <span>READ</span>
              <strong>{post.readTime}</strong>
            </div>
            <div className="atp-blog-aside-row">
              <span>PRODUCT</span>
              <Link to={`/products/${post.relatedProductId}`}>
                {post.relatedProductName} →
              </Link>
            </div>
            <div className="atp-blog-aside-row">
              <span>ALL</span>
              <Link to="/blog" className="atp-aside-back">
                <ArrowLeft size={13} /> Back to Blog
              </Link>
            </div>

            <Link
              to={`/contact?product=${encodeURIComponent(post.relatedProductName)}`}
              className="atp-btn atp-btn-dark atp-aside-cta atp-magnetic"
            >
              REQUEST QUOTE <ArrowRight size={14} />
            </Link>
          </aside>

          <article className="atp-blog-body">
            <figure className="atp-blog-cover">
              <img src={post.image} alt={post.imageAlt} />
            </figure>

            {post.sections.map((section) => (
              <div key={section.heading} className="atp-article-block">
                <h2>{section.heading}</h2>
                {section.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
                {section.bullets && (
                  <ul>
                    {section.bullets.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
                {section.quote && <blockquote>{section.quote}</blockquote>}
              </div>
            ))}

            {post.comparison && (
              <div className="atp-article-block">
                <h2>Quick Finish Comparison</h2>
                <div className="atp-blog-table-wrap">
                  <table className="atp-blog-table">
                    <thead>
                      <tr>
                        <th>Finish</th>
                        <th>Base Material</th>
                        <th>Best Suited For</th>
                      </tr>
                    </thead>
                    <tbody>
                      {post.comparison.map((row) => (
                        <tr key={row.finish}>
                          <td><strong>{row.finish}</strong></td>
                          <td>{row.base}</td>
                          <td>{row.bestFor}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="atp-article-cta">
              <div>
                <span className="atp-label">DIRECT FACTORY SUPPLY</span>
                <h3>Interested in {post.relatedProductName}?</h3>
              </div>
              <div className="atp-article-cta-btns">
                <Link
                  to={`/products/${post.relatedProductId}`}
                  className="atp-btn atp-btn-outline atp-magnetic"
                >
                  VIEW PRODUCT
                </Link>
                <Link
                  to={`/contact?product=${encodeURIComponent(post.relatedProductName)}`}
                  className="atp-btn atp-btn-dark atp-magnetic"
                >
                  GET A QUOTE <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="atp-blog-more">
        <div className="container">
          <div className="atp-section-head">
            <div>
              <span className="atp-label">CONTINUE READING</span>
              <h2 className="atp-h2">
                MORE PRODUCT <span className="is-blue">GUIDES.</span>
              </h2>
            </div>
          </div>

          <div className="atp-blog-grid">
            {relatedPosts.map((item) => (
              <Link key={item.slug} to={`/blog/${item.slug}`} className="atp-blog-card">
                <div className="atp-blog-card-img">
                  <img src={item.image} alt={item.imageAlt} loading="lazy" />
                </div>
                <span className="atp-blog-meta">
                  {item.number} · {item.category} · {item.readTime}
                </span>
                <h3>{item.title}</h3>
                <p>{item.excerpt}</p>
                <span className="atp-blog-link">
                  READ GUIDE <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
