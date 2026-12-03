"use client";

import * as React from "react";
import { DhakaClock } from "@/components/chrome/dhaka-clock";
import {
  prefersReducedMotion,
  useEnterViewportOnce,
  usePointerFine,
  usePrefersReducedMotion,
} from "@/components/motion/home-motion";
import {
  WORLD_COLS,
  WORLD_ROWS,
  WORLD_STEP,
  WORLD_TOP_LAT,
} from "@/components/home/world-dots";
import { useHydratedLocale } from "@/components/providers/locale-provider";
import { pickLocalizedText } from "@/lib/i18n/localize";
import type { SiteConfigPayload } from "@/lib/validations";
import { cn } from "@/lib/utils";

const CELL = 10;
const UNITS_PER_DEGREE = CELL / WORLD_STEP;

export const MAP_WIDTH = WORLD_COLS * CELL;
export const MAP_HEIGHT = WORLD_ROWS.length * CELL;

interface GeoPoint {
  lat: number;
  lon: number;
}

function project({ lat, lon }: GeoPoint): { x: number; y: number } {
  return {
    x: (lon + 180) * UNITS_PER_DEGREE,
    y: (WORLD_TOP_LAT - lat) * UNITS_PER_DEGREE + CELL / 2,
  };
}

const LAND_DOTS = WORLD_ROWS.flatMap((row, rowIndex) => {
  const dots: { x: number; y: number }[] = [];
  for (let column = 0; column < WORLD_COLS; column += 1) {
    const nibble = Number.parseInt(row[column >> 2] ?? "0", 16);
    if (!(nibble & (8 >> (column & 3)))) continue;
    dots.push({
      x: column * CELL + CELL / 2,
      y: rowIndex * CELL + CELL / 2,
    });
  }
  return dots;
});

function buildDotsPath(): string {
  let path = "";
  let x = 0;
  let y = 0;
  for (const dot of LAND_DOTS) {
    path += path ? `m${dot.x - x} ${dot.y - y}h0` : `M${dot.x} ${dot.y}h0`;
    x = dot.x;
    y = dot.y;
  }
  return path;
}

function arcPath(from: GeoPoint, to: GeoPoint, lift = 0.3): string {
  const a = project(from);
  const b = project(to);
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  const cx = (a.x + b.x) / 2;
  const cy = (a.y + b.y) / 2 - length * lift;
  const round = (value: number) => Math.round(value * 10) / 10;
  return `M${round(a.x)} ${round(a.y)}Q${round(cx)} ${round(cy)} ${round(b.x)} ${round(b.y)}`;
}

const ALL_LAND = buildDotsPath();

const MAP_CSS = `
.rmap-arc {
  transition: opacity 220ms var(--theme-ease), stroke-width 220ms var(--theme-ease);
}
.rmap [data-armed] .rmap-arc { stroke-dasharray: 1; stroke-dashoffset: 1; }
.rmap [data-armed] .rmap-destination { scale: 0; }
.rmap-destination, .rmap-ping { transform-box: fill-box; transform-origin: center; }
.rmap [data-armed][data-entered] .rmap-arc {
  animation: rmap-draw 900ms var(--theme-ease) var(--route-delay) both;
}
.rmap [data-armed][data-entered] .rmap-destination {
  animation: rmap-arrive 240ms var(--theme-ease) calc(var(--route-delay) + 900ms) both;
}
.rmap-packet {
  animation: rmap-packet 900ms cubic-bezier(0.65, 0, 0.35, 1) both;
  filter: drop-shadow(0 0 3px color-mix(in srgb, var(--theme-accent) 70%, transparent));
}
.rmap-ping { opacity: 0; animation: rmap-ping 600ms var(--theme-ease) 900ms forwards; }
.rmap-home-pulse { transform-box: fill-box; transform-origin: center; animation: rmap-home-pulse 2.8s var(--theme-ease) infinite; }
.rmap-row-dot { transition: box-shadow 220ms var(--theme-ease); }
.rmap-row[aria-pressed="true"] { background: color-mix(in srgb, var(--theme-ink) 4%, transparent); }
.rmap-row[aria-pressed="true"] .rmap-row-dot { box-shadow: 0 0 0 3px var(--theme-accent-soft); }
@media (hover: hover) and (pointer: fine) {
  .rmap-row:hover { background: color-mix(in srgb, var(--theme-ink) 4%, transparent); }
}
@media (prefers-reduced-motion: reduce) {
  .rmap .rmap-arc, .rmap-row-dot { transition: none; }
  .rmap [data-armed][data-entered] .rmap-arc,
  .rmap [data-armed] .rmap-arc { animation: none; stroke-dasharray: none; stroke-dashoffset: 0; }
  .rmap [data-armed][data-entered] .rmap-destination,
  .rmap [data-armed] .rmap-destination { animation: none; scale: 1; }
  .rmap :is(.rmap-packet, .rmap-ping, .rmap-home-pulse) { display: none; }
}
@keyframes rmap-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes rmap-arrive { from { scale: 0; } to { scale: 1; } }
@keyframes rmap-packet {
  from { stroke-dashoffset: 1.08; opacity: 1; }
  96% { stroke-dashoffset: 0.16; opacity: 1; }
  to { stroke-dashoffset: 0.16; opacity: 0; }
}
@keyframes rmap-ping {
  from { opacity: 0.55; scale: 1; }
  to { opacity: 0; scale: 2.75; }
}
@keyframes rmap-home-pulse {
  0% { opacity: 0.65; scale: 1; }
  70%, 100% { opacity: 0; scale: 2.1; }
}
`;

