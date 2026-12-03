"use client";

import * as React from "react";
import {
  useHydrated,
  useOffscreenPause,
  usePrefersReducedMotion,
} from "@/components/motion/home-motion";
import { LayerInspectorCard } from "@/components/home/layer-inspector-card";
import { LayerMini } from "@/components/home/layer-minis";
import {
  initialRun,
  resolveLayerVisualId,
  runReducer,
  STACK_CSS,
  useRunVisibility,
} from "@/components/home/stack-trace-data";
import { useLocale } from "@/components/providers/locale-provider";
import { ArchitecturalCorners } from "@/components/ui/portfolio-primitives";
import { pickLocalizedText } from "@/lib/i18n/localize";
import type { SiteConfigPayload } from "@/lib/validations";
import { cn } from "@/lib/utils";

type RunStatus = "idle" | "running" | "paused" | "done";

function RunGlyph({ status }: { status: RunStatus }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      {status === "running" ? (
        <path d="M5.5 3.5v9m5-9v9" />
      ) : status === "paused" ? (
        <path d="M5.5 3.5v9l6-4.5z" fill="currentColor" />
      ) : (
        <>
          <path d="M8 2.2v9.2" />
          <path d="m4.4 8 3.6 3.6L11.6 8" />
          <path d="M3 14.2h10" opacity="0.6" />
        </>
      )}
    </svg>
  );
}

const pad = (value: number) => String(value).padStart(2, "0");

const TOUR_MS = 4500;
const SEND_STEP_MS = 760;
const SEND_LAND_MS = 1500;
const STILL_STEP_MS = 260;

interface HeroStackIsometricProps {
  layers: SiteConfigPayload["stackLayers"];
  className?: string;
}

/**
 * Interactive 6-layer isometric glass architecture stack paired with a live
 * request trace runner and synced inspector panel matching `the external design reference`.
 */
