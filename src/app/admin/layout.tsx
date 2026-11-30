import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Control Plane",
    template: "%s — Control Plane",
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
  return children;
}
