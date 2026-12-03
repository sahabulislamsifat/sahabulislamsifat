import { LinksManager } from "@/components/admin/links-manager";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminLinksPage() {
  await requireAdminPageSession();
  const links = await db.profileLink.findMany({
    orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
  });

  return (
    <LinksManager
      initialLinks={links.map((l) => ({
        id: l.id,
        label: l.label,
        labelBn: l.labelBn,
        handle: l.handle,
        description: l.description,
        descriptionBn: l.descriptionBn,
        url: l.url,
        category: l.category === "Social" ? "Social" : "Work",
        iconKey:
          l.iconKey === "github" ||
          l.iconKey === "linkedin" ||
          l.iconKey === "facebook" ||
          l.iconKey === "mail"
            ? l.iconKey
            : "globe",
        featured: l.featured,
        sortOrder: l.sortOrder,
      }))}
    />
  );
}