const toPercent = (value: number, total: number) =>
  `${((value / total) * 100).toFixed(2)}%`;

const FALLBACK_GLOBAL_PRESENCE: SiteConfigPayload["globalPresence"] = {
  baseCity: "Dhaka",
  baseCountry: "Bangladesh",
  baseLat: 23.8103,
  baseLng: 90.4125,
  timezoneLabel: "GMT+6",
  coordinatesLabel: "23.81°N 90.41°E",
  availabilityBadge: "Worldwide Remote",
  subtitle: "Remote collaborations from Dhaka",
  summary: "",
  hubs: [],
};

export function DottedWorldMap({
  presence = FALLBACK_GLOBAL_PRESENCE,
  className,
}: {
  presence?: SiteConfigPayload["globalPresence"];
  className?: string;
}) {
  const { locale, messages } = useHydratedLocale();
  const baseCityLabel = pickLocalizedText(
    locale,
    presence.baseCity,
    presence.baseCityBn
  );
  const subtitleText = pickLocalizedText(
    locale,
    presence.subtitle,
    presence.subtitleBn
  );
  const summaryText = pickLocalizedText(
    locale,
    presence.summary,
    presence.summaryBn
  );
  const basePoint: GeoPoint = {
    lat: presence.baseLat,
    lon: presence.baseLng,
  };
  const home = project(basePoint);
  const hubs = presence.hubs;
  const mapRef = React.useRef<SVGSVGElement>(null);
  const [armed, setArmed] = React.useState(false);
  const [entered, setEntered] = React.useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const pointerFine = usePointerFine();
  const [hovered, setHovered] = React.useState<string | null>(null);
  const [focused, setFocused] = React.useState<string | null>(null);
  const [pin, setPin] = React.useState<{
    id: string;
    packet: number | null;
  } | null>(null);
  const pinCount = React.useRef(0);

  const active =
    (pointerFine ? hovered : null) ?? focused ?? pin?.id ?? null;

  React.useEffect(() => {
    const map = mapRef.current;
    if (
      !map ||
      prefersReducedMotion() ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }
    const rafId = window.requestAnimationFrame(() => {
      if (map.getBoundingClientRect().top >= window.innerHeight) setArmed(true);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  useEnterViewportOnce(
    mapRef,
    (visibleOnMount) => {
      if (!visibleOnMount) setEntered(true);
    },
    { rootMargin: "0px" }
  );

  const togglePin = (id: string) => {
    const packet = reducedMotion ? null : ++pinCount.current;
    setPin((current) => (current?.id === id ? null : { id, packet }));
  };

  return (
    <div className={cn("rmap min-w-0", className)}>
      <style dangerouslySetInnerHTML={{ __html: MAP_CSS }} />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <DhakaClock className="font-mono text-xs text-ink-soft" />
        <span className="mono-label text-[10.5px] text-primary-text tabular-nums">
          {presence.coordinatesLabel}
        </span>
      </div>

      <div className="relative">
        <svg
          ref={mapRef}
          data-armed={armed && !reducedMotion ? "" : undefined}
          data-entered={armed && entered && !reducedMotion ? "" : undefined}
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          className="block h-auto w-full overflow-visible"
          aria-hidden="true"
        >
          <g fill="none" strokeLinecap="round" strokeWidth={5}>
            <path
              d={ALL_LAND}
              stroke="currentColor"
              className="text-muted-foreground/50"
            />
          </g>

          {hubs.map((hub, index) => {
            const point = project({ lat: hub.lat, lon: hub.lng });
            const path = arcPath(basePoint, { lat: hub.lat, lon: hub.lng });
            const highlighted = active === hub.id;
            const packet =
              !reducedMotion && pin?.id === hub.id ? pin.packet : null;

            return (
              <g
                key={hub.id}
                className="text-primary-text"
                style={
                  { "--route-delay": `${index * 160}ms` } as React.CSSProperties
                }
              >
                <path
                  d={path}
                  pathLength={1}
                  className="rmap-arc"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={highlighted ? 3.5 : 2.8}
                  opacity={highlighted ? 1 : active ? 0.22 : 0.72}
                />
                <circle
                  className="rmap-destination"
                  cx={point.x}
                  cy={point.y}
                  r={7}
                  fill="currentColor"
                  onAnimationEnd={
                    index === hubs.length - 1
                      ? () => setArmed(false)
                      : undefined
                  }
                />
                {highlighted ? (
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={14}
                    fill="none"
                    stroke="var(--theme-accent-line)"
                    strokeWidth={1.5}
                  />
                ) : null}
                {packet !== null ? (
                  <g key={packet}>
                    <path
                      className="rmap-packet"
                      d={path}
                      pathLength={1}
                      fill="none"
                      stroke="var(--theme-accent-line)"
                      strokeWidth={6}
                      strokeLinecap="round"
                      strokeDasharray="0.08 1"
                    />
                    <circle
                      className="rmap-ping"
                      cx={point.x}
                      cy={point.y}
                      r={8}
                      fill="none"
                      stroke="var(--theme-accent-line)"
                      strokeWidth={1.5}
                      onAnimationEnd={() =>
                        setPin((current) =>
                          current?.packet === packet
                            ? { ...current, packet: null }
                            : current
                        )
                      }
                    />
                  </g>
                ) : null}
              </g>
            );
          })}

          {/* Dhaka Pin with subtle accent aura */}
          <circle
            cx={home.x}
            cy={home.y}
            r={24}
            fill="color-mix(in srgb, var(--theme-accent) 22%, transparent)"
          />
          <circle
            cx={home.x}
            cy={home.y}
            r={16}
            fill="none"
            stroke="var(--theme-accent-line)"
            strokeWidth={2}
            className="rmap-home-pulse"
          />
          <circle
            cx={home.x}
            cy={home.y}
            r={10}
            fill="var(--theme-accent-line)"
          />
          <circle cx={home.x} cy={home.y} r={4} className="fill-background" />
        </svg>

        {[
          { key: "base", label: baseCityLabel, place: basePoint },
          ...hubs.map((hub) => ({
            key: hub.id,
            label: pickLocalizedText(locale, hub.city, hub.cityBn),
            place: { lat: hub.lat, lon: hub.lng },
          })),
        ].map(({ key, label, place }) => {
          const point = project(place);
          return (
            <span
              key={key}
              aria-hidden="true"
              className={cn(
                "mono-label pointer-events-none absolute mt-2.5 -translate-x-1/2 text-[10px] whitespace-nowrap",
                key === "base"
                  ? "font-semibold text-primary-text"
                  : key === active
                    ? "text-foreground"
                    : "text-ink-soft"
              )}
              style={{
                left: toPercent(point.x, MAP_WIDTH),
                top: toPercent(point.y, MAP_HEIGHT),
              }}
            >
              {label}
            </span>
          );
        })}
      </div>

      <p className="mt-7 mb-2 text-[14.5px] leading-relaxed text-ink-soft">
        <strong className="font-semibold text-foreground">
          {subtitleText}
        </strong>
        {summaryText ? ` — ${summaryText}` : null}
      </p>

      <ul
        aria-label={messages.bento.corridorsLabel}
        className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0"
      >
        {hubs.map((hub) => (
          <li key={hub.id} className="min-w-0 flex-1 basis-[130px]">
            <button
              type="button"
              aria-pressed={pin?.id === hub.id}
              onPointerEnter={(event) => {
                if (pointerFine && event.pointerType !== "touch") {
                  setHovered(hub.id);
                }
              }}
              onPointerLeave={() => setHovered(null)}
              onFocus={(event) => {
                setFocused(
                  event.currentTarget.matches(":focus-visible") ? hub.id : null
                );
              }}
              onBlur={() => setFocused(null)}
              onClick={() => togglePin(hub.id)}
              className="rmap-row flex h-9 w-full cursor-pointer items-center gap-2 rounded-sm border border-line bg-transparent px-2.5 text-left transition-colors"
            >
              <span
                aria-hidden="true"
                className="rmap-row-dot size-1.5 shrink-0 rounded-full bg-primary"
              />
              <span className="font-mono text-[10.5px] whitespace-nowrap text-foreground">
                {pickLocalizedText(locale, hub.city, hub.cityBn)}
                <span className="text-muted-foreground"> · {hub.timezone}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
