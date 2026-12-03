"use client";

import * as React from "react";
import {
  ArrowDown,
  ArrowUp,
  Award,
  ExternalLink,
  FileCheck2,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import {
  ADMIN_SELECT_CLASS,
  AdminFieldLabel,
  AdminFrostedCard,
  AdminWorkspaceHeader,
} from "@/components/admin/admin-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import {
  BilingualInput,
  BilingualTextarea,
} from "@/components/admin/bilingual-field";
import type { MediaOption } from "@/components/admin/site-config-editors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { adminFetch } from "@/lib/admin-fetch";
import { extractGoogleDriveFileId } from "@/lib/drive";
import { cn } from "@/lib/utils";

export interface AdminCertificateItem {
  id: string;
  title: string;
  titleBn: string | null;
  issuer: string;
  issuerBn: string | null;
  issuedLabel: string;
  issuedLabelBn: string | null;
  category: string;
  driveUrl: string;
  driveFileId: string | null;
  previewMediaId: string | null;
  summary: string | null;
  summaryBn: string | null;
  sortOrder: number;
  isVisible: boolean;
}

const CERTIFICATE_CATEGORIES = [
  "Academic",
  "Software & AI",
  "Digital Skills",
  "Competition",
  "Volunteer & Leadership",
];

function emptyCertificateForm(sortOrder: number) {
  return {
    title: "",
    titleBn: "",
    issuer: "",
    issuerBn: "",
    issuedLabel: String(new Date().getFullYear()),
    issuedLabelBn: "",
    category: "Academic",
    driveUrl: "",
    previewMediaId: "",
    summary: "",
    summaryBn: "",
    sortOrder,
    isVisible: true,
  };
}

function toCertificateForm(cert: AdminCertificateItem) {
  return {
    title: cert.title,
    titleBn: cert.titleBn ?? "",
    issuer: cert.issuer,
    issuerBn: cert.issuerBn ?? "",
    issuedLabel: cert.issuedLabel,
    issuedLabelBn: cert.issuedLabelBn ?? "",
    category: cert.category,
    driveUrl: cert.driveUrl,
    previewMediaId: cert.previewMediaId ?? "",
    summary: cert.summary ?? "",
    summaryBn: cert.summaryBn ?? "",
    sortOrder: cert.sortOrder,
    isVisible: cert.isVisible,
  };
}

interface CertMutationResponse {
  certificate?: AdminCertificateItem;
  revision?: {
    draftRevision: number;
    liveRevision: number;
    hasUnpublished: boolean;
  };
}

