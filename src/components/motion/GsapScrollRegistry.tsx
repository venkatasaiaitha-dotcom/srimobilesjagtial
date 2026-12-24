"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Lightweight, mobile-safe GSAP ScrollTrigger controller.
 * Respects `prefers-reduced-motion` and only animates GPU-composited transforms/opacity.
 */
export function useGsapShowroomScroll(scopeRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const revealEls = gsap.utils.toArray<HTMLElement>("[data-gsap-reveal]");
        revealEls.forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: el,
                start: "top 88%",
                once: true,
              },
            }
          );
        });

        const staggerGroups = gsap.utils.toArray<HTMLElement>("[data-gsap-stagger]");
        staggerGroups.forEach((group) => {
          const cards = group.querySelectorAll<HTMLElement>("[data-gsap-item]");
          if (cards.length === 0) return;
          gsap.fromTo(
            cards,
            { opacity: 0, y: 20, scale: 0.98 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.5,
              stagger: 0.06,
              ease: "power2.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: group,
                start: "top 86%",
                once: true,
              },
            }
          );
        });
      }, scope);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [scopeRef]);
}
