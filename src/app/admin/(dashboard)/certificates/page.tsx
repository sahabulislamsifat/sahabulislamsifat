import { CertificatesManager } from "@/components/admin/certificates-manager";
import { requireAdminPageSession } from "@/lib/admin-auth-guard";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminCertificatesPage() {
  await requireAdminPageSession();
  const [certificates, media] = await Promise.all([
    db.certificate.findMany({
      orderBy: [{ sortOrder: "asc" }, { issuedLabel: "desc" }, { title: "asc" }],
    }),
    db.mediaAsset.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, url: true, filename: true },
    }),
  ]);

  return (
    <CertificatesManager
      initialCertificates={certificates.map((c) => ({
        id: c.id,
        title: c.title,
        titleBn: c.titleBn,
        issuer: c.issuer,
        issuerBn: c.issuerBn,
        issuedLabel: c.issuedLabel,
        issuedLabelBn: c.issuedLabelBn,
        category: c.category,
        driveUrl: c.driveUrl,
        driveFileId: c.driveFileId,
        previewMediaId: c.previewMediaId,
        summary: c.summary,
        summaryBn: c.summaryBn,
        sortOrder: c.sortOrder,
        isVisible: c.isVisible,
      }))}
      mediaOptions={media}
    />
  );
}
