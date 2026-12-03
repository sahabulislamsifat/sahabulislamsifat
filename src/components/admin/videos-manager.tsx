"use client";

import * as React from "react";
import Image from "next/image";
import { Eye, EyeOff, Loader2, Play, Plus, RotateCcw, Trash2, UploadCloud } from "lucide-react";
import { AdminFieldLabel, AdminFrostedCard, AdminWorkspaceHeader, ADMIN_SELECT_CLASS } from "@/components/admin/admin-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import { BilingualInput, BilingualTextarea } from "@/components/admin/bilingual-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useLocale } from "@/components/providers/locale-provider";
import { adminFetch } from "@/lib/admin-fetch";
import { getAdminCopy } from "@/lib/i18n/admin-copy";
import { MAX_VIDEO_SIZE_BYTES, VIDEO_MIME_TYPES } from "@/lib/validations";
import { parseExternalVideoUrl, type VideoShowcaseInput } from "@/lib/video-showcase";

function ExternalVideoPreview({ url, title }: { url: string; title: string }) {
  const { locale } = useLocale();
  const copy = (text: string) => getAdminCopy(text, locale);
  const [loaded, setLoaded] = React.useState(false);
  const parsed = parseExternalVideoUrl(url);
  if (!parsed) return <p className="m-0 text-xs text-muted-foreground">{copy("Enter a supported HTTPS video URL to preview.")}</p>;

  return loaded ? (
    <iframe
      title={`${title} ${copy("preview")}`}
      src={parsed.embedUrl}
      className="aspect-video w-full rounded-xs border border-line"
      sandbox="allow-scripts allow-same-origin allow-presentation"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    />
  ) : (
    <button type="button" onClick={() => setLoaded(true)} className="flex aspect-video w-full items-center justify-center gap-2 rounded-xs border border-line bg-(--cms-well) text-sm text-foreground hover:border-primary-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-text">
      <Play className="size-4" /> {copy("Load external preview")}
    </button>
  );
}

function VideoPreview({
  sourceType,
  url,
  title,
  posterUrl,
  fileUrl,
}: {
  sourceType: "R2" | "EXTERNAL";
  url: string;
  title: string;
  posterUrl?: string | null;
  fileUrl?: string;
}) {
  const { locale } = useLocale();
  const copy = (text: string) => getAdminCopy(text, locale);
  if (!fileUrl && !url && posterUrl) {
    return <div className="relative aspect-video w-full overflow-hidden rounded-xs border border-line bg-black"><Image src={posterUrl} alt={`${title || copy("Video")} ${copy("poster")}`} fill sizes="(max-width: 768px) 100vw, 720px" unoptimized className="object-contain" /></div>;
  }
  if (sourceType === "EXTERNAL") return <ExternalVideoPreview url={url} title={title || "Video"} />;
  const videoSource = fileUrl || url;
  if (videoSource) {
    return <video controls playsInline preload="metadata" poster={posterUrl || undefined} src={videoSource} className="aspect-video w-full rounded-xs border border-line bg-black" />;
  }
  if (posterUrl) {
    return <div className="relative aspect-video w-full overflow-hidden rounded-xs border border-line bg-black"><Image src={posterUrl} alt={`${title || copy("Video")} ${copy("poster")}`} fill sizes="(max-width: 768px) 100vw, 720px" unoptimized className="object-contain" /></div>;
  }
  return <p className="m-0 text-xs text-muted-foreground">{copy("Choose a video or poster to preview it here.")}</p>;
}

interface MediaOption { id: string; url: string; filename: string }
interface ProjectOption { slug: string; title: string; titleBn: string | null }
type VideoRecord = VideoShowcaseInput & { id: string; createdAt?: string };

const emptyForm = (): VideoShowcaseInput => ({
  slug: "", title: "", titleBn: null, caption: "", captionBn: null,
  category: "Product Demo", categoryBn: null, sourceType: "R2", videoUrl: "",
  r2Key: null, mimeType: null, sizeBytes: null, durationLabel: null,
  posterMediaId: null, posterUrl: null, projectSlug: null,
  showOnProjectCaseStudy: true, showOnWorkDemos: true, showOnStory: false,
  sortOrder: 0, isVisible: true,
});

function formatMiB(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;
}

