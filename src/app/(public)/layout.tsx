import { PublicChromeShell } from "@/components/chrome/public-chrome-shell";
import { PersonJsonLd } from "@/components/seo/person-json-ld";
import { getChromeData } from "@/lib/chrome-data";
import { getLiveSeoContext } from "@/lib/seo";

export default async function PublicLayout({
  children,
}: LayoutProps<"/">) {
  const [chromeData, seo] = await Promise.all([
    getChromeData(),
    getLiveSeoContext(),
  ]);

  return (
    <PublicChromeShell data={chromeData}>
      {children}
      <PersonJsonLd
        siteConfig={seo.siteConfig}
        siteUrl={seo.siteUrl}
        profileUrls={seo.profileUrls}
      />
    </PublicChromeShell>
  );
}
