import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Hind_Siliguri } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AppProviders } from "@/components/providers/app-providers";
import {
  DEFAULT_ACCENT,
  DEFAULT_RESOLVED_THEME,
  DEFAULT_THEME_MODE,
  THEME_COLORS,
  buildThemeInitScript,
} from "@/lib/theme";
import { DEFAULT_LOCALE } from "@/lib/i18n/locale";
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

const hindSiliguri = Hind_Siliguri({
  variable: "--font-bengali",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const { siteConfig, siteUrl } = await getLiveSeoContext();
  const ogImage = siteConfig.seo.ogImageUrl ?? `${siteUrl}/opengraph-image`;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: siteConfig.seo.title,
      template: `%s — ${siteConfig.identity.fullName}`,
    },
    description: siteConfig.seo.description,
    alternates: { canonical: siteUrl },
    applicationName: siteConfig.identity.fullName,
    appleWebApp: {
      title: "Sifat",
    },
    authors: [{ name: siteConfig.identity.fullName, url: siteUrl }],
    creator: siteConfig.identity.fullName,
    formatDetection: {
      telephone: false,
    },
    openGraph: {
      type: "website",
      url: siteUrl,
      siteName: siteConfig.identity.fullName,
      locale: "en_US",
      alternateLocale: ["bn_BD"],
      title: siteConfig.seo.title,
      description: siteConfig.seo.description,
      images: [{
        url: ogImage,
        width: 1200,
        height: 630,
        alt: siteConfig.seo.title,
      }],
    },
    twitter: {
      card: "summary_large_image",
      title: siteConfig.seo.title,
      description: siteConfig.seo.description,
      images: [ogImage],
    },
  };
}

const THEME_INIT_SCRIPT = buildThemeInitScript();
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang={DEFAULT_LOCALE}
      data-scroll-behavior="smooth"
      data-locale={DEFAULT_LOCALE}
      data-theme={DEFAULT_THEME_MODE}
      data-theme-resolved={DEFAULT_RESOLVED_THEME}
      data-accent={DEFAULT_ACCENT}
      suppressHydrationWarning
      className={cn(
        geistSans.variable,
        geistMono.variable,
        hindSiliguri.variable,
        DEFAULT_RESOLVED_THEME === "dark" && "dark",
        "h-full antialiased"
      )}
    >
      <head>
        <script
          id="theme-init"
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
      </head>
      <body suppressHydrationWarning className="min-h-full flex flex-col font-sans bg-canvas text-foreground">
        <AppProviders>{children}</AppProviders>
        <Analytics />
      </body>
    </html>
  );
}
