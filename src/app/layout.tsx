import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AppProviders } from "@/components/providers/app-providers";
import {
  DEFAULT_ACCENT,
  DEFAULT_RESOLVED_THEME,
  buildThemeInitScript,
} from "@/lib/theme";
import { getLiveSeoContext } from "@/lib/seo";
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

export async function generateMetadata(): Promise<Metadata> {
  const { siteConfig, siteUrl } = await getLiveSeoContext();
  const ogImage = siteConfig.seo.ogImageUrl
    ? [
        {
          url: siteConfig.seo.ogImageUrl,
          width: 1200,
          height: 630,
          alt: siteConfig.seo.title,
        },
      ]
    : undefined;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: siteConfig.seo.title,
      template: `%s — ${siteConfig.identity.fullName}`,
    },
    description: siteConfig.seo.description,
    authors: [{ name: siteConfig.identity.fullName, url: siteUrl }],
    creator: siteConfig.identity.fullName,
    openGraph: {
      type: "website",
      url: siteUrl,
      siteName: siteConfig.identity.fullName,
      title: siteConfig.seo.title,
      description: siteConfig.seo.description,
      ...(ogImage ? { images: ogImage } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: siteConfig.seo.title,
      description: siteConfig.seo.description,
      ...(siteConfig.seo.ogImageUrl
        ? { images: [siteConfig.seo.ogImageUrl] }
        : {}),
    },
  };
}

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
        <Analytics />
      </body>
    </html>
  );
}
