'use client';

import * as React from 'react';
import Image from 'next/image';
import { Maximize2, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useLocale } from '@/components/providers/locale-provider';
import type { PublicVideoShowcase } from '@/lib/public-pages-data';
import { parseExternalVideoUrl } from '@/lib/video-showcase';
import { pickLocalizedText } from '@/lib/i18n/localize';
import { cn } from '@/lib/utils';

function getEmbedUrl(
  provider: 'youtube' | 'vimeo' | 'google-drive',
  rawUrl: string,
  muted: boolean,
): string {
  const url = new URL(rawUrl);
  url.searchParams.set('autoplay', '1');
  url.searchParams.set('mute', muted ? '1' : '0');
  url.searchParams.set('loop', '1');
  if (provider === 'youtube') {
    url.searchParams.set('playsinline', '1');
    const id = url.pathname.split('/').filter(Boolean).at(-1);
    if (id) url.searchParams.set('playlist', id);
  }
  return url.toString();
}

function VideoShowcaseCard({ video, single }: { video: PublicVideoShowcase; single: boolean }) {
  const { locale, messages } = useLocale();
  const title = pickLocalizedText(locale, video.title, video.titleBn);
  const caption = pickLocalizedText(locale, video.caption, video.captionBn);
  const category = pickLocalizedText(locale, video.category, video.categoryBn);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [inView, setInView] = React.useState(false);
  const [loaded, setLoaded] = React.useState(false);
  const [muted, setMuted] = React.useState(true);
  const [playing, setPlaying] = React.useState(false);
  const [playBlocked, setPlayBlocked] = React.useState(false);
  const [manuallyPaused, setManuallyPaused] = React.useState(false);
  const external = video.sourceType === 'EXTERNAL' ? parseExternalVideoUrl(video.videoUrl) : null;
  const safeR2Url = React.useMemo(() => {
    try {
      const url = new URL(video.videoUrl);
      return ['https:', 'http:'].includes(url.protocol) ? url.toString() : null;
    } catch {
      return null;
    }
  }, [video.videoUrl]);

  React.useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    if (typeof IntersectionObserver === 'undefined') {
      const fallbackTimer = window.setTimeout(() => {
        setLoaded(true);
        setInView(true);
      }, 0);
      return () => window.clearTimeout(fallbackTimer);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.35);
        setInView(visible);
        if (visible) setLoaded(true);
      },
      { threshold: [0, 0.35, 1], rootMargin: '120px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    const node = videoRef.current;
    if (!node) return;
    if (!inView || manuallyPaused) {
      node.pause();
      return;
    }
    void node.play().then(
      () => setPlayBlocked(false),
      () => setPlayBlocked(true),
    );
    return () => node.pause();
  }, [inView, loaded, manuallyPaused, muted]);

  const embedUrl = external ? getEmbedUrl(external.provider, external.embedUrl, muted) : null;
  const canPlay = video.sourceType === 'R2' ? Boolean(safeR2Url) : Boolean(external);
  const mediaActive = video.sourceType === 'EXTERNAL' ? loaded && inView : playing && inView;

  async function togglePlayback() {
    if (video.sourceType === 'EXTERNAL') {
      setLoaded(true);
      setInView(true);
      setManuallyPaused(false);
      return;
    }
    const node = videoRef.current;
    if (!node) return;
    if (!node.paused) {
      setManuallyPaused(true);
      node.pause();
      return;
    }
    setManuallyPaused(false);
    setLoaded(true);
    setInView(true);
    try {
      await node.play();
      setPlayBlocked(false);
    } catch {
      setPlayBlocked(true);
    }
  }

  async function toggleFullscreen() {
    const element = containerRef.current;
    if (!element) return;
    try {
      if (document.fullscreenElement === element) {
        await document.exitFullscreen();
      } else {
        await element.requestFullscreen();
      }
    } catch {
      // Fullscreen may be unavailable in an embedded or restricted browser.
    }
  }

  const squareControl =
    'grid min-h-10 min-w-10 place-items-center rounded-xs border border-white/20 bg-black/70 text-white backdrop-blur-sm transition-colors hover:bg-black/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

  return (
    <article
      data-slot="video-showcase-card"
      className={cn(
        'min-w-0 overflow-hidden rounded-xs border border-line bg-surface-solid',
        single && 'grid md:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)]',
      )}
    >
      <div
        ref={containerRef}
        data-slot="video-preview"
        className="relative aspect-video overflow-hidden rounded-xs bg-[#111318]"
      >
        {video.sourceType === 'R2' && safeR2Url ? (
          <video
            ref={videoRef}
            src={loaded ? safeR2Url : undefined}
            autoPlay={inView && !manuallyPaused}
            muted={muted}
            loop
            playsInline
            preload={loaded ? 'auto' : 'none'}
            poster={video.posterUrl ?? undefined}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => setPlayBlocked(true)}
            className="absolute inset-0 size-full object-contain"
            aria-label={title}
          />
        ) : null}

        {external && loaded && inView && embedUrl ? (
          <iframe
            key={embedUrl}
            title={title}
            src={embedUrl}
            className="absolute inset-0 size-full border-0"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            sandbox="allow-scripts allow-same-origin allow-presentation"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : null}

        {video.posterUrl && !mediaActive ? (
          <Image
            src={video.posterUrl}
            alt={video.posterAlt ?? title}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            unoptimized
            className="pointer-events-none absolute inset-0 object-cover"
          />
        ) : null}

        {!loaded || playBlocked || !canPlay ? (
          <div className="absolute inset-0 grid place-items-center bg-[linear-gradient(145deg,color-mix(in_srgb,var(--theme-ink)_10%,transparent),color-mix(in_srgb,var(--theme-ink)_70%,transparent))]">
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-2 rounded-xs border border-white/25 bg-black/70 px-4 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              onClick={() => void togglePlayback()}
              aria-label={`${messages.videoShowcase.play}: ${title}`}
              disabled={!canPlay}
            >
              <Play className="size-4 fill-current" aria-hidden="true" />
              <span>{messages.videoShowcase.play}</span>
            </button>
          </div>
        ) : null}

        <div className="absolute top-2 left-2 flex gap-1.5">
          <span className="rounded-xs border border-white/15 bg-black/70 px-2 py-1 font-mono text-[10px] text-white">
            {category}
          </span>
          {video.durationLabel ? (
            <span className="rounded-xs border border-white/15 bg-black/70 px-2 py-1 font-mono text-[10px] tabular-nums text-white">
              {video.durationLabel}
            </span>
          ) : null}
        </div>

        {loaded && canPlay ? (
          <div className="absolute right-2 bottom-2 flex gap-1.5">
            {video.sourceType === 'R2' ? (
              <button
                type="button"
                className={squareControl}
                onClick={() => void togglePlayback()}
                aria-label={playing ? messages.videoShowcase.pause : messages.videoShowcase.play}
                title={playing ? messages.videoShowcase.pause : messages.videoShowcase.play}
              >
                {playing ? (
                  <Pause className="size-4" aria-hidden="true" />
                ) : (
                  <Play className="size-4 fill-current" aria-hidden="true" />
                )}
              </button>
            ) : null}
            <button
              type="button"
              className={squareControl}
              onClick={() => setMuted((current) => !current)}
              aria-label={muted ? messages.videoShowcase.unmute : messages.videoShowcase.mute}
              title={muted ? messages.videoShowcase.unmute : messages.videoShowcase.mute}
            >
              {muted ? (
                <VolumeX className="size-4" aria-hidden="true" />
              ) : (
                <Volume2 className="size-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              className={squareControl}
              onClick={() => void toggleFullscreen()}
              aria-label={messages.videoShowcase.fullscreen}
              title={messages.videoShowcase.fullscreen}
            >
              <Maximize2 className="size-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>

      <div className={cn('grid gap-1.5 p-3.5', single && 'md:content-center md:p-7')}>
        <h3 className="m-0 text-sm font-semibold text-foreground [overflow-wrap:break-word]">
          {title}
        </h3>
        <p className="m-0 text-xs leading-relaxed text-muted-foreground [overflow-wrap:break-word]">
          {caption}
        </p>
      </div>
    </article>
  );
}

export function VideoShowcaseSection({
  videos,
  className,
}: {
  videos: PublicVideoShowcase[];
  className?: string;
}) {
  const { messages } = useLocale();
  if (videos.length === 0) return null;

  return (
    <section className={className ?? 'mt-12 space-y-5'} aria-labelledby="video-showcase-heading">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
        <div>
          <p className="mono-label m-0 text-primary-text">{messages.videoShowcase.eyebrow}</p>
          <h2 id="video-showcase-heading" className="m-0 mt-2 text-headline">
            {messages.videoShowcase.title}
          </h2>
        </div>
      </div>
      <div
        className={cn(
          'grid min-w-0 gap-4',
          videos.length === 1 ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2',
        )}
      >
        {videos.map((video) => (
          <VideoShowcaseCard key={video.id} video={video} single={videos.length === 1} />
        ))}
      </div>
    </section>
  );
}
