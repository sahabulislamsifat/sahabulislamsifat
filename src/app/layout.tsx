import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppProviders } from "@/components/providers/app-providers";
import {
  DEFAULT_ACCENT,
  DEFAULT_RESOLVED_THEME,
  buildThemeInitScript,
} from "@/lib/theme";
import { cn } from "@/lib/utils";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sahabulislamsifat.web.app"),
  title: {
    default: "Sahabul Islam Sifat",
    template: "%s — Sahabul Islam Sifat",
  },
  description:
    "Personal portfolio and engineering workspace of Sahabul Islam Sifat.",
  openGraph: {
    type: "website",
    url: "https://sahabulislamsifat.web.app",
    siteName: "Sahabul Islam Sifat",
    title: "Sahabul Islam Sifat",
    description:
      "Personal portfolio and engineering workspace of Sahabul Islam Sifat.",
  },
  twitter: {
    card: "summary",
    title: "Sahabul Islam Sifat",
    description:
      "Personal portfolio and engineering workspace of Sahabul Islam Sifat.",
  },
};

const THEME_INIT_SCRIPT = buildThemeInitScript();

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme={DEFAULT_RESOLVED_THEME}
      data-accent={DEFAULT_ACCENT}
      suppressHydrationWarning
      className={cn(
        geistSans.variable,
        geistMono.variable,
        "h-full antialiased"
      )}
    >
      <head>
        <script
          id="theme-init"
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-canvas text-text-primary">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
