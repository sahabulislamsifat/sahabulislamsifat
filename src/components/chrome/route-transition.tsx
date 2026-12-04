"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import styles from "./route-transition.module.css";

export function RouteTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isFirstRender = React.useRef(true);
  const previousPathname = React.useRef(pathname);
  const [enteringPathname, setEnteringPathname] = React.useState<string | null>(
    null
  );

  React.useLayoutEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      previousPathname.current = pathname;
      return;
    }
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
    setEnteringPathname(pathname);
  }, [pathname]);

  React.useEffect(() => {
    if (enteringPathname !== pathname) return;
    const timeout = window.setTimeout(() => setEnteringPathname(null), 320);
    return () => window.clearTimeout(timeout);
  }, [enteringPathname, pathname]);

  function handleAnimationEnd(event: React.AnimationEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) setEnteringPathname(null);
  }

  return (
    <div
      className={`${styles.content}${enteringPathname === pathname ? ` ${styles.enter}` : ""}`}
      onAnimationEnd={handleAnimationEnd}
    >
      {children}
    </div>
  );
}
