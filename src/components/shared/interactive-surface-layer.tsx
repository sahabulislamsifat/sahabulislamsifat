"use client";

import * as React from "react";

const REVEAL_SELECTOR = "[data-reveal]";
const SURFACE_SELECTOR = "[data-interactive-surface]";

function reveal(element: Element, immediate = false) {
  if (element.getAttribute("data-reveal") === "in") {
    if (immediate) element.setAttribute("data-revealed", "true");
    return;
  }
  element.setAttribute("data-reveal", "in");
  if (immediate) element.setAttribute("data-revealed", "true");
}

export function InteractiveSurfaceLayer() {
  React.useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const registeredReveals = new WeakSet<Element>();
    let observer: IntersectionObserver | null = null;
    if (!reducedMotion.matches && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            reveal(entry.target);
            observer?.unobserve(entry.target);
          }
        },
        { rootMargin: "0px 0px 160px 0px", threshold: 0.01 }
      );
    }

    const registerReveal = (element: Element) => {
      if (registeredReveals.has(element)) return;
      registeredReveals.add(element);

      const rect = element.getBoundingClientRect();
      const alreadyVisible = rect.top < window.innerHeight;
      if (element.getAttribute("data-reveal") === "in") {
        if (alreadyVisible) reveal(element, true);
        return;
      }

      const group = element.closest<HTMLElement>("[data-reveal-stagger]");
      if (group && element instanceof HTMLElement) {
        const siblings = Array.from(group.querySelectorAll(REVEAL_SELECTOR));
        const index = Math.max(0, siblings.indexOf(element));
        element.style.setProperty(
          "--reveal-stagger-delay",
          `${Math.min(240, index * 55)}ms`
        );
      }

      if (reducedMotion.matches || !observer || alreadyVisible) {
        reveal(element, true);
        observer?.unobserve(element);
        return;
      }

      element.setAttribute("data-reveal", "pending");
      observer.observe(element);
    };

    const register = (root: ParentNode) => {
      root.querySelectorAll(REVEAL_SELECTOR).forEach(registerReveal);
    };

    const registerNode = (node: Node) => {
      if (!(node instanceof Element)) return;
      if (node.matches(REVEAL_SELECTOR)) registerReveal(node);
      register(node);
    };

    register(document);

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
      document.querySelectorAll(REVEAL_SELECTOR).forEach((element) => {
        reveal(element, true);
        observer?.unobserve(element);
      });
    };

    const handleFocusIn = (event: FocusEvent) => {
      const element =
        event.target instanceof Element
          ? event.target.closest(REVEAL_SELECTOR)
          : null;
      if (!element) return;
      reveal(element);
      observer?.unobserve(element);
    };

    document.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    document.addEventListener("focusin", handleFocusIn);
    reducedMotion.addEventListener("change", handleMotionPreference);

    return () => {
      observer?.disconnect();
      mutations.disconnect();
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("focusin", handleFocusIn);
      reducedMotion.removeEventListener("change", handleMotionPreference);
    };
  }, []);

  return null;
}
