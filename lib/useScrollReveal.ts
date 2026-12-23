import { useEffect } from "react";

export function useScrollReveal(key: string) {
  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-animate]"),
    );
    if (elements.length === 0) {
      return;
    }

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    if (prefersReduced.matches) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0 },
    );

    // Finish layout reads before adding classes and changing inline styles.
    const pending = elements.filter(
      (el) => el.getBoundingClientRect().top >= window.innerHeight,
    );
    pending.forEach((el) => {
      el.classList.add("reveal-up");
      const delay = el.dataset.delay;
      if (delay) {
        el.style.transitionDelay = `${delay}ms`;
      }
      observer.observe(el);
    });

    return () => {
      observer.disconnect();
      pending.forEach((el) => {
        el.classList.remove("reveal-up", "is-visible");
        el.style.removeProperty("transition-delay");
      });
    };
  }, [key]);
}