export function CertificatesManager({
  initialCertificates,
  mediaOptions,
}: {
  initialCertificates: AdminCertificateItem[];
  mediaOptions: MediaOption[];
}) {
  const { applyRevisionUpdate, notify } = useAdminWorkspace();
  const [certificates, setCertificates] = React.useState(initialCertificates);
  const [editingId, setEditingId] = React.useState<string | "new">(
    initialCertificates[0]?.id ?? "new"
  );
  const [form, setForm] = React.useState(() =>
    initialCertificates[0]
      ? toCertificateForm(initialCertificates[0])
      : emptyCertificateForm(1)
  );
  const [saving, setSaving] = React.useState(false);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  function selectCertificate(cert: AdminCertificateItem | null) {
    if (!cert) {
      setEditingId("new");
      setForm(emptyCertificateForm(certificates.length + 1));
      return;
    }
    setEditingId(cert.id);
    setForm(toCertificateForm(cert));
  }

  const parsedDrivePreviewId = React.useMemo(
    () => extractGoogleDriveFileId(form.driveUrl),
    [form.driveUrl]
  );

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        titleBn: form.titleBn.trim() || null,
        issuer: form.issuer.trim(),
        issuerBn: form.issuerBn.trim() || null,
        issuedLabel: form.issuedLabel.trim(),
        issuedLabelBn: form.issuedLabelBn.trim() || null,
        category: form.category.trim(),
        driveUrl: form.driveUrl.trim(),
        previewMediaId: form.previewMediaId.trim() || null,
        summary: form.summary.trim() || null,
        summaryBn: form.summaryBn.trim() || null,
        sortOrder: Number.isFinite(form.sortOrder)
          ? Math.max(0, Math.min(999, form.sortOrder))
          : 0,
        isVisible: form.isVisible,
      };

      const isCreate = editingId === "new";
      const result = await adminFetch<CertMutationResponse>(
        isCreate
          ? "/api/admin/certificates"
          : `/api/admin/certificates/${editingId}`,
        {
          method: isCreate ? "POST" : "PATCH",
          body: payload,
        }
      );

      if (!result.ok || !result.data.certificate) {
        notify(
          "error",
          result.ok ? "Failed to save certificate." : result.error
        );
        return;
      }

      const saved = result.data.certificate;
      setCertificates((prev) =>
        (isCreate
          ? [...prev, saved]
          : prev.map((c) => (c.id === saved.id ? saved : c))
        ).sort((a, b) => a.sortOrder - b.sortOrder)
      );
      setEditingId(saved.id);
      setForm(toCertificateForm(saved));
      if (result.data.revision) {
        applyRevisionUpdate(result.data.revision);
      }
      notify(
        "success",
        isCreate
          ? `Added certificate "${saved.title}".`
          : `Saved certificate "${saved.title}".`
      );
    } catch {
      notify("error", "Unexpected error saving certificate.");
    } finally {
      setSaving(false);
    }
  }

  async function handleReorder(cert: AdminCertificateItem, delta: -1 | 1) {
    if (busyId) return;
    const nextOrder = Math.max(0, Math.min(999, cert.sortOrder + delta));
    setBusyId(cert.id);
    try {
      const result = await adminFetch<CertMutationResponse>(
        `/api/admin/certificates/${cert.id}`,
        {
          method: "PATCH",
          body: { sortOrder: nextOrder },
        }
      );
      if (!result.ok || !result.data.certificate) {
        notify(
          "error",
          result.ok ? "Unable to reorder certificate." : result.error
        );
        return;
      }

      const saved = result.data.certificate;
      setCertificates((prev) =>
        prev
          .map((item) => (item.id === saved.id ? saved : item))
          .sort((a, b) => a.sortOrder - b.sortOrder)
      );
      if (result.data.revision) {
        applyRevisionUpdate(result.data.revision);
      }
      notify("info", `Updated sort order for "${saved.title}" (#${saved.sortOrder}).`);
    } catch {
      notify("error", "Unexpected error reordering certificate.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleVisibility(cert: AdminCertificateItem) {
    if (busyId) return;
    setBusyId(cert.id);
    try {
      const result = await adminFetch<CertMutationResponse>(
        `/api/admin/certificates/${cert.id}`,
        {
          method: "PATCH",
          body: { isVisible: !cert.isVisible },
        }
      );
      if (!result.ok || !result.data.certificate) {
        notify(
          "error",
          result.ok ? "Unable to toggle certificate visibility." : result.error
        );
        return;
      }

      const saved = result.data.certificate;
      setCertificates((prev) =>
        prev.map((item) => (item.id === saved.id ? saved : item))
      );
      if (editingId === saved.id) {
        setForm((prev) => ({ ...prev, isVisible: saved.isVisible }));
      }
      if (result.data.revision) {
        applyRevisionUpdate(result.data.revision);
      }
      notify(
        "success",
        `"${saved.title}" is now ${saved.isVisible ? "visible" : "hidden"} on public pages.`
      );
    } catch {
      notify("error", "Unexpected error updating certificate visibility.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(cert: AdminCertificateItem) {
    if (busyId) return;
    setBusyId(cert.id);
    try {
      const result = await adminFetch<CertMutationResponse>(
        `/api/admin/certificates/${cert.id}`,
        {
          method: "DELETE",
        }
      );
      if (!result.ok) {
        notify("error", result.error);
        return;
      }

      const remaining = certificates.filter((item) => item.id !== cert.id);
      setCertificates(remaining);
      if (editingId === cert.id) {
        selectCertificate(remaining[0] ?? null);
      }
      if (result.data.revision) {
        applyRevisionUpdate(result.data.revision);
      }
      notify("success", `Deleted certificate "${cert.title}".`);
    } catch {
      notify("error", "Unexpected error removing certificate.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <AdminWorkspaceHeader
        eyebrow="CONTENT · CERTIFICATES & ACHIEVEMENTS"
        title="Certificates & Verified Credentials"
        description="Manage Google Drive certificate links (auto-parsing preview file IDs server-side), custom categories, side-by-side EN + বাংলা labels, and R2 thumbnail overrides."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => selectCertificate(null)}
            className="font-mono text-xs"
          >
            <Plus className="size-3.5" />
            <span>Add Certificate</span>
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-5">
          {certificates.length === 0 ? (
            <AdminFrostedCard className="py-10 text-center">
              <Award className="mx-auto size-6 text-primary-text" />
              <p className="mt-2.5 text-sm font-medium text-foreground">
                No certificates recorded yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Add Google Drive certificates or achievements using the form on the right.
              </p>
            </AdminFrostedCard>
          ) : (
            certificates.map((cert) => {
              const active = editingId === cert.id;
              const isRowBusy = busyId === cert.id;
              return (
                <div
                  key={cert.id}
                  className={cn(
                    "rounded-sm border p-3.5 transition-colors",
                    active
                      ? "border-primary-line bg-primary-soft"
                      : "border-line bg-(--cms-well) hover:border-line-strong"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => selectCertificate(cert)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[10px] text-primary-text tabular-nums">
                          #{cert.sortOrder}
                        </span>
                        <span className="rounded-xs border border-line bg-surface-solid px-2 py-0.5 font-mono text-[10px] text-ink-soft">
                          {cert.category}
                        </span>
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {cert.issuedLabel}
                        </span>
                      </div>
                      <div className="mt-1.5 text-sm font-semibold text-foreground wrap-anywhere">
                        {cert.title}
                      </div>
                      <div className="mt-0.5 text-xs text-muted-foreground wrap-anywhere">
                        {cert.issuer}
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        disabled={Boolean(busyId)}
                        onClick={() => void handleReorder(cert, -1)}
                        aria-label={`Move ${cert.title} up`}
                        className="rounded-xs p-1 text-muted-foreground hover:text-foreground disabled:opacity-40"
                      >
                        <ArrowUp className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(busyId)}
                        onClick={() => void handleReorder(cert, 1)}
                        aria-label={`Move ${cert.title} down`}
                        className="rounded-xs p-1 text-muted-foreground hover:text-foreground disabled:opacity-40"
                      >
                        <ArrowDown className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(busyId)}
                        onClick={() => void handleDelete(cert)}
                        aria-label={`Delete ${cert.title}`}
                        className="rounded-xs p-1 text-muted-foreground hover:text-destructive disabled:opacity-40"
                      >
                        {isRowBusy ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="size-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-line/60 pt-2">
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
                      <FileCheck2 className="size-3 text-primary-text" />
                      <span>
                        {cert.driveFileId
                          ? `Drive ID: ${cert.driveFileId.slice(0, 10)}...`
                          : "External HTTPS"}
                      </span>
                    </span>
                    <label className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
                      <span>{cert.isVisible ? "Visible" : "Hidden"}</span>
                      <Switch
                        checked={cert.isVisible}
                        disabled={Boolean(busyId)}
                        onCheckedChange={() => void handleToggleVisibility(cert)}
                        aria-label={`Toggle visibility for ${cert.title}`}
                      />
                    </label>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <AdminFrostedCard className="lg:col-span-7">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <h2 className="text-sm font-semibold text-foreground">
                {editingId === "new"
                  ? "Add Certificate"
                  : `Editing: ${form.title || "Certificate"}`}
              </h2>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Save className="size-3.5" />
                )}
                <span>{saving ? "Saving..." : "Save Certificate"}</span>
              </Button>
            </div>

            <BilingualInput
              id="cert-title"
              label="Certificate Title"
              required
              valueEn={form.title}
              valueBn={form.titleBn}
              onChangeEn={(v) => setForm((prev) => ({ ...prev, title: v }))}
              onChangeBn={(v) => setForm((prev) => ({ ...prev, titleBn: v }))}
            />

            <BilingualInput
              id="cert-issuer"
              label="Issuing Organization"
              required
              valueEn={form.issuer}
              valueBn={form.issuerBn}
              onChangeEn={(v) => setForm((prev) => ({ ...prev, issuer: v }))}
              onChangeBn={(v) => setForm((prev) => ({ ...prev, issuerBn: v }))}
            />

            <BilingualInput
              id="cert-issued"
              label="Issued Date / Year"
              required
              enPlaceholder="2026 or Nov 2025"
              valueEn={form.issuedLabel}
              valueBn={form.issuedLabelBn}
              onChangeEn={(v) =>
                setForm((prev) => ({ ...prev, issuedLabel: v }))
              }
              onChangeBn={(v) =>
                setForm((prev) => ({ ...prev, issuedLabelBn: v }))
              }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <AdminFieldLabel htmlFor="cert-cat" label="Category" />
                <Input
                  id="cert-cat"
                  value={form.category}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, category: e.target.value }))
                  }
                  required
                />
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {CERTIFICATE_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, category: cat }))
                      }
                      className={cn(
                        "rounded-xs border px-1.5 py-0.5 font-mono text-[10px] transition-colors",
                        form.category === cat
                          ? "border-primary-line bg-primary-soft text-primary-text"
                          : "border-line bg-(--cms-well) text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <AdminFieldLabel htmlFor="cert-sort" label="Sort Order" />
                <Input
                  id="cert-sort"
                  type="number"
                  min={0}
                  max={999}
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      sortOrder: Number.parseInt(e.target.value, 10) || 0,
                    }))
                  }
                />
              </div>
            </div>

            <div>
              <AdminFieldLabel
                htmlFor="cert-drive-url"
                label="Google Drive Share URL (or HTTPS Certificate URL)"
                hint="Supports /file/d/<ID>/view, /open?id=<ID>, docs.google.com, or HTTPS links"
              />
              <Input
                id="cert-drive-url"
                type="url"
                value={form.driveUrl}
                placeholder="https://drive.google.com/file/d/.../view"
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, driveUrl: e.target.value }))
                }
                required
              />
              {form.driveUrl.trim().length > 0 ? (
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground">
                  <span>
                    {parsedDrivePreviewId
                      ? `Detected Google Drive File ID: ${parsedDrivePreviewId}`
                      : "External certificate URL (opens directly in new tab)"}
                  </span>
                  <a
                    href={form.driveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-primary-text hover:underline"
                  >
                    <span>Test link</span>
                    <ExternalLink className="size-3" />
                  </a>
                </div>
              ) : null}
            </div>

            <div>
              <AdminFieldLabel
                htmlFor="cert-media"
                label="Custom R2 Thumbnail (optional)"
              />
              <select
                id="cert-media"
                value={form.previewMediaId}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    previewMediaId: e.target.value,
                  }))
                }
                className={ADMIN_SELECT_CLASS}
              >
                <option value="">None (use Drive embed / external icon)</option>
                {mediaOptions.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.filename}
                  </option>
                ))}
              </select>
            </div>

            <BilingualTextarea
              id="cert-summary"
              label="Achievement Context / Summary"
              rows={3}
              enPlaceholder="Optional 1–2 line verification summary..."
              valueEn={form.summary}
              valueBn={form.summaryBn}
              onChangeEn={(v) => setForm((prev) => ({ ...prev, summary: v }))}
              onChangeBn={(v) => setForm((prev) => ({ ...prev, summaryBn: v }))}
            />

            <label className="flex items-center justify-between gap-2 rounded-xs border border-line bg-(--cms-well) px-3 py-2.5 text-xs">
              <span>Visible on public /resume &amp; /story credential drawer</span>
              <Switch
                checked={form.isVisible}
                onCheckedChange={(checked) =>
                  setForm((prev) => ({ ...prev, isVisible: checked }))
                }
              />
            </label>
          </form>
        </AdminFrostedCard>
      </div>
    </div>
  );
}
