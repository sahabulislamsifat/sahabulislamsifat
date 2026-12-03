"use client";

import { useLocale } from "@/components/providers/locale-provider";
import { TechBrandIcon } from "@/components/chrome/chrome-icons";
import type { SiteConfigPayload } from "@/lib/validations";
import { Tag } from "@/components/ui/portfolio-primitives";
import {
  resolveLayerVisualId,
  traceLineFor,
} from "@/components/home/stack-trace-data";
import { pickLocalizedList, pickLocalizedText } from "@/lib/i18n/localize";

const pad = (value: number) => String(value).padStart(2, "0");

export interface LayerInspectorCardProps {
  layers: SiteConfigPayload["stackLayers"];
  active: number;
  count: number;
  sending: boolean;
  tourOn: boolean;
  hydrated: boolean;
  reducedMotion: boolean;
  runKey: number;
  announcement: string;
  tabId: (index: number) => string;
  panelId: (index: number) => string;
  onAdvanceTour: () => void;
  onToggleTour: () => void;
}

export function LayerInspectorCard({
  layers,
  active,
  count,
  sending,
  tourOn,
  hydrated,
  reducedMotion,
  runKey,
  announcement,
  tabId,
  panelId,
  onAdvanceTour,
  onToggleTour,
}: LayerInspectorCardProps) {
  const { locale, messages } = useLocale();

  return (
    <div className="st-card">
      <div className="st-card-head">
        <span
          className="mono-label st-count text-muted-foreground"
          aria-hidden="true"
        >
          <span className="st-odo text-primary-text">
            <span className="st-odo-strip">
              {layers.map((layer, index) => (
                <span key={layer.index}>{pad(index + 1)}</span>
              ))}
            </span>
          </span>
          <span>/ {pad(count)}</span>
        </span>

        <span className="st-rail" aria-hidden="true">
          {layers.map((layer, index) => (
            <span
              key={layer.index}
              className="st-rail-seg"
              data-lit={index <= active ? "" : undefined}
            />
          ))}
          <span className="st-rail-thumb">
            {tourOn ? (
              <span
                key={`${runKey}-${active}`}
                className="st-rail-fill"
                onAnimationEnd={onAdvanceTour}
              />
            ) : null}
          </span>
        </span>

        {count > 1 ? (
          <button
            type="button"
            className="st-play"
            disabled={hydrated && reducedMotion}
            onClick={onToggleTour}
          >
            {tourOn ? (
              <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                <path
                  d="M3.5 2.5v7M8.5 2.5v7"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                <path d="M3.5 2.2v7.6L9.8 6z" fill="currentColor" />
              </svg>
            )}
            <span className="sr-only">
              {tourOn ? messages.hero.pauseLayerTour : messages.hero.playLayerTour}
            </span>
          </button>
        ) : null}
      </div>

      <div className="st-panels">
        {layers.map((layer, index) => {
          const selected = index === active;
          const localizedTitle = pickLocalizedText(
            locale,
            layer.title,
            layer.titleBn
          );
          const localizedRole = pickLocalizedText(
            locale,
            layer.role,
            layer.roleBn
          );
          return (
            <div
              key={layer.index}
              role="tabpanel"
              id={panelId(index)}
              aria-labelledby={tabId(index)}
              tabIndex={selected ? 0 : -1}
              className="st-panel"
              inert={!selected}
              data-active={selected ? "" : undefined}
              data-pos={
                index < active ? "before" : index > active ? "after" : undefined
              }
            >
              <p className="st-panel-title">{localizedTitle}</p>
              <p className="st-panel-copy">{localizedRole}</p>
              <ul
                aria-label={`${localizedTitle} ${messages.hero.toolsSuffix}`}
                className="st-panel-tools"
              >
                {layer.stack.map((tool) => (
                  <li key={tool}>
                    <Tag>
                      <span className="inline-flex items-center gap-1.5">
                        <TechBrandIcon name={tool} size={13} />
                        {tool}
                      </span>
                    </Tag>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <ol className="st-log" aria-label={messages.hero.requestTraceAria}>
        {layers.map((layer, index) => {
          const visualId = resolveLayerVisualId(layer.title, index);
          const localizedTraces = pickLocalizedList(
            locale,
            layer.trace,
            layer.traceBn
          );
          const rawLine = localizedTraces[0] ?? layer.title;
          const trace =
            locale === "bn"
              ? {
                  verb: pickLocalizedText(locale, layer.title, layer.titleBn),
                  detail: rawLine,
                }
              : traceLineFor(visualId, rawLine);
          return (
            <li
              key={layer.index}
              className="st-log-line"
              data-lit={index <= active ? "" : undefined}
              data-active={index === active ? "" : undefined}
              data-now={sending && index === active ? "" : undefined}
              aria-current={index === active ? "step" : undefined}
            >
              <span className="st-log-i" aria-hidden="true">
                {pad(index + 1)}
              </span>
              <span className="st-log-k">{trace.verb}</span>{" "}
              <span className="st-log-d">{trace.detail}</span>
            </li>
          );
        })}
      </ol>

      <p className="sr-only" role="status">
        {announcement}
      </p>
    </div>
  );
}
