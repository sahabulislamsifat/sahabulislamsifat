'use client';

import * as React from 'react';
import { AlertCircle, Check, Copy, Loader2, Save, Trash2, Upload, UserCheck } from 'lucide-react';
import { AdminFrostedCard, AdminWorkspaceHeader } from '@/components/admin/admin-ui';
import { useAdminWorkspace } from '@/components/admin/admin-workspace-context';
import { useLocale } from '@/components/providers/locale-provider';
import { TechBrandIcon } from '@/components/chrome/chrome-icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { adminFetch } from '@/lib/admin-fetch';
import { getAdminCopy } from '@/lib/i18n/admin-copy';
import {
  ALLOWED_MEDIA_MIME_TYPES,
  MAX_SERVER_MEDIA_SIZE_BYTES,
  type SiteConfigPayload,
} from '@/lib/validations';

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
  file: File,
): Promise<{ width: number | null; height: number | null }> {
  if (file.type === 'image/svg+xml') {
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
  const { identity, notify, applyRevisionUpdate } = useAdminWorkspace();
  const { locale } = useLocale();
  const copy = (text: string) => getAdminCopy(text, locale);
  const [assets, setAssets] = React.useState(initialAssets);
  const [altDrafts, setAltDrafts] = React.useState<Record<string, string>>(() =>
    Object.fromEntries(initialAssets.map((a) => [a.id, a.altText ?? ''])),
  );
  const [dragActive, setDragActive] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [savingAltId, setSavingAltId] = React.useState<string | null>(null);
  const [assigningSlotId, setAssigningSlotId] = React.useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  async function uploadSingleFile(file: File) {
    if (!r2Configured) {
      notify('error', 'Cloudflare R2 credentials are not configured.');
      return;
    }

    if (
      !ALLOWED_MEDIA_MIME_TYPES.includes(file.type as (typeof ALLOWED_MEDIA_MIME_TYPES)[number])
    ) {
      notify(
        'error',
        `Unsupported MIME type (${file.type || 'unknown'}). Use WebP, PNG, JPEG, AVIF, or SVG.`,
      );
      return;
    }

    if (file.size <= 0 || file.size > MAX_SERVER_MEDIA_SIZE_BYTES) {
      notify(
        'error',
        'File must be larger than 0 bytes and at most 4 MB for CORS-safe server upload.',
      );
      return;
    }

    setUploading(true);
    try {
      const dims = await readImageDimensions(file);
      const defaultAlt = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');

      const form = new FormData();
      form.set('file', file);
      form.set('altText', defaultAlt);
      if (dims.width) form.set('width', String(dims.width));
      if (dims.height) form.set('height', String(dims.height));

      const uploadResult = await adminFetch<{ asset?: AdminMediaItem }>('/api/admin/media/upload', {
        method: 'POST',
        body: form,
        timeoutMs: 25_000,
      });

      if (!uploadResult.ok || !uploadResult.data.asset) {
        notify('error', uploadResult.ok ? 'Missing uploaded asset payload.' : uploadResult.error);
        return;
      }

      const created = uploadResult.data.asset;
      setAssets((prev) => [created, ...prev]);
      setAltDrafts((prev) => ({
        ...prev,
        [created.id]: created.altText ?? '',
      }));
      notify('success', `Uploaded ${created.filename} to Cloudflare R2.`);
    } catch {
      notify('error', 'Unexpected error while uploading image.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveAltText(id: string) {
    setSavingAltId(id);
    try {
      const nextAlt = (altDrafts[id] ?? '').trim() || null;
      const result = await adminFetch<{
        asset?: AdminMediaItem;
        revision?: {
          draftRevision: number;
          liveRevision: number;
          hasUnpublished: boolean;
        };
      }>(`/api/admin/media/${id}`, {
        method: 'PATCH',
        body: { altText: nextAlt },
      });

      if (!result.ok || !result.data.asset) {
        notify('error', result.ok ? 'Failed to update alt text.' : result.error);
        return;
      }

      setAssets((prev) =>
        prev.map((item) => (item.id === id ? { ...item, altText: nextAlt } : item)),
      );
      if (result.data.revision) {
        applyRevisionUpdate(result.data.revision);
      }
      notify('success', 'Saved image alt text.');
    } catch {
      notify('error', 'Unexpected error saving alt text.');
    } finally {
      setSavingAltId(null);
    }
  }

  async function handleAssignSlot(
    asset: AdminMediaItem,
    slot: 'avatarUrl' | keyof SiteConfigPayload['identity']['mediaSlots'] | 'clear',
  ) {
    setAssigningSlotId(asset.id);
    try {
      const nextIdentity: SiteConfigPayload['identity'] = {
        ...identity,
        avatarUrl:
          slot === 'clear'
            ? identity.avatarUrl === asset.url
              ? null
              : identity.avatarUrl
            : slot === 'avatarUrl'
              ? asset.url
              : identity.avatarUrl,
        mediaSlots:
          slot === 'clear'
            ? (Object.fromEntries(
                Object.entries(identity.mediaSlots).map(([key, url]) => [
                  key,
                  url === asset.url ? null : url,
                ]),
              ) as SiteConfigPayload['identity']['mediaSlots'])
            : slot === 'avatarUrl'
              ? identity.mediaSlots
              : { ...identity.mediaSlots, [slot]: asset.url },
      };
      const result = await adminFetch<{
        draftRevision?: number;
        liveRevision?: number;
        hasUnpublished?: boolean;
        publishedAt?: string;
        draftPayload?: SiteConfigPayload;
      }>('/api/admin/site-config', {
        method: 'PATCH',
        body: { identity: nextIdentity },
      });

      if (!result.ok || !result.data.draftPayload) {
        notify('error', result.ok ? 'Failed to assign portrait avatar.' : result.error);
        return;
      }

      const data = result.data;
      applyRevisionUpdate(
        {
          draftRevision: data.draftRevision,
          liveRevision: data.liveRevision,
          hasUnpublished: data.hasUnpublished,
          publishedAt: data.publishedAt,
        },
        data.draftPayload?.identity,
      );
      notify('success', `Assigned ${asset.filename} to the selected draft image slot.`);
    } catch {
      notify('error', 'Unexpected error updating identity avatar.');
    } finally {
      setAssigningSlotId(null);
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
      notify('error', 'Clipboard write permission denied.');
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const result = await adminFetch(`/api/admin/media/${id}`, {
        method: 'DELETE',
      });
      if (!result.ok) {
        notify('error', result.error);
        return;
      }

      setAssets((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      notify('success', 'Deleted object from Cloudflare R2 and Postgres.');
    } catch {
      notify('error', 'Unexpected error deleting media asset.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <AdminWorkspaceHeader
        eyebrow="Assets · Cloudflare R2"
        title="Media library"
        description="CORS-safe server upload directly into Cloudflare R2 for your portrait avatar, project showcase frames, and Open Graph banners. Up to 4 MB per asset (WebP, PNG, JPEG, AVIF, SVG)."
      />

      <div className="inline-flex items-center gap-2 rounded-xs border border-line bg-surface-solid px-3 py-2 text-xs text-muted-foreground">
        <TechBrandIcon name="Cloudflare R2" size={15} />
        <span>{copy('Cloudflare R2 media storage')}</span>
      </div>

      {!r2Configured ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xs border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-foreground"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-500" />
          <div>
            <div className="font-semibold">{copy('Cloudflare R2 env variables missing')}</div>
            <p className="mt-0.5 text-ink-soft">
              Configure <code className="font-mono">R2_ACCOUNT_ID</code>,{' '}
              <code className="font-mono">R2_ACCESS_KEY_ID</code>,{' '}
              <code className="font-mono">R2_SECRET_ACCESS_KEY</code>,{' '}
              <code className="font-mono">R2_BUCKET_NAME</code>, and{' '}
              <code className="font-mono">R2_PUBLIC_BASE_URL</code> to upload or delete assets.
            </p>
          </div>
        </div>
      ) : null}

      {/* Drag-and-Drop Dropzone */}
      <AdminFrostedCard>
        <div
          data-dragging={dragActive ? 'true' : undefined}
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
          className="cms-dropzone flex flex-col items-center justify-center p-8 text-center"
        >
          <span className="grid size-11 place-items-center rounded-xs border border-primary-line bg-primary-soft text-primary-text">
            <Upload className="size-5" aria-hidden="true" />
          </span>

          <p className="mt-3 text-sm font-medium text-foreground">
            {uploading
              ? copy('Uploading securely to Cloudflare R2...')
              : copy('Drop an image here or choose a file')}
          </p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            WebP · PNG · JPEG · AVIF · SVG up to 4 MB
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_MEDIA_MIME_TYPES.join(',')}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                void uploadSingleFile(file);
              }
              e.target.value = '';
            }}
          />

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!r2Configured || uploading}
            onClick={() => fileInputRef.current?.click()}
            className="mt-4"
          >
            {copy(uploading ? 'Uploading...' : 'Choose image file')}
          </Button>
        </div>
      </AdminFrostedCard>

      {/* Media Assets Grid */}
      {assets.length === 0 ? (
        <AdminFrostedCard className="py-12 text-center">
          <p className="text-sm font-medium text-foreground">No uploaded R2 media assets yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Upload your portrait or project covers above, then assign them in one click.
          </p>
        </AdminFrostedCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {assets.map((asset) => {
            const assignedSlots = [
              ['Primary portrait', identity.avatarUrl],
              ['Navbar', identity.mediaSlots.navbarAvatarUrl],
              ['Story', identity.mediaSlots.storyPortraitUrl],
              ['Résumé', identity.mediaSlots.resumePortraitUrl],
              ['Links', identity.mediaSlots.linksPortraitUrl],
              ['Open Graph', identity.mediaSlots.ogBannerUrl],
            ]
              .filter(([, url]) => url === asset.url)
              .map(([label]) => label);

            return (
              <AdminFrostedCard key={asset.id} className="flex flex-col justify-between p-4">
                <div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xs bg-(--cms-well)">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={asset.url}
                      alt={asset.altText || asset.filename}
                      className="size-full object-cover"
                    />
                    {assignedSlots.length ? (
                      <div className="absolute top-2 right-2 flex max-w-[90%] flex-wrap justify-end gap-1">
                        {assignedSlots.map((label) => (
                          <span
                            key={label}
                            className="rounded-xs border border-primary-line bg-surface-solid/90 px-1.5 py-0.5 font-mono text-[9px] text-primary-text backdrop-blur-md"
                          >
                            {label}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-3 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-foreground">
                        {asset.filename}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                        {asset.mimeType} · {formatBytes(asset.sizeBytes)}
                        {asset.width && asset.height ? ` · ${asset.width}x${asset.height}` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex gap-1.5">
                    <Input
                      value={altDrafts[asset.id] ?? ''}
                      onChange={(e) =>
                        setAltDrafts((prev) => ({
                          ...prev,
                          [asset.id]: e.target.value,
                        }))
                      }
                      placeholder={copy('Accessible alt description...')}
                      aria-label={copy(`Alt text for ${asset.filename}`)}
                      className="h-11 min-h-11 text-base sm:text-sm"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={savingAltId === asset.id}
                      onClick={() => void handleSaveAltText(asset.id)}
                      aria-label={copy(`Save alt text for ${asset.filename}`)}
                      className="h-9 shrink-0 px-2.5"
                    >
                      {savingAltId === asset.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Save className="size-3.5" />
                      )}
                    </Button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={() => void handleCopyUrl(asset.id, asset.url)}
                    >
                      {copiedId === asset.id ? (
                        <Check className="size-3 text-primary-text" />
                      ) : (
                        <Copy className="size-3 text-muted-foreground" />
                      )}
                      <span>{copy(copiedId === asset.id ? 'Copied' : 'Copy URL')}</span>
                    </Button>

                    <label className="inline-flex items-center gap-1.5">
                      {assigningSlotId === asset.id ? (
                        <Loader2 className="size-3 animate-spin" />
                      ) : (
                        <UserCheck className="size-3" />
                      )}
                      <span className="sr-only">
                        {copy(`Assign image slot for ${asset.filename}`)}
                      </span>
                      <select
                        aria-label={copy(`Assign image slot for ${asset.filename}`)}
                        className="h-7 rounded-xs border border-line bg-surface-solid px-2 text-[11px] text-foreground"
                        value=""
                        disabled={assigningSlotId === asset.id}
                        onChange={(event) => {
                          const slot = event.currentTarget.value as
                            | 'avatarUrl'
                            | keyof SiteConfigPayload['identity']['mediaSlots']
                            | 'clear';
                          if (slot) void handleAssignSlot(asset, slot);
                          event.currentTarget.value = '';
                        }}
                      >
                        <option value="">{copy('Assign to Slot ▾')}</option>
                        <option value="avatarUrl">
                          {copy('Primary Portrait (Default Fallback)')}
                        </option>
                        <option value="navbarAvatarUrl">{copy('Navbar Avatar')}</option>
                        <option value="storyPortraitUrl">{copy('Story Hero Portrait')}</option>
                        <option value="resumePortraitUrl">{copy('Résumé Headshot')}</option>
                        <option value="linksPortraitUrl">{copy('Links Calling Card')}</option>
                        <option value="ogBannerUrl">{copy('Default Open Graph Banner')}</option>
                        <option value="clear">{copy('Clear slots assigned to this image')}</option>
                      </select>
                    </label>
                  </div>

                  {confirmDeleteId === asset.id ? (
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        size="xs"
                        variant="destructive"
                        disabled={deletingId === asset.id}
                        onClick={() => void handleDelete(asset.id)}
                      >
                        {deletingId === asset.id ? (
                          <>
                            <Loader2 className="size-3 animate-spin" />
                            <span>{copy('Deleting...')}</span>
                          </>
                        ) : (
                          copy('Confirm')
                        )}
                      </Button>
                      <Button
                        type="button"
                        size="xs"
                        variant="ghost"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        {copy('Cancel')}
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      size="xs"
                      variant="ghost"
                      disabled={!r2Configured}
                      onClick={() => setConfirmDeleteId(asset.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3" />
                      <span>{copy('Delete')}</span>
                    </Button>
                  )}
                </div>
              </AdminFrostedCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
