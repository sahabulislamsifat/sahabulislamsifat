"use client";

import * as React from "react";
import { ArrowUpRight, Terminal } from "lucide-react";
import { usePublicChrome } from "@/components/chrome/public-chrome-shell";
import type { HomeData } from "@/lib/home-data";
import { cn } from "@/lib/utils";

interface MiniTerminalProps {
  data: HomeData;
}

const QUICK_CHIPS = ["whoami", "stack", "work", "now"] as const;

function buildCommandOutput(commandRaw: string, data: HomeData): {
  lines: string[];
  tone?: "default" | "accent" | "error";
} {
  const cmd = commandRaw.trim().toLowerCase();

  switch (cmd) {
    case "whoami":
      return {
        lines: [
          `${data.siteConfig.identity.fullName} (${data.siteConfig.identity.handle})`,
          `${data.siteConfig.identity.title} · ${data.siteConfig.identity.location}`,
          `"${data.siteConfig.identity.philosophy}"`,
        ],
      };
    case "stack": {
      const core = data.capabilities
        .filter((c) => c.tier === "CORE_STACK")
        .map((c) => c.name)
        .join(" · ");
      const exp = data.capabilities
        .filter((c) => c.tier === "PROJECT_EXPERIENCE")
        .map((c) => c.name)
        .join(" · ");
      return {
        lines: [`CORE: ${core}`, `EXP:  ${exp}`],
      };
    }
    case "work":
      return {
        lines: data.projects.map(
          (p, i) => `0${i + 1}. ${p.title} (${p.statusLabel})`
        ),
      };
    case "now":
      return {
        lines: data.nowEntries.map((n) => `[${n.bucket}] ${n.title}`),
      };
    case "contact":
      return {
        lines: [
          `Email: ${data.siteConfig.contact.email}`,
          `Site:  ${data.siteConfig.seo.siteUrl}`,
        ],
      };
    case "help":
      return {
        lines: [
          "Commands: whoami, stack, work, now, contact, clear",
          "Tip: Click 'Open sheet' or press / for the full shell.",
        ],
        tone: "accent",
      };
    default:
      return {
        lines: [`Unknown command "${cmd}". Try: whoami, stack, work, now, help`],
        tone: "error",
      };
  }
}

export function MiniTerminal({ data }: MiniTerminalProps) {
  const { openCommandPalette } = usePublicChrome();
  const [input, setInput] = React.useState("");
  const [activeCmd, setActiveCmd] = React.useState<string>("whoami");
  const [output, setOutput] = React.useState<{
    lines: string[];
    tone?: "default" | "accent" | "error";
  }>(() => buildCommandOutput("whoami", data));

  function execute(cmdRaw: string) {
    const trimmed = cmdRaw.trim();
    if (!trimmed) return;

    if (trimmed.toLowerCase() === "clear") {
      setActiveCmd("");
      setOutput({ lines: ["Terminal cleared. Choose a chip or type help."] });
      return;
    }

    setActiveCmd(trimmed);
    setOutput(buildCommandOutput(trimmed, data));
  }

  return (
    <div className="flex h-full flex-col justify-between rounded-sm border border-border-subtle bg-surface p-5 shadow-card md:col-span-6">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-text-muted uppercase">
            <Terminal className="size-3.5 text-accent" />
            <span>Try the terminal</span>
          </div>

          <button
            type="button"
            onClick={() => openCommandPalette("terminal")}
            className="inline-flex items-center gap-1 rounded-sm border border-border-subtle bg-subtle px-2 py-1 font-mono text-[11px] text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span>Open sheet</span>
            <ArrowUpRight className="size-3" />
          </button>
        </div>

        {/* Output viewport */}
        <div className="rounded-sm border border-border-subtle bg-subtle p-3.5 font-mono text-xs">
          {activeCmd && (
            <div className="mb-1.5 flex items-center gap-2 text-text-primary">
              <span className="text-accent">$</span>
              <span>{activeCmd}</span>
            </div>
          )}
          <div
            aria-live="polite"
            className={cn(
              "space-y-1 leading-relaxed",
              output.tone === "error" && "text-destructive",
              output.tone === "accent" && "text-accent",
              !output.tone && "text-text-secondary"
            )}
          >
            {output.lines.map((line) => (
              <p key={line} className="break-words">
                {line}
              </p>
            ))}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              const current = input;
              setInput("");
              execute(current);
            }}
            className="mt-3 flex items-center gap-2 border-t border-border-subtle pt-2.5"
          >
            <span className="text-accent" aria-hidden="true">
              $
            </span>
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="whoami, stack, work, now..."
              aria-label="Mini terminal command input"
              className="w-full bg-transparent text-xs text-text-primary placeholder:text-text-muted focus:outline-none"
            />
          </form>
        </div>
      </div>

      {/* Clickable Command Chips */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {QUICK_CHIPS.map((chip) => {
          const isSelected = activeCmd.toLowerCase() === chip;
          return (
            <button
              key={chip}
              type="button"
              onClick={() => execute(chip)}
              className={cn(
                "rounded-sm border px-2 py-1 font-mono text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                isSelected
                  ? "border-accent bg-accent-soft text-text-primary"
                  : "border-border-subtle bg-subtle text-text-secondary hover:border-border-strong hover:text-text-primary"
              )}
            >
              {chip}
            </button>
          );
        })}
      </div>
    </div>
  );
}
