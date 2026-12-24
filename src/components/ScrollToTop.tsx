import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// Remember exact scroll positions per history entry (key) and per route path as a fallback.
const scrollByKey = new Map<string, number>();
const scrollByPath = new Map<string, number>();

export function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const isRestoringRef = useRef(false);

  // Use manual restoration so React Router controls POP vs PUSH scroll positions cleanly.
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  // Continuously save scrollY for the active route while the user scrolls.
  useEffect(() => {
    const routeKey = `${location.pathname}${location.search}`;
    const entryKey = location.key || routeKey;

    const savePosition = () => {
      if (isRestoringRef.current) return;
      scrollByKey.set(entryKey, window.scrollY);
      scrollByPath.set(routeKey, window.scrollY);
    };

    window.addEventListener("scroll", savePosition, { passive: true });
    return () => {
      window.removeEventListener("scroll", savePosition);
    };
  }, [location.key, location.pathname, location.search]);

  // Restore exact scroll offset on browser Back/Forward (POP); scroll to hash or top on PUSH/REPLACE.
  useEffect(() => {
    const routeKey = `${location.pathname}${location.search}`;
    const entryKey = location.key || routeKey;
    const cancelIds: number[] = [];
    let cancelled = false;

    const cancelOnUserInput = () => {
      cancelled = true;
      isRestoringRef.current = false;
    };

    if (navigationType === "POP") {
      const targetY = scrollByKey.get(entryKey) ?? scrollByPath.get(routeKey) ?? 0;
      isRestoringRef.current = true;

      window.addEventListener("wheel", cancelOnUserInput, { passive: true, once: true });
      window.addEventListener("touchstart", cancelOnUserInput, { passive: true, once: true });

      const applyScroll = () => {
        if (cancelled) return;
        window.scrollTo({ top: targetY, left: 0, behavior: "instant" as ScrollBehavior });
      };

      // Apply immediately, next animation frames, and briefly after images/3D sections reserve height.
      applyScroll();
      cancelIds.push(window.requestAnimationFrame(applyScroll));
      const t1 = window.setTimeout(applyScroll, 60);
      const t2 = window.setTimeout(() => {
        applyScroll();
        isRestoringRef.current = false;
      }, 220);

      return () => {
        cancelled = true;
        isRestoringRef.current = false;
        window.removeEventListener("wheel", cancelOnUserInput);
        window.removeEventListener("touchstart", cancelOnUserInput);
        cancelIds.forEach((id) => window.cancelAnimationFrame(id));
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    // PUSH or REPLACE navigation
    isRestoringRef.current = false;
    if (location.hash) {
      const id = location.hash.slice(1);
      const t = window.setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
        }
      }, 0);
      return () => window.clearTimeout(t);
    }

    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [location.key, location.pathname, location.search, location.hash, navigationType]);

  return null;
}
