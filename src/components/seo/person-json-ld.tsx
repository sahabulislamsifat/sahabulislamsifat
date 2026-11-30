import { buildPersonWebsiteJsonLd } from "@/lib/seo";
import type { SiteConfigPayload } from "@/lib/validations";

interface PersonJsonLdProps {
  siteConfig: SiteConfigPayload;
  siteUrl: string;
  profileUrls: readonly string[];
}

export function PersonJsonLd({
  siteConfig,
  siteUrl,
  profileUrls,
}: PersonJsonLdProps) {
  const graph = buildPersonWebsiteJsonLd(siteConfig, siteUrl, profileUrls);
  const safeJson = JSON.stringify(graph).replace(/</g, "\\u003c");

  return (
    <script
      id="person-website-jsonld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}
