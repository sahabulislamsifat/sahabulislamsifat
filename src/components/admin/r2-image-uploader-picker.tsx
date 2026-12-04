"use client";

import * as React from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Loader2,
  Search,
  Upload,
  X,
} from "lucide-react";
import { AdminFieldLabel } from "@/components/admin/admin-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminFetch } from "@/lib/admin-fetch";
import { isSafeImageUrl } from "@/lib/image-url";
import { useLocale } from "@/components/providers/locale-provider";
import { getAdminCopy } from "@/lib/i18n/admin-copy";
import type { MediaOption } from "@/components/admin/site-config-editors";
import { cn } from "@/lib/utils";

type LibraryAsset = MediaOption & { altText?: string | null };

export function R2ImageUploaderPicker({
  id,
  label,
  value,
  onChange,
  mode = "single",
  initialAssets = [],
  compact = false,
  onPick,
}: {
  id: string;
  label: string;
  value: string | string[];
  onChange: (value: string | string[]) => void;
  mode?: "single" | "multiple";
  initialAssets?: MediaOption[];
  compact?: boolean;
  onPick?: (url: string) => void;
}) {
  const { notify } = useAdminWorkspace();
  const { locale } = useLocale();
  const copy = (text: string) => getAdminCopy(text, locale);
  const [assets, setAssets] = React.useState<LibraryAsset[]>(initialAssets);
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const fileRef = React.useRef<HTMLInputElement>(null);
  const values = mode === "multiple" ? (Array.isArray(value) ? value : []) : [];
  const singleValue = mode === "single" && typeof value === "string" ? value : "";

  async function refreshLibrary() {
    setLoading(true);
    try {
      const result = await adminFetch<{ assets: LibraryAsset[] }>("/api/admin/media");
      if (!result.ok) {
        notify("error", result.error);
        return;
      }
      setAssets(result.data.assets);
    } catch {
      notify("error", "Could not load the media library.");
    } finally {
      setLoading(false);
    }
  }

  function applySingle(url: string) {
    if (compact) {
      onPick?.(url);
      setOpen(false);
      return;
    }
    onChange(url);
  }

  function toggleLibrary() {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen) void refreshLibrary();
  }

  async function uploadFile(file: File | undefined) {
    if (!file) return;
    if (!/^image\/(png|jpeg|webp|avif)$/.test(file.type)) {
      notify("error", "Choose a PNG, JPEG, WebP, or AVIF image.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      notify("error", "Image must be 4 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.set("file", file);
      body.set("altText", file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " "));
      const result = await adminFetch<{ asset: LibraryAsset }>(
        "/api/admin/media/upload",
        { method: "POST", body }
      );
      if (!result.ok) {
        notify("error", result.error);
        return;
      }

      const uploaded = result.data.asset;
      setAssets((current) => [uploaded, ...current.filter((item) => item.id !== uploaded.id)]);
      if (mode === "multiple") {
        const current = Array.isArray(value) ? value : [];
        if (!current.includes(uploaded.url)) onChange([...current, uploaded.url]);
      } else {
        applySingle(uploaded.url);
      }
      notify("success", "Uploaded image to the media library.");
      await refreshLibrary();
    } catch {
      notify("error", "Could not upload this image.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function chooseAsset(asset: LibraryAsset) {
    if (!isSafeImageUrl(asset.url)) {
      notify("error", "This media URL is not a safe image source.");
      return;
    }
    if (mode === "multiple") {
      if (!values.includes(asset.url)) onChange([...values, asset.url]);
    } else {
      applySingle(asset.url);
    }
  }

  function moveImage(index: number, offset: -1 | 1) {
    const target = index + offset;
    if (target < 0 || target >= values.length) return;
    const next = [...values];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  const filteredAssets = assets.filter((asset) =>
    `${asset.filename} ${asset.url}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <section className={cn("min-w-0 space-y-2", compact && "inline-block") }>
      {!compact ? <AdminFieldLabel htmlFor={id} label={label} hint="HTTPS or /images/..." /> : null}
      <div className={cn("flex min-w-0 flex-wrap items-center gap-2", compact && "inline-flex")}>
        {compact ? (
          <Button type="button" size="xs" variant="outline" onClick={toggleLibrary}>
            <ImagePlus className="size-3.5" />
            <span>{label}</span>
          </Button>
        ) : (
          <Input
            id={id}
            type="url"
            value={singleValue}
            onChange={(event) => onChange(event.target.value)}
            placeholder={copy("https://... or /images/...")}
            className="min-w-0 flex-1 font-mono text-base sm:text-sm"
          />
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/avif"
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => void uploadFile(event.target.files?.[0])}
        />
        <Button
          type="button"
          size="xs"
          variant="outline"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
        >
          {uploading ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
          <span>{copy(uploading ? "Uploading…" : "Upload image")}</span>
        </Button>
        {!compact ? (
          <Button type="button" size="xs" variant="outline" onClick={toggleLibrary}>
            <Search className="size-3.5" />
            <span>{copy("Media library")}</span>
          </Button>
        ) : null}
      </div>

      {mode === "single" && singleValue && !compact ? (
        <div className="flex min-w-0 items-center gap-2 rounded-xs border border-line bg-(--cms-well) p-2">
          <div className="relative size-14 shrink-0 overflow-hidden rounded-xs border border-line">
            <Image src={singleValue} alt={copy("Selected image preview")} fill sizes="56px" unoptimized className="object-cover" />
          </div>
          <p className="m-0 min-w-0 flex-1 truncate font-mono text-[10px] text-muted-foreground">{singleValue}</p>
          <Button type="button" size="icon-xs" variant="ghost" aria-label={copy("Remove selected image")} onClick={() => onChange("")}>
            <X className="size-3.5" />
          </Button>
        </div>
      ) : null}

      {mode === "multiple" && values.length > 0 ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {values.map((url, index) => (
            <div key={`${url}-${index}`} className="min-w-0 overflow-hidden rounded-xs border border-line bg-(--cms-well)">
              <div className="relative aspect-[16/10]">
                <Image src={url} alt={copy(`Gallery image ${index + 1}`)} fill sizes="(max-width: 640px) 50vw, 240px" unoptimized className="object-cover" />
              </div>
              <div className="flex items-center justify-between gap-1 p-1.5">
                <span className="min-w-0 flex-1 truncate font-mono text-[9px] text-muted-foreground">{index + 1}. {url.split("/").pop()}</span>
                <Button type="button" size="icon-xs" variant="ghost" disabled={index === 0} aria-label={copy(`Move image ${index + 1} left`)} onClick={() => moveImage(index, -1)}><ArrowLeft className="size-3" /></Button>
                <Button type="button" size="icon-xs" variant="ghost" disabled={index === values.length - 1} aria-label={copy(`Move image ${index + 1} right`)} onClick={() => moveImage(index, 1)}><ArrowRight className="size-3" /></Button>
                <Button type="button" size="icon-xs" variant="ghost" aria-label={copy(`Remove image ${index + 1}`)} onClick={() => onChange(values.filter((_, itemIndex) => itemIndex !== index))}><X className="size-3" /></Button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {open ? (
        <div className="cms-nested space-y-3 p-3">
          <div className="flex items-center gap-2">
            <Search className="size-3.5 shrink-0 text-muted-foreground" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={copy("Search media library")} className="min-w-0" />
            <Button type="button" size="icon-xs" variant="ghost" aria-label={copy("Close media library")} onClick={() => setOpen(false)}><X className="size-3.5" /></Button>
          </div>
          {loading ? <div className="flex items-center gap-2 py-4 text-xs text-muted-foreground"><Loader2 className="size-3.5 animate-spin" />{copy("Refreshing media library…")}</div> : null}
          {!loading && filteredAssets.length === 0 ? <p className="m-0 py-3 text-xs text-muted-foreground">{copy("No matching media assets.")}</p> : null}
          <div className="grid max-h-64 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
            {filteredAssets.map((asset) => (
              <button key={asset.id} type="button" onClick={() => chooseAsset(asset)} className="min-w-0 overflow-hidden rounded-xs border border-line bg-surface-solid text-left transition-colors hover:border-primary-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-text">
                <span className="relative block aspect-[16/10]">
                  <Image src={asset.url} alt={asset.altText || asset.filename} fill sizes="(max-width: 640px) 50vw, 220px" unoptimized className="object-cover" />
                </span>
                <span className="block truncate px-2 py-1.5 font-mono text-[10px] text-foreground">{asset.filename}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
