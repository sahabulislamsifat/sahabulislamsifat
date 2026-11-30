"use client";

import * as React from "react";
import {
  AlertCircle,
  Check,
  Copy,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import {
  AdminFrostedCard,
  AdminWorkspaceHeader,
} from "@/components/admin/admin-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ALLOWED_MEDIA_MIME_TYPES,
  MAX_MEDIA_SIZE_BYTES,
} from "@/lib/validations";
import { cn } from "@/lib/utils";

export interface AdminMediaItem {
  id: string;
  key: string;
  url: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  altText: string | null;
  createdAt: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function readImageDimensions(
  file: File
): Promise<{ width: number | null; height: number | null }> {
  if (file.type === "image/svg+xml") {
    return { width: null, height: null };
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || null,
        height: img.naturalHeight || null,
      });
      URL.revokeObjectURL(objectUrl);
    };
    img.onerror = () => {
      resolve({ width: null, height: null });
      URL.revokeObjectURL(objectUrl);
    };
    img.src = objectUrl;
  });
}

export function MediaGrid({
  initialAssets,
  r2Configured,
}: {
  initialAssets: AdminMediaItem[];
  r2Configured: boolean;
}) {
  const { notify, applyRevisionUpdate } = useAdminWorkspace();
  const [assets, setAssets] = React.useState(initialAssets);
  const [altDrafts, setAltDrafts] = React.useState<Record<string, string>>(() =>
    Object.fromEntries(initialAssets.map((a) => [a.id, a.altText ?? ""]))
  );
  const [dragActive, setDragActive] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [savingAltId, setSavingAltId] = React.useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(
    null
  );
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  async function uploadSingleFile(file: File) {
    if (!r2Configured) {
      notify("error", "Cloudflare R2 credentials are not configured.");
      return;
    }

    if (
      !ALLOWED_MEDIA_MIME_TYPES.includes(
        file.type as (typeof ALLOWED_MEDIA_MIME_TYPES)[number]
      )
    ) {
      notify(
        "error",
        `Unsupported MIME type (${file.type || "unknown"}). Use WebP, PNG, JPEG, AVIF, or SVG.`
      );
      return;
    }

    if (file.size <= 0 || file.size > MAX_MEDIA_SIZE_BYTES) {
      notify("error", "File must be larger than 0 bytes and at most 5 MB.");
      return;
    }

    setUploading(true);
    try {
      const presignRes = await fetch("/api/admin/media/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
        }),
      });
      const presignData = (await presignRes.json()) as {
        uploadUrl?: string;
        key?: string;
        publicUrl?: string;
        error?: string;
      };

      if (
        !presignRes.ok ||
        !presignData.uploadUrl ||
        !presignData.key ||
        !presignData.publicUrl
      ) {
        notify("error", presignData.error ?? "Failed to create R2 presigned URL.");
        return;
      }

      const putRes = await fetch(presignData.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!putRes.ok) {
        notify("error", `Direct R2 upload failed (${putRes.status}).`);
        return;
      }

      const dims = await readImageDimensions(file);
      const confirmRes = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: presignData.key,
          url: presignData.publicUrl,
          filename: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          width: dims.width,
          height: dims.height,
          altText: file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " "),
        }),
      });

      const confirmData = (await confirmRes.json()) as {
        asset?: AdminMediaItem;
        error?: string;
      };

      if (!confirmRes.ok || !confirmData.asset) {
        notify("error", confirmData.error ?? "Failed to save MediaAsset record.");
        return;
      }

      const created = confirmData.asset;
      setAssets((prev) => [created, ...prev]);
      setAltDrafts((prev) => ({
        ...prev,
        [created.id]: created.altText ?? "",
      }));
      notify("success", `Uploaded ${created.filename} to Cloudflare R2.`);
    } catch {
      notify("error", "Unexpected error during R2 media upload.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveAltText(id: string) {
    setSavingAltId(id);
    try {
      const nextAlt = (altDrafts[id] ?? "").trim() || null;
      const res = await fetch(`/api/admin/media/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ altText: nextAlt }),
      });

      const data = (await res.json()) as {
        asset?: AdminMediaItem;
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
        error?: string;
      };

      if (!res.ok || !data.asset) {
        notify("error", data.error ?? "Failed to update alt text.");
        return;
      }

      setAssets((prev) =>
        prev.map((item) => (item.id === id ? { ...item, altText: nextAlt } : item))
      );
      if (data.revision) {
        applyRevisionUpdate(data.revision);
      }
      notify("success", "Saved image alt text.");
    } catch {
      notify("error", "Network error saving alt text.");
    } finally {
      setSavingAltId(null);
    }
  }

  async function handleCopyUrl(id: string, url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 2000);
    } catch {
      notify("error", "Clipboard write permission denied.");
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/media/${id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify("error", data.error ?? "Failed to delete media asset.");
        return;
      }

      setAssets((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      notify("success", "Deleted object from R2 and database.");
    } catch {
      notify("error", "Network error deleting media asset.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <AdminWorkspaceHeader
        eyebrow="ASSETS · CLOUDFLARE R2"
        title="Media Library"
        description="Direct presigned R2 uploads for project showcase imagery, Open Graph previews, and your avatar. Max 5 MB per asset (WebP, PNG, JPEG, AVIF, SVG)."
      />

      {!r2Configured && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-sm border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-text-primary"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-500" />
          <div>
            <div className="font-semibold">Cloudflare R2 env variables missing</div>
            <p className="mt-0.5 text-text-secondary">
              Configure <code className="font-mono">R2_ACCOUNT_ID</code>,{" "}
              <code className="font-mono">R2_ACCESS_KEY_ID</code>,{" "}
              <code className="font-mono">R2_SECRET_ACCESS_KEY</code>,{" "}
              <code className="font-mono">R2_BUCKET_NAME</code>, and{" "}
              <code className="font-mono">R2_PUBLIC_BASE_URL</code> to upload or delete assets.
            </p>
          </div>
        </div>
      )}

      {/* Drag-and-Drop Presigned Uploader */}
      <AdminFrostedCard className="mb-6">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void uploadSingleFile(file);
          }}
          className={cn(
            "flex flex-col items-center justify-center rounded-sm border border-dashed p-8 text-center transition-colors",
            dragActive
              ? "border-accent bg-accent-soft"
              : "border-border-strong bg-subtle/40"
          )}
        >
          <Upload className="size-6 text-accent" />
          <p className="mt-3 text-sm font-medium text-text-primary">
            {uploading
              ? "Uploading directly to Cloudflare R2..."
              : "Drop an image here or select a file"}
          </p>
          <p className="mt-1 font-mono text-xs text-text-muted">
            WebP · PNG · JPEG · AVIF · SVG up to 5 MB (presigned PUT)
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_MEDIA_MIME_TYPES.join(",")}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                void uploadSingleFile(file);
              }
              e.target.value = "";
            }}
          />

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!r2Configured || uploading}
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 font-mono text-xs"
          >
            {uploading ? "Uploading..." : "Choose image file"}
          </Button>
        </div>
      </AdminFrostedCard>

      {/* Media Assets Grid */}
      {assets.length === 0 ? (
        <AdminFrostedCard className="py-12 text-center">
          <p className="text-sm font-medium text-text-primary">
            No uploaded R2 media assets yet
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Upload images above to attach custom covers in Projects or update your Identity avatar.
          </p>
        </AdminFrostedCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {assets.map((asset) => (
            <AdminFrostedCard key={asset.id} className="flex flex-col justify-between p-4">
              <div>
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-sm border border-border-subtle bg-subtle">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset.url}
                    alt={asset.altText || asset.filename}
                    className="size-full object-cover"
                  />
                </div>

                <div className="mt-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-text-primary">
                      {asset.filename}
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-text-muted">
                      {asset.mimeType} · {formatBytes(asset.sizeBytes)}
                      {asset.width && asset.height
                        ? ` · ${asset.width}x${asset.height}`
                        : ""}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex gap-1.5">
                  <Input
                    value={altDrafts[asset.id] ?? ""}
                    onChange={(e) =>
                      setAltDrafts((prev) => ({
                        ...prev,
                        [asset.id]: e.target.value,
                      }))
                    }
                    placeholder="Accessible alt description..."
                    aria-label={`Alt text for ${asset.filename}`}
                    className="h-8 text-xs"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={savingAltId === asset.id}
                    onClick={() => void handleSaveAltText(asset.id)}
                    aria-label={`Save alt text for ${asset.filename}`}
                    className="h-8 shrink-0 px-2.5"
                  >
                    <Save className="size-3.5" />
                  </Button>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void handleCopyUrl(asset.id, asset.url)}
                  className="h-7 font-mono text-[11px]"
                >
                  {copiedId === asset.id ? (
                    <Check className="size-3 text-accent" />
                  ) : (
                    <Copy className="size-3 text-text-muted" />
                  )}
                  <span>{copiedId === asset.id ? "Copied" : "Copy URL"}</span>
                </Button>

                {confirmDeleteId === asset.id ? (
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      disabled={deletingId === asset.id}
                      onClick={() => void handleDelete(asset.id)}
                      className="h-7 font-mono text-[11px]"
                    >
                      {deletingId === asset.id ? "Deleting..." : "Confirm"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setConfirmDeleteId(null)}
                      className="h-7 font-mono text-[11px]"
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={!r2Configured}
                    onClick={() => setConfirmDeleteId(asset.id)}
                    className="h-7 font-mono text-[11px] text-text-secondary hover:text-destructive"
                  >
                    <Trash2 className="size-3" />
                    <span>Delete</span>
                  </Button>
                )}
              </div>
            </AdminFrostedCard>
          ))}
        </div>
      )}
    </div>
  );
}
