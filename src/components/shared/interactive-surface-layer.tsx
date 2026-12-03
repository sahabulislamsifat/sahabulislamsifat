"use client";

import * as React from "react";

const REVEAL_SELECTOR = "[data-reveal]";
const SURFACE_SELECTOR = "[data-interactive-surface]";

function reveal(element: Element, animate = false, delay = 0) {
  if (element.getAttribute("data-revealed") === "true") return;
  element.setAttribute("data-revealed", "true");
  if (animate && element instanceof HTMLElement && "animate" in element) {
    element.animate(
      [
        { opacity: 0, translate: "0px 18px", scale: 0.99 },
        { opacity: 1, translate: "0px 0px", scale: 1 },
      ],
      { duration: 460, delay, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" }
    );
  }
}

export function InteractiveSurfaceLayer() {
  React.useEffect(() => {
    const html = document.documentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | null = null;
    if (!reducedMotion.matches && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const group = entry.target.closest("[data-reveal-stagger]");
            const siblings = group
              ? Array.from(group.querySelectorAll(REVEAL_SELECTOR))
              : [];
            const delay = group
              ? Math.min(240, Math.max(0, siblings.indexOf(entry.target)) * 55)
              : 0;
            reveal(entry.target, true, delay);
            observer?.unobserve(entry.target);
          }
        },
        { threshold: 0.12 }
      );
    }

    const register = (root: ParentNode) => {
      root.querySelectorAll(REVEAL_SELECTOR).forEach((element) => {
        if (element.getAttribute("data-revealed") === "true") return;
        if (observer) observer.observe(element);
        else reveal(element, !reducedMotion.matches);
      });
    };

    const registerNode = (node: Node) => {
      if (!(node instanceof Element)) return;
      if (node.matches(REVEAL_SELECTOR)) {
        if (observer) observer.observe(node);
        else reveal(node, !reducedMotion.matches);
      }
      register(node);
    };

    register(document);
    html.setAttribute("data-interactions-ready", "true");

    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "attributes") registerNode(record.target);
        else record.addedNodes.forEach(registerNode);
      }
    });
    mutations.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-reveal"],
    });

    const handlePointerMove = (event: PointerEvent) => {
      if (reducedMotion.matches || event.pointerType !== "mouse") return;
      let target =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>(SURFACE_SELECTOR)
          : null;
      while (target) {
        const rect = target.getBoundingClientRect();
        if (rect.width && rect.height) {
          const x = Math.min(
            100,
            Math.max(0, ((event.clientX - rect.left) / rect.width) * 100)
          );
          const y = Math.min(
            100,
            Math.max(0, ((event.clientY - rect.top) / rect.height) * 100)
          );
          target.style.setProperty("--mx", `${x.toFixed(1)}%`);
          target.style.setProperty("--my", `${y.toFixed(1)}%`);
        }
        target = target.parentElement?.closest<HTMLElement>(SURFACE_SELECTOR) ?? null;
      }
    };

    const handleMotionPreference = () => {
      if (!reducedMotion.matches) return;
      document.querySelectorAll(REVEAL_SELECTOR).forEach((element) => reveal(element));
    };

    document.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    reducedMotion.addEventListener("change", handleMotionPreference);

    return () => {
      observer?.disconnect();
      mutations.disconnect();
      document.removeEventListener("pointermove", handlePointerMove);
      reducedMotion.removeEventListener("change", handleMotionPreference);
      html.removeAttribute("data-interactions-ready");
    };
  }, []);

  return null;
}