export function HeroStackIsometric({
  layers,
  className,
}: HeroStackIsometricProps) {
  const { locale, messages } = useLocale();
  const baseId = React.useId();
  const runLabels: Record<RunStatus, string> = {
    idle: messages.hero.sendRequest,
    running: messages.hero.pauseTrace,
    paused: messages.hero.resumeTrace,
    done: messages.hero.replayTrace,
  };
  const count = layers.length;
  const [selected, setSelected] = React.useState(0);
  const [pinned, setPinned] = React.useState(false);
  const [hovering, setHovering] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const [run, dispatch] = React.useReducer(runReducer, initialRun);
  const [announcement, setAnnouncement] = React.useState("");
  const [hovered, setHovered] = React.useState<number | null>(null);
  const [touring, setTouring] = React.useState(true);
  const [pointerInside, setPointerInside] = React.useState(false);
  const [focusWithin, setFocusWithin] = React.useState(false);

  const hydrated = useHydrated();
  const reducedMotion = usePrefersReducedMotion();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const rigRef = React.useRef<HTMLDivElement>(null);
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const drag = React.useRef<{
    id: number;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);
  const suppressClick = React.useRef(false);

  useOffscreenPause(rootRef, count > 0);
  const runVisible = useRunVisibility(rootRef, count > 0);

  const last = count - 1;
  const lastLayerName = layers[last]?.title ?? "the last layer";
  const sending = run.status === "running" || run.status === "paused";
  const active = Math.min(sending ? run.layer : selected, Math.max(0, last));
  const runPaused = run.status === "paused" || (sending && !runVisible);
  const tourOn =
    hydrated && touring && !sending && !reducedMotion && count > 1;
  const stepMs = sending
    ? reducedMotion
      ? STILL_STEP_MS
      : active === last
        ? SEND_LAND_MS
        : SEND_STEP_MS
    : TOUR_MS;
  const moving = (sending && !reducedMotion) || tourOn;

  React.useEffect(() => {
    if (!sending || runPaused || count === 0) return;
    const timer = window.setTimeout(() => {
      if (document.visibilityState === "hidden") return;
      if (active < last) {
        dispatch({ type: "step", last });
      } else {
        setSelected(last);
        dispatch({ type: "finish" });
        setAnnouncement(`The request reached ${lastLayerName}.`);
      }
    }, stepMs);
    return () => window.clearTimeout(timer);
  }, [sending, runPaused, count, active, last, lastLayerName, run.key, stepMs]);

  if (count === 0) return null;

  const open = pinned || hovering || dragging;

  const select = (index: number, { focus = false } = {}) => {
    const next = Math.max(0, Math.min(count - 1, index));
    dispatch({ type: "cancel" });
    setTouring(false);
    setSelected(next);
    if (focus) tabRefs.current[next]?.focus();
  };

  const advanceTour = () => setSelected((value) => (value + 1) % count);

  const playRequest = () => {
    if (sending) {
      dispatch({ type: "toggle" });
      const layerName = layers[active]?.title;
      setAnnouncement(
        run.status === "paused"
          ? `Tracing again from ${layerName}.`
          : `Paused at ${layerName}.`
      );
      return;
    }
    setTouring(false);
    dispatch({ type: "send" });
    setAnnouncement("Tracing a request through the stack.");
  };

  const onTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const row = (rootRef.current?.offsetWidth ?? Infinity) <= 480 ? 2 : 1;
    let next: number;
    switch (event.key) {
      case "ArrowDown":
        next = Math.min(count - 1, index + row);
        break;
      case "ArrowRight":
        next = (index + 1) % count;
        break;
      case "ArrowUp":
        next = Math.max(0, index - row);
        break;
      case "ArrowLeft":
        next = (index - 1 + count) % count;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = count - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    select(next, { focus: true });
  };

  const setRigVar = (name: string, value: number) => {
    rigRef.current?.style.setProperty(name, `${value.toFixed(2)}deg`);
  };

  const onRootPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType !== "mouse" || drag.current?.moved) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setRigVar("--tilt-z", x * 10);
    setRigVar("--tilt-x", y * -8);
  };

  const resetTilt = () => {
    setRigVar("--tilt-z", 0);
    setRigVar("--tilt-x", 0);
  };

  const onScenePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.button !== 0) return;
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      moved: false,
    };
  };

  const onScenePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const dx = event.clientX - current.x;
    if (!current.moved) {
      if (
        Math.abs(dx) < 8 ||
        Math.abs(dx) < Math.abs(event.clientY - current.y)
      ) {
        return;
      }
      current.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    setRigVar("--spin", Math.max(-40, Math.min(40, dx * 0.3)));
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    drag.current = null;
    if (!current.moved) return;
    suppressClick.current = true;
    window.setTimeout(() => {
      suppressClick.current = false;
    }, 0);
    setRigVar("--spin", 0);
    setDragging(false);
  };

  const tabId = (index: number) => `${baseId}-tab-${index}`;
  const panelId = (index: number) => `${baseId}-panel-${index}`;

  return (
    <div
      ref={rootRef}
      data-slot="stack-trace"
      className={cn(
        "st relative min-w-0 overflow-hidden rounded-sm border border-line/70 bg-[color-mix(in_srgb,var(--theme-surface-solid)_45%,transparent)] p-3 sm:p-4",
        className
      )}
      data-open={open ? "" : undefined}
      data-pinned={pinned ? "" : undefined}
      data-moving={moving ? "" : undefined}
      data-touring={tourOn ? "" : undefined}
      data-hold={tourOn && (pointerInside || focusWithin) ? "" : undefined}
      data-sending={sending && !reducedMotion ? "" : undefined}
      data-run-paused={runPaused ? "" : undefined}
      data-landing={moving && active === last ? "" : undefined}
      data-first={moving && active === 0 ? "" : undefined}
      style={
        {
          "--count": count,
          "--mid": last / 2,
          "--active": active,
          "--to": Math.min(active + 1, last),
          "--step": `${stepMs}ms`,
          "--col": Math.floor(active / 3),
          "--row": active % 3,
        } as React.CSSProperties
      }
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setPointerInside(true);
      }}
      onPointerLeave={() => {
        setPointerInside(false);
        resetTilt();
      }}
      onPointerMove={onRootPointerMove}
      onFocus={(event) => {
        if (event.target instanceof HTMLElement) {
          setFocusWithin(event.target.matches(":focus-visible"));
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocusWithin(false);
        }
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: STACK_CSS }} />
      <ArchitecturalCorners />

      <div className="st-head">
        <p className="mono-label m-0 min-w-0 text-muted-foreground">
          <span className="text-primary-text">{messages.hero.consoleTitle}</span>
          <span className="st-head-sub">
            <span aria-hidden="true"> · </span>
            {run.status === "done"
              ? messages.hero.pipelineVerified
              : locale === "bn"
                ? `${pad(count)} ${messages.hero.interactiveLayersSuffix}`
                : `${pad(count)} ${messages.hero.interactiveLayersSuffix}`}
          </span>
        </p>

        <div className="st-actions">
          <button
            type="button"
            className="st-pull st-send"
            data-busy={sending ? "" : undefined}
            onClick={playRequest}
            onKeyDown={(event) => {
              if (sending) onTabKeyDown(event, active);
            }}
          >
            <span className="st-send-labels">
              {Object.entries(runLabels).map(([status, label]) => (
                <span
                  key={status}
                  aria-hidden={run.status !== status || undefined}
                >
                  <RunGlyph status={status as RunStatus} />
                  {label}
                </span>
              ))}
            </span>
          </button>

          <button
            type="button"
            className="st-pull"
            aria-pressed={pinned}
            onClick={() => setPinned((value) => !value)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M8 1.8 13.5 5 8 8.2 2.5 5Z" />
              <path d="m2.5 8.4 5.5 3.2 5.5-3.2" opacity="0.7" />
              <path d="m2.5 11.6 5.5 3.2 5.5-3.2" opacity="0.45" />
            </svg>
            <span>
              {pinned
                ? messages.hero.collapseLayers
                : messages.hero.explodeLayers}
            </span>
          </button>
        </div>
      </div>

      <div className="st-body">
        <div
          className="st-scene"
          aria-hidden="true"
          onPointerEnter={(event) => {
            if (!reducedMotion && event.pointerType === "mouse") {
              setHovering(true);
            }
          }}
          onPointerLeave={() => setHovering(false)}
          onPointerDown={onScenePointerDown}
          onPointerMove={onScenePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <span className="st-glow" />
          <div
            ref={rigRef}
            className="st-rig"
            data-dragging={dragging ? "" : undefined}
          >
            {layers.map((layer, index) => (
              <span
                key={`shadow-${layer.index}`}
                className="st-shadow"
                data-active={index === active ? "" : undefined}
                data-floor={index === last ? "" : undefined}
                style={{ "--i": index } as React.CSSProperties}
              />
            ))}
            <span className="st-wire" />
            <span className="st-wire st-wire-lit" />
            {layers.map((layer, index) => {
              const visualId = resolveLayerVisualId(layer.title, index);
              return (
                <div
                  key={layer.index}
                  className="st-plane"
                  data-active={index === active ? "" : undefined}
                  data-lit={index < active ? "" : undefined}
                  data-hover={index === hovered ? "" : undefined}
                  style={{ "--i": index } as React.CSSProperties}
                  onClick={() => {
                    if (!suppressClick.current) select(index);
                  }}
                >
                  <span className="st-plane-index">{pad(index + 1)}</span>
                  <span className="st-plane-name">
                    {pickLocalizedText(locale, layer.title, layer.titleBn)}
                  </span>
                  <svg
                    viewBox="0 0 100 100"
                    className="st-mini"
                    focusable="false"
                  >
                    <LayerMini id={visualId} />
                  </svg>
                </div>
              );
            })}
            <span key={`dot-${run.key}-${active}-${moving}`} className="st-dot">
              <span className="st-dot-core" />
            </span>
            <span key={`land-${active}`} className="st-land" />
          </div>
        </div>

        <div
          role="tablist"
          aria-orientation="vertical"
          aria-label="Layers of a product"
          className="st-tabs"
        >
          {layers.map((layer, index) => {
            const isSelected = index === active;
            return (
              <button
                key={layer.index}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={tabId(index)}
                aria-selected={isSelected}
                aria-controls={panelId(index)}
                tabIndex={isSelected ? 0 : -1}
                className="st-tab"
                data-active={isSelected ? "" : undefined}
                data-lit={index < active ? "" : undefined}
                data-hover={index === hovered ? "" : undefined}
                style={{ "--i": index } as React.CSSProperties}
                onClick={() => select(index)}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setHovered(index);
                }}
                onPointerLeave={() => setHovered(null)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
              >
                <span className="st-tab-lead" aria-hidden="true" />
                <span className="st-tab-index" aria-hidden="true">
                  {pad(index + 1)}
                </span>
                <span className="st-tab-name">
                  {pickLocalizedText(locale, layer.title, layer.titleBn)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <LayerInspectorCard
        layers={layers}
        active={active}
        count={count}
        sending={sending}
        tourOn={tourOn}
        hydrated={hydrated}
        reducedMotion={reducedMotion}
        runKey={run.key}
        announcement={announcement}
        tabId={tabId}
        panelId={panelId}
        onAdvanceTour={advanceTour}
        onToggleTour={() => {
          if (tourOn) {
            setTouring(false);
            return;
          }
          if (sending) setSelected(active);
          dispatch({ type: "cancel" });
          setPointerInside(false);
          setFocusWithin(false);
          setTouring(true);
        }}
      />
    </div>
  );
}
