import { OG_IMAGE_SIZE, renderPortfolioOgImage } from "@/lib/og-card";
import { getLiveSeoContext } from "@/lib/seo";

export const alt =
  "Sahabul Islam Sifat — AI-First Full-Stack Web, App & Software Developer";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const { siteConfig, siteUrl } = await getLiveSeoContext();
  const host = siteUrl.replace(/^https?:\/\//i, "");

  return renderPortfolioOgImage({
    eyebrow: "PERSONAL PORTFOLIO · FULL-STACK SYSTEMS",
    title: `${siteConfig.identity.fullName} — ${siteConfig.identity.title}`,
    subtitle: siteConfig.seo.description,
    badges: [
      "TypeScript",
      "Next.js",
      "React",
      "PostgreSQL",
      "Prisma",
      "Three.js",
    ],
    monogram: siteConfig.identity.monogram,
    footerLeft: `${siteConfig.identity.location} (${siteConfig.identity.timezone})`,
    footerRight: host,
  });
}