function uploadWithProgress(
  url: string,
  file: File,
  onProgress: (percent: number) => void,
  register: (xhr: XMLHttpRequest) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    register(xhr);
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
    };
    xhr.onload = () => xhr.status >= 200 && xhr.status < 300
      ? resolve()
      : reject(new Error(`R2 upload returned HTTP ${xhr.status}.`));
    xhr.onerror = () => reject(new Error("R2 upload failed. Check bucket CORS and network access."));
    xhr.onabort = () => reject(new DOMException("Upload cancelled.", "AbortError"));
    xhr.send(file);
  });
}

export function VideosManager({
  initialVideos,
  mediaOptions,
  projects,
  r2Configured,
}: {
  initialVideos: VideoRecord[];
  mediaOptions: MediaOption[];
  projects: ProjectOption[];
  r2Configured: boolean;
}) {
  const { notify, applyRevisionUpdate } = useAdminWorkspace();
  const { locale } = useLocale();
  const copy = (text: string) => getAdminCopy(text, locale);
  const isBn = locale === "bn";
  const [videos, setVideos] = React.useState(initialVideos);
  const [form, setForm] = React.useState<VideoShowcaseInput>(emptyForm);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [sourceType, setSourceType] = React.useState<"R2" | "EXTERNAL">("R2");
  const [file, setFile] = React.useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = React.useState("");
  const filePreviewUrlRef = React.useRef<string | null>(null);
  const [progress, setProgress] = React.useState<number | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [configuringCors, setConfiguringCors] = React.useState(false);
  const [corsConfigured, setCorsConfigured] = React.useState(false);
  const [corsError, setCorsError] = React.useState<string | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [openPreviews, setOpenPreviews] = React.useState<Set<string>>(() => new Set());
  const xhrRef = React.useRef<XMLHttpRequest | null>(null);

  function selectFile(nextFile: File | null) {
    if (filePreviewUrlRef.current) URL.revokeObjectURL(filePreviewUrlRef.current);
    const nextUrl = nextFile ? URL.createObjectURL(nextFile) : "";
    filePreviewUrlRef.current = nextUrl || null;
    setFile(nextFile);
    setFilePreviewUrl(nextUrl);
  }

  React.useEffect(() => {
    let active = true;
    void adminFetch<{ configured: boolean }>("/api/admin/videos/cors").then((result) => {
      if (!active) return;
      if (result.ok) setCorsConfigured(result.data.configured);
      else setCorsError(result.error);
    }).catch(() => {
      if (active) setCorsError("Could not read R2 CORS status.");
    });
    return () => { active = false; xhrRef.current?.abort(); };
  }, []);

  React.useEffect(() => () => {
    if (filePreviewUrlRef.current) URL.revokeObjectURL(filePreviewUrlRef.current);
  }, []);

  function update<K extends keyof VideoShowcaseInput>(key: K, value: VideoShowcaseInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function resetForm() {
    setForm(emptyForm());
    setEditingId(null);
    setSourceType("R2");
    selectFile(null);
    setProgress(null);
  }

  async function configureCors() {
    setConfiguringCors(true);
    setCorsError(null);
    try {
      const result = await adminFetch<{ configured: boolean }>("/api/admin/videos/cors", { method: "POST" });
      if (!result.ok) {
        setCorsError(result.error);
        notify("error", result.error);
        return;
      }
      setCorsConfigured(result.data.configured);
      notify("success", copy("R2 bucket CORS configured for the approved origins."));
    } catch {
      setCorsError("Could not configure R2 bucket CORS.");
      notify("error", copy("Could not configure R2 bucket CORS."));
    } finally {
      setConfiguringCors(false);
    }
  }

  async function uploadSelectedFile(): Promise<{ videoUrl: string; r2Key: string; mimeType: (typeof VIDEO_MIME_TYPES)[number]; sizeBytes: number }> {
    if (!file) throw new Error(copy("Choose an MP4 or WebM file first."));
    if (!VIDEO_MIME_TYPES.includes(file.type as (typeof VIDEO_MIME_TYPES)[number])) {
      throw new Error(copy("Choose an MP4 or WebM video file."));
    }
    if (file.size < 1 || file.size > MAX_VIDEO_SIZE_BYTES) {
      throw new Error(copy("Video must be at most 100 MB."));
    }
    const signed = await adminFetch<{ uploadUrl: string; key: string; videoUrl: string }>(
      "/api/admin/videos/presign",
      { method: "POST", body: { filename: file.name, mimeType: file.type, sizeBytes: file.size } }
    );
    if (!signed.ok) throw new Error(signed.error);
    setProgress(0);
    await uploadWithProgress(signed.data.uploadUrl, file, setProgress, (xhr) => { xhrRef.current = xhr; });
    return { videoUrl: signed.data.videoUrl, r2Key: signed.data.key, mimeType: file.type as (typeof VIDEO_MIME_TYPES)[number], sizeBytes: file.size };
  }

  async function saveVideo(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setCorsError(null);
    try {
      let upload: Awaited<ReturnType<typeof uploadSelectedFile>> | null = null;
      if (!editingId && sourceType === "R2") upload = await uploadSelectedFile();
      const poster = mediaOptions.find((item) => item.id === form.posterMediaId);
      const slug = form.slug.trim() || form.title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const payload: VideoShowcaseInput = {
        ...form,
        slug,
        sourceType,
        ...(upload ?? {}),
        posterUrl: poster?.url ?? form.posterUrl ?? null,
        posterMediaId: poster?.id ?? form.posterMediaId ?? null,
        projectSlug: form.projectSlug || null,
      };
      const result = await adminFetch<{ video: VideoRecord; revision: { draftRevision: number; liveRevision: number; hasUnpublished: boolean } }>(
        editingId ? `/api/admin/videos/${editingId}` : "/api/admin/videos",
        { method: editingId ? "PATCH" : "POST", body: payload }
      );
      if (!result.ok) {
        notify("error", result.error);
        return;
      }
      setVideos((prev) => editingId
        ? prev.map((item) => item.id === editingId ? result.data.video : item)
        : [result.data.video, ...prev]);
      applyRevisionUpdate(result.data.revision);
      notify("success", copy(editingId ? "Saved video demo draft." : "Added video demo draft."));
      resetForm();
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        const message = error instanceof Error ? error.message : copy("Could not save video demo.");
        setCorsError(message);
        notify("error", message);
      }
    } finally {
      xhrRef.current = null;
      setProgress(null);
      setSaving(false);
    }
  }

  async function deleteVideo(video: VideoRecord) {
    if (!window.confirm(copy(`Delete “${isBn ? video.titleBn || video.title : video.title}”?`))) return;
    setDeletingId(video.id);
    try {
      const result = await adminFetch<{ deleted: boolean; revision: { draftRevision: number; liveRevision: number; hasUnpublished: boolean } }>(`/api/admin/videos/${video.id}`, { method: "DELETE" });
      if (!result.ok) { notify("error", result.error); return; }
      setVideos((prev) => prev.filter((item) => item.id !== video.id));
      applyRevisionUpdate(result.data.revision);
      notify("success", copy("Deleted video demo draft."));
    } catch {
      notify("error", copy("Could not delete video demo."));
    } finally {
      setDeletingId(null);
    }
  }

  function editVideo(video: VideoRecord) {
    setForm({ ...video });
    setSourceType(video.sourceType);
    setEditingId(video.id);
    setFile(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="space-y-6">
      <AdminWorkspaceHeader eyebrow="PORTFOLIO · MEDIA" title="Videos & Demos" description="Upload MP4 or WebM videos directly to R2, or add a supported YouTube, Vimeo, or Google Drive embed. Changes stay in Draft until published." />

      <AdminFrostedCard className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="m-0 text-sm font-semibold">{copy("R2 bucket CORS")}</p>
          <p className="m-0 mt-1 text-xs text-muted-foreground">{!r2Configured ? copy("R2 credentials are not configured.") : corsError ?? (corsConfigured ? copy("Configured for site, Vercel, and localhost.") : copy("Not configured for direct browser uploads."))}</p>
        </div>
        <Button type="button" variant="outline" size="sm" disabled={!r2Configured || configuringCors} onClick={() => void configureCors()}>
          {configuringCors ? <Loader2 className="size-3.5 animate-spin" /> : <RotateCcw className="size-3.5" />}
          <span>{copy("Configure R2 CORS")}</span>
        </Button>
      </AdminFrostedCard>

      <AdminFrostedCard className="space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
          <h2 className="m-0 text-base font-semibold">{copy(editingId ? "Edit Video Demo" : "Add Video Demo")}</h2>
          {editingId ? <Button type="button" size="xs" variant="ghost" onClick={resetForm}>{copy("Cancel edit")}</Button> : null}
        </div>
        <form className="space-y-5" onSubmit={(event) => void saveVideo(event)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <AdminFieldLabel htmlFor="video-source" label="Source" />
              <select id="video-source" className={ADMIN_SELECT_CLASS} value={sourceType} disabled={Boolean(editingId)} onChange={(event) => {
                const next = event.target.value as "R2" | "EXTERNAL";
                setSourceType(next);
                setForm((prev) => ({ ...prev, sourceType: next, videoUrl: "", r2Key: null, mimeType: null, sizeBytes: null }));
                selectFile(null);
              }}>
                <option value="R2">{copy("Direct Cloudflare R2 upload")}</option>
                <option value="EXTERNAL">{copy("External URL (YouTube / Vimeo / Google Drive)")}</option>
              </select>
            </div>
            <div>
              <AdminFieldLabel htmlFor="video-slug" label="URL Slug" />
              <Input id="video-slug" value={form.slug} onChange={(event) => update("slug", event.target.value)} placeholder={copy("Auto from English title")} />
            </div>
          </div>

          {sourceType === "R2" ? (
            <div className="space-y-2 rounded-xs border border-line bg-(--cms-well) p-3">
              <AdminFieldLabel htmlFor="video-file" label={editingId ? "Uploaded R2 video" : "Video file (MP4 / WebM, max 100 MB)"} />
              {editingId ? <p className="m-0 break-all font-mono text-[11px] text-muted-foreground">{form.videoUrl}</p> : <input id="video-file" type="file" accept={VIDEO_MIME_TYPES.join(",")} disabled={!r2Configured || saving} onChange={(event) => selectFile(event.target.files?.[0] ?? null)} className="block w-full text-xs" />}
              {file ? <p className="m-0 font-mono text-xs text-muted-foreground">{file.name} · {formatMiB(file.size)}</p> : null}
              {progress !== null ? <div className="flex items-center gap-2"><div className="h-2 flex-1 overflow-hidden rounded-xs bg-muted"><div className="h-full rounded-xs bg-primary transition-[width]" style={{ width: `${progress}%` }} /></div><span className="w-10 text-right font-mono text-xs tabular-nums">{progress}%</span><Button type="button" size="xs" variant="outline" onClick={() => xhrRef.current?.abort()}>{copy("Abort")}</Button></div> : null}
            </div>
          ) : (
            <div>
              <AdminFieldLabel htmlFor="video-external-url" label="Supported external video URL" hint="YouTube, Vimeo, or Google Drive" />
              <Input id="video-external-url" type="url" required value={form.videoUrl} onChange={(event) => update("videoUrl", event.target.value)} placeholder="https://youtu.be/..." />
            </div>
          )}

          <div className="space-y-2 rounded-xs border border-line bg-(--cms-well) p-3">
            <p className="m-0 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{copy("Live preview")}</p>
            <VideoPreview
              sourceType={sourceType}
              url={form.videoUrl}
              title={form.title}
              posterUrl={form.posterUrl}
              fileUrl={filePreviewUrl}
            />
          </div>

          <BilingualInput id="video-title" label="Title" required valueEn={form.title} valueBn={form.titleBn ?? ""} onChangeEn={(value) => update("title", value)} onChangeBn={(value) => update("titleBn", value || null)} />
          <BilingualTextarea id="video-caption" label="Caption" required rows={3} valueEn={form.caption} valueBn={form.captionBn ?? ""} onChangeEn={(value) => update("caption", value)} onChangeBn={(value) => update("captionBn", value || null)} />
          <BilingualInput id="video-category" label="Category" required valueEn={form.category} valueBn={form.categoryBn ?? ""} onChangeEn={(value) => update("category", value)} onChangeBn={(value) => update("categoryBn", value || null)} />

          <div className="grid gap-4 sm:grid-cols-3">
            <div><AdminFieldLabel htmlFor="video-duration" label="Duration label" /><Input id="video-duration" value={form.durationLabel ?? ""} onChange={(event) => update("durationLabel", event.target.value || null)} placeholder="02:34" /></div>
            <div><AdminFieldLabel htmlFor="video-poster" label="R2 Poster Thumbnail" /><select id="video-poster" className={ADMIN_SELECT_CLASS} value={form.posterMediaId ?? ""} onChange={(event) => {
              const poster = mediaOptions.find((item) => item.id === event.target.value);
              update("posterMediaId", poster?.id ?? null);
              update("posterUrl", poster?.url ?? null);
            }}><option value="">Dark fallback stage</option>{mediaOptions.map((asset) => <option key={asset.id} value={asset.id}>{asset.filename}</option>)}</select></div>
            <div><AdminFieldLabel htmlFor="video-project" label="Linked project" /><select id="video-project" className={ADMIN_SELECT_CLASS} value={form.projectSlug ?? ""} onChange={(event) => update("projectSlug", event.target.value || null)}><option value="">No linked project</option>{projects.map((project) => <option key={project.slug} value={project.slug}>{isBn ? project.titleBn || project.title : project.title}</option>)}</select></div>
          </div>

          <div className="grid gap-3 rounded-xs border border-line p-3 sm:grid-cols-2">
            <label className="flex items-center justify-between gap-3 text-sm"><span>{copy("Linked project case study")}</span><Switch checked={form.showOnProjectCaseStudy} onCheckedChange={(checked) => update("showOnProjectCaseStudy", checked)} /></label>
            <label className="flex items-center justify-between gap-3 text-sm"><span>{copy("/work demos")}</span><Switch checked={form.showOnWorkDemos} onCheckedChange={(checked) => update("showOnWorkDemos", checked)} /></label>
            <label className="flex items-center justify-between gap-3 text-sm"><span>{copy("/story")}</span><Switch checked={form.showOnStory} onCheckedChange={(checked) => update("showOnStory", checked)} /></label>
            <label className="flex items-center justify-between gap-3 text-sm"><span>{copy("Visible after publish")}</span><Switch checked={form.isVisible} onCheckedChange={(checked) => update("isVisible", checked)} /></label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><AdminFieldLabel htmlFor="video-sort" label="Sort order" /><Input id="video-sort" type="number" min={0} max={9999} value={form.sortOrder} onChange={(event) => update("sortOrder", Number(event.target.value) || 0)} /></div>
            <div className="flex items-end justify-end gap-2"><Button type="submit" disabled={saving || (sourceType === "R2" && !editingId && !file)}>{saving ? <Loader2 className="size-3.5 animate-spin" /> : editingId ? <UploadCloud className="size-3.5" /> : <Plus className="size-3.5" />}<span>{copy(saving ? progress === null ? "Saving…" : `Uploading ${progress}%` : editingId ? "Save Draft" : "Upload & Save Draft")}</span></Button></div>
          </div>
        </form>
      </AdminFrostedCard>

      <section className="space-y-3" aria-label={copy("Video demo records")}>
        <h2 className="m-0 text-base font-semibold">{copy(`Video Library (${videos.length})`)}</h2>
        {videos.length === 0 ? <AdminFrostedCard className="py-8 text-center text-sm text-muted-foreground">{copy("No video demos yet.")}</AdminFrostedCard> : videos.map((video) => {
          const previewOpen = openPreviews.has(video.id);
          return (
            <AdminFrostedCard key={video.id} className="space-y-3 p-4">
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-xs border border-line bg-(--cms-well)"><Play className="size-4 text-primary-text" /></span><div className="min-w-0"><h3 className="m-0 truncate text-sm font-semibold">{isBn ? video.titleBn || video.title : video.title}</h3><p className="m-0 mt-1 break-all font-mono text-[10px] text-muted-foreground">{video.sourceType} · {video.slug} · {copy(video.isVisible ? "Visible" : "Hidden")}</p></div></div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button type="button" size="xs" variant="outline" aria-expanded={previewOpen} onClick={() => setOpenPreviews((current) => { const next = new Set(current); if (next.has(video.id)) next.delete(video.id); else next.add(video.id); return next; })}>
                    {previewOpen ? <EyeOff className="size-3" /> : <Eye className="size-3" />}<span>{copy(previewOpen ? "Hide preview" : "Preview")}</span>
                  </Button>
                  <Button type="button" size="xs" variant="outline" disabled={saving || deletingId === video.id} onClick={() => editVideo(video)}>{copy("Edit")}</Button>
                  <Button type="button" size="xs" variant="destructive" disabled={deletingId === video.id} onClick={() => void deleteVideo(video)}>{deletingId === video.id ? <Loader2 className="size-3 animate-spin" /> : <Trash2 className="size-3" />}<span>{copy("Delete")}</span></Button>
                </div>
              </div>
              {previewOpen ? <VideoPreview sourceType={video.sourceType} url={video.videoUrl} title={video.title} posterUrl={video.posterUrl} /> : null}
            </AdminFrostedCard>
          );
        })}
      </section>
    </div>
  );
}
