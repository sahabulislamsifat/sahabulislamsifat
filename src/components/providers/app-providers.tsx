"use client";

import * as React from "react";
import { MotionConfig } from "framer-motion";
import { RouteProgressBar } from "@/components/chrome/route-progress-bar";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { LocaleProvider } from "@/components/providers/locale-provider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <LocaleProvider>
        <MotionConfig reducedMotion="user">
          <React.Suspense fallback={null}>
            <RouteProgressBar />
          </React.Suspense>
          {children}
        </MotionConfig>
      </LocaleProvider>
    </ThemeProvider>
  );
}
