"use client";

import * as React from "react";
import {
  prefersReducedMotion,
  useSpotlight,
} from "@/components/motion/home-motion";
import { cn } from "@/lib/utils";

type TiltTileProps = React.HTMLAttributes<HTMLElement> & {
  as?: "div" | "article" | "section" | "figure";
  max?: number;
  frameClassName?: string;
};

/**
 * Bento card that tilts toward fine mouse pointers while translating child
 * `[data-par]` layers at distinct depths (`the external design reference` TiltTile parity).
 */
export function TiltTile({
  as = "article",
  max = 5,
  frameClassName,
  className,
  children,
  ...props
}: TiltTileProps) {
  const frame = React.useRef(0);
  const spotlight = useSpotlight<HTMLElement>();
  const Tag = as as "article";

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    spotlight.onPointerMove(event);
    if (event.pointerType !== "mouse" || prefersReducedMotion()) return;
    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      element.style.setProperty("--tilt-x", `${(-y * max).toFixed(2)}deg`);
      element.style.setProperty("--tilt-y", `${(x * max).toFixed(2)}deg`);
      element.style.setProperty("--par-x", x.toFixed(3));
      element.style.setProperty("--par-y", y.toFixed(3));
      element.setAttribute("data-tilting", "");
    });
  };

  const onPointerLeave = (event: React.PointerEvent<HTMLElement>) => {
    spotlight.onPointerLeave(event);
    cancelAnimationFrame(frame.current);
    const element = event.currentTarget;
    element.removeAttribute("data-tilting");
    for (const name of ["--tilt-x", "--tilt-y", "--par-x", "--par-y"]) {
      element.style.removeProperty(name);
    }
  };

  return (
    <div className={cn("grid min-w-0", frameClassName)}>
      <Tag
        data-spotlight=""
        {...props}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className={cn(
          "depth-tile min-w-0 rounded-sm border border-line bg-surface-solid shadow-raised",
          className
        )}
      >
        {children}
      </Tag>
    </div>
  );
}
