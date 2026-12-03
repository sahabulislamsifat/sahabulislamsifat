"use client";

import * as React from "react";
import { useLocale } from "@/components/providers/locale-provider";

const BLANK_SHEETS = [3, 2, 1] as const;
const RULE_WIDTHS = ["78%", "92%", "64%", "85%", "46%"] as const;

/**
 * Isometric tilted stack of architectural sheets with a live-typing top markdown draft.
 */
export function DraftStack({
  publishedCount,
  latestTitle,
}: {
  publishedCount: number;
  latestTitle?: string;
}) {
  const { locale, messages } = useLocale();
  const isBn = locale === "bn";
  const hasPublishedNotes = publishedCount > 0;
  const draftHeading = latestTitle || messages.notesPage.title;
  const formattedCount = new Intl.NumberFormat(isBn ? "bn-BD" : "en-US").format(
    publishedCount
  );
  const rigRef = React.useRef<HTMLDivElement | null>(null);
  const frameRef = React.useRef(0);

  React.useEffect(() => {
    return () => window.cancelAnimationFrame(frameRef.current);
  }, []);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (
      event.pointerType !== "mouse" ||
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const element = rigRef.current;
    if (!element) return;

    const { clientX, clientY } = event;
    window.cancelAnimationFrame(frameRef.current);
    frameRef.current = window.requestAnimationFrame(() => {
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)) - 0.5;
      const ny = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height)) - 0.5;
      element.style.setProperty("--wp-rx", `${(-ny * 8).toFixed(2)}deg`);
      element.style.setProperty("--wp-ry", `${(nx * 10).toFixed(2)}deg`);
      element.setAttribute("data-tilt", "");
    });
  };

  const handlePointerLeave = () => {
    window.cancelAnimationFrame(frameRef.current);
    const element = rigRef.current;
    if (!element) return;
    element.removeAttribute("data-tilt");
    element.style.removeProperty("--wp-rx");
    element.style.removeProperty("--wp-ry");
  };

  return (
    <div
      className="fn-stack"
      aria-hidden="true"
      data-interactive-surface=""
      data-reveal=""
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div ref={rigRef} className="fn-rig">
        {BLANK_SHEETS.map((depth) => (
          <div
            key={depth}
            className="fn-sheet fn-sheet-blank"
            style={{ "--d": depth } as React.CSSProperties}
          >
            <span className="fn-sheet-no">
              {String(depth + 1).padStart(3, "0")}
            </span>
          </div>
        ))}

        <div
          className="fn-sheet fn-sheet-draft"
          style={{ "--d": 0 } as React.CSSProperties}
        >
          <div className="fn-draft-bar">
            <span className="truncate" title={latestTitle}>
              {hasPublishedNotes
                ? latestTitle
                : messages.notesPage.draftFile}
            </span>
            <span className="fn-draft-badge">
              {hasPublishedNotes
                ? isBn
                  ? "লাইভ আর্কাইভ"
                  : "LIVE ARCHIVE"
                : messages.notesPage.queuedDraft}
            </span>
          </div>

          <div className="fn-draft-body">
            <p className="fn-fm">
              <span className="fn-key">{messages.notesPage.statusLabel}</span>{" "}
              {hasPublishedNotes
                ? isBn
                  ? "সক্রিয় আর্কাইভ"
                  : "active archive"
                : messages.notesPage.emptyArchive}
            </p>
            <p className="fn-fm">
              <span className="fn-key">{messages.notesPage.publishedLabel}</span>{" "}
              {hasPublishedNotes
                ? `${formattedCount} ${isBn ? "টি নোট" : publishedCount === 1 ? "note" : "notes"}`
                : messages.notesPage.zeroNotes}
            </p>

            <p className="fn-typed">
              <span className="fn-hash"># </span>
              {Array.from(draftHeading).map((char, index) => (
                <span
                  key={index}
                  className="fn-char"
                  style={{ "--c": index } as React.CSSProperties}
                >
                  {char}
                </span>
              ))}
              <span
                className="fn-caret"
                style={{ "--c": draftHeading.length } as React.CSSProperties}
              />
            </p>

            <div className="fn-rules">
              {RULE_WIDTHS.map((width, index) => (
                <span
                  key={index}
                  style={{ "--w": width } as React.CSSProperties}
                />
              ))}
            </div>
          </div>

          <span className="fn-sheet-no">001</span>
        </div>
      </div>
    </div>
  );
}
