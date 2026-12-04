import type { Metadata } from "next";
import { Suspense } from "react";
import { RouteTransition } from "@/components/chrome/route-transition";

export const metadata: Metadata = {
  title: {
    default: "Sahabul Islam Sifat Admin",
    template: "%s — Sahabul Islam Sifat Admin",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={children}>
      <RouteTransition>{children}</RouteTransition>
    </Suspense>
  );
}
