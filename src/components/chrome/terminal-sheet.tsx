"use client";

import * as React from "react";
import { useTheme } from "@/components/providers/theme-provider";
import type { ChromeData } from "@/lib/chrome-data";
import {
  ACCENT_IDS,
  THEME_MODES,
  accentIdSchema,
  themeModeSchema,
} from "@/lib/theme";
import { cn } from "@/lib/utils";

interface TerminalEntry {
  id: number;
  command?: string;
  lines: string[];
  tone?: "default" | "accent" | "error";
}

interface TerminalSheetProps {
  data: ChromeData;
  onClose: () => void;
  onSwitchToSearch: () => void;
}

const HELP_LINES = [
  "Available commands:",
  "  help               Show command reference",
  "  whoami             Identity, role, and philosophy",
  "  stack              3-tier verified capabilities matrix",
  "  work               List all 5 verified flagship projects",
  "  now                Current focus (Building / Exploring / Growing)",
  "  contact            Verified email and public profiles",
  "  theme <mode>       Set theme: light | dark | auto",
  "  accent <name>      Set accent: cobalt | sky | azure | tangerine | violet | mint",
  "  clear              Clear terminal output",
  "  exit               Close terminal",
];

export function TerminalSheet({
  data,
  onClose,
  onSwitchToSearch,
}: TerminalSheetProps) {
  const { themeMode, resolvedTheme, accent, setThemeMode, setAccent } =
    useTheme();
  const [input, setInput] = React.useState("");
  const [cmdHistory, setCmdHistory] = React.useState<string[]>([]);
  const [historyCursor, setHistoryCursor] = React.useState<number>(-1);
  const [entries, setEntries] = React.useState<TerminalEntry[]>(() => [
    {
      id: 0,
      lines: [
        `${data.identity.fullName} (${data.identity.handle}) · Interactive Shell`,
        `Type "help" for commands, or click Search / press Esc to exit.`,
      ],
      tone: "accent",
    },
  ]);

  const inputRef = React.useRef<HTMLInputElement>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const nextIdRef = React.useRef(1);

  React.useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  React.useEffect(() => {
    const viewport = scrollRef.current;
    if (viewport) {
      viewport.scrollTop = viewport.scrollHeight;
    }
  }, [entries]);

  function appendEntry(
    command: string,
    lines: string[],
    tone: TerminalEntry["tone"] = "default"
  ) {
    const id = nextIdRef.current++;
    setEntries((prev) => [...prev, { id, command, lines, tone }]);
  }

  function runCommand(rawCommand: string) {
    const trimmed = rawCommand.trim();
    if (!trimmed) {
      return;
    }

    setCmdHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
    setHistoryCursor(-1);

    const [cmdRaw, ...args] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = args.join(" ").toLowerCase();

    switch (cmd) {
      case "help": {
        appendEntry(trimmed, HELP_LINES);
        break;
      }
      case "whoami": {
        appendEntry(trimmed, [
          `${data.identity.fullName} (${data.identity.handle})`,
          `Role:       ${data.identity.title}`,
          `Location:   ${data.identity.location} (${data.identity.timezone})`,
          `Philosophy: "${data.identity.philosophy}"`,
        ]);
        break;
      }
      case "stack": {
        const core = data.capabilities
          .filter((c) => c.tier === "CORE_STACK")
          .map((c) => c.name)
          .join(" · ");
        const exp = data.capabilities
          .filter((c) => c.tier === "PROJECT_EXPERIENCE")
          .map((c) => c.name)
          .join(" · ");
        const exploring = data.capabilities
          .filter((c) => c.tier === "CURRENTLY_EXPLORING")
          .map((c) => c.name)
          .join(" · ");

        appendEntry(trimmed, [
          `[CORE STACK]          ${core}`,
          `[PROJECT EXPERIENCE]  ${exp}`,
          `[CURRENTLY EXPLORING] ${exploring}`,
        ]);
        break;
      }
      case "work": {
        appendEntry(
          trimmed,
          data.projects.map(
            (p, idx) =>
              `0${idx + 1}. ${p.title} [${p.category}] — /work/${p.slug} (${p.statusLabel})`
          )
        );
        break;
      }
      case "now": {
        appendEntry(
          trimmed,
          data.nowEntries.map(
            (n) => `[${n.bucket}] ${n.title} — ${n.detail}`
          )
        );
        break;
      }
      case "contact": {
        const profiles = data.profileLinks
          .filter((l) => !l.url.startsWith("mailto:"))
          .map((l) => `  ${l.label.padEnd(16)} ${l.url}`);
        appendEntry(trimmed, [
          `Email: ${data.contact.email}`,
          `Note:  ${data.contact.availabilityNote}`,
          "Profiles:",
          ...profiles,
        ]);
        break;
      }
      case "theme": {
        if (!arg) {
          appendEntry(trimmed, [
            `Active theme: ${themeMode} (resolved: ${resolvedTheme})`,
            `Options: ${THEME_MODES.join(" | ")}`,
          ]);
          break;
        }
        const parsed = themeModeSchema.safeParse(arg);
        if (!parsed.success) {
          appendEntry(
            trimmed,
            [`Invalid theme "${arg}". Use: ${THEME_MODES.join(" | ")}`],
            "error"
          );
          break;
        }
        setThemeMode(parsed.data);
        appendEntry(
          trimmed,
          [`Theme switched to "${parsed.data}".`],
          "accent"
        );
        break;
      }
      case "accent": {
        if (!arg) {
          appendEntry(trimmed, [
            `Active accent: ${accent}`,
            `Options: ${ACCENT_IDS.join(" | ")}`,
          ]);
          break;
        }
        const parsed = accentIdSchema.safeParse(arg);
        if (!parsed.success) {
          appendEntry(
            trimmed,
            [`Invalid accent "${arg}". Use: ${ACCENT_IDS.join(" | ")}`],
            "error"
          );
          break;
        }
        setAccent(parsed.data);
        appendEntry(
          trimmed,
          [`Accent switched to "${parsed.data}".`],
          "accent"
        );
        break;
      }
      case "clear": {
        setEntries([]);
        break;
      }
      case "search": {
        onSwitchToSearch();
        break;
      }
      case "exit":
      case "quit": {
        onClose();
        break;
      }
      default: {
        appendEntry(
          trimmed,
          [`Command not found: "${cmd}". Type "help" for available commands.`],
          "error"
        );
      }
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIndex = Math.min(historyCursor + 1, cmdHistory.length - 1);
      setHistoryCursor(nextIndex);
      setInput(cmdHistory[nextIndex]);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyCursor <= 0) {
        setHistoryCursor(-1);
        setInput("");
        return;
      }
      const nextIndex = historyCursor - 1;
      setHistoryCursor(nextIndex);
      setInput(cmdHistory[nextIndex]);
    }
  }

  return (
    <div
      className="flex flex-col bg-subtle font-mono text-xs"
      onClick={() => inputRef.current?.focus()}
    >
      <div
        ref={scrollRef}
        aria-live="polite"
        className="h-[300px] space-y-3 overflow-y-auto p-4 leading-relaxed"
      >
        {entries.map((entry) => (
          <div key={entry.id} className="space-y-1">
            {entry.command && (
              <div className="flex items-center gap-2 text-text-primary">
                <span className="text-accent">$</span>
                <span>{entry.command}</span>
              </div>
            )}
            <div
              className={cn(
                "space-y-0.5 whitespace-pre-wrap break-words",
                entry.tone === "error" && "text-destructive",
                entry.tone === "accent" && "text-accent",
                entry.tone === "default" && "text-text-secondary"
              )}
            >
              {entry.lines.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          const current = input;
          setInput("");
          runCommand(current);
        }}
        className="flex items-center gap-2 border-t border-border-subtle bg-surface px-4 py-2.5"
      >
        <span className="shrink-0 text-accent" aria-hidden="true">
          sifat@portfolio:~$
        </span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a command (help, whoami, stack, work, theme, clear)..."
          aria-label="Terminal command input"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="w-full bg-transparent text-xs text-text-primary placeholder:text-text-muted focus:outline-none"
        />
      </form>
    </div>
  );
}
