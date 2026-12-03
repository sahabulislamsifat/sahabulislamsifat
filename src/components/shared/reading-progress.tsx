"use client";

import * as React from "react";

/**
 * GPU-composited 2px architectural reading progress hairline along the top
 * viewport edge for long-form editorial routes (`/story`, `/work/[slug]`, `/notes/[slug]`).
 */
export function ReadingProgress() {
  const barRef = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio =
        scrollable > 0
          ? Math.min(1, Math.max(0, window.scrollY / scrollable))
          : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const schedule = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(update);
      }
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-slot="reading-progress"
      className="no-print pointer-events-none fixed inset-x-0 top-0 z-[calc(var(--z-dock)+1)] h-[2px] bg-transparent"
    >
      <span
        ref={barRef}
        className="block h-full w-full origin-left bg-[linear-gradient(90deg,var(--theme-accent),var(--theme-accent-text))] shadow-[0_0_8px_var(--theme-accent-glow)]"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
