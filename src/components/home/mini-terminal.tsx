"use client";

import * as React from "react";
import { ArrowUpRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { usePublicChrome } from "@/components/chrome/public-chrome-shell";
import { TiltTile } from "@/components/home/tilt-tile";
import { useHydratedLocale } from "@/components/providers/locale-provider";
import { MonoLabel } from "@/components/ui/portfolio-primitives";
import type { HomeData } from "@/lib/home-data";
import type { Locale } from "@/lib/i18n/locale";
import { pickLocalizedText } from "@/lib/i18n/localize";
import { getMessages } from "@/lib/i18n/messages";
import { cn } from "@/lib/utils";

type TermLine = {
  id: number;
  kind: "cmd" | "out" | "muted" | "error";
  text: string;
};

const QUICK_PILLS = ["whoami", "stack", "work", "now"] as const;

let seqId = 100;
const makeLine = (kind: TermLine["kind"], text: string): TermLine => ({
  id: (seqId += 1),
  kind,
  text,
});

function evaluateCommand(
  raw: string,
  data: HomeData,
  locale: Locale
): { lines: TermLine[]; navigateTo?: string; clear?: boolean } {
  const isBn = locale === "bn";
  const messages = getMessages(locale);
  const input = raw.trim();
  const [command = "", ...args] = input.split(/\s+/u);
  const name = command.toLowerCase();

  switch (name) {
    case "help":
      return {
        lines: [makeLine("out", messages.terminal.quickHelp)],
      };
    case "whoami": {
      const titleText = pickLocalizedText(
        locale,
        data.siteConfig.identity.title,
        data.siteConfig.bilingualOverrides?.identityTitleBn ||
          (isBn ? messages.hero.defaultTitle : null)
      );
      const locationText = pickLocalizedText(
        locale,
        data.siteConfig.identity.location,
        data.siteConfig.bilingualOverrides?.identityLocationBn ||
          (isBn ? "ঢাকা, বাংলাদেশ" : null)
      );
      return {
        lines: [
          makeLine(
            "out",
            `${data.siteConfig.identity.fullName} (${data.siteConfig.identity.handle})`
          ),
          makeLine("out", `${titleText} · ${locationText}`),
        ],
      };
    }
    case "stack": {
      const core = data.capabilities
        .filter((cap) => cap.tier === "CORE_STACK")
        .map((cap) => pickLocalizedText(locale, cap.name, cap.nameBn))
        .join(" · ");
      return {
        lines: [
          makeLine("out", core || messages.terminal.coreStackFallback),
        ],
      };
    }
    case "work":
    case "ls":
      return {
        lines: [
          ...data.projects.map((p, idx) =>
            makeLine(
              "out",
              `0${idx + 1}. ${p.slug} — ${pickLocalizedText(
                locale,
                p.statusLabel,
                p.statusLabelBn
              )}`
            )
          ),
          makeLine("muted", messages.terminal.tryWorkHint),
        ],
      };
    case "now":
      return {
        lines: data.nowEntries.map((entry) =>
          makeLine(
            "out",
            `[${entry.bucket}] ${pickLocalizedText(
              locale,
              entry.title,
              entry.titleBn
            )}`
          )
        ),
      };
    case "open":
    case "cd": {
      const slug = (args[0] ?? "").toLowerCase().replace(/\/$/u, "");
      const target = data.projects.find(
        (p) => p.slug.toLowerCase() === slug || p.title.toLowerCase() === slug
      );
      if (!target) {
        return {
          lines: [
            makeLine(
              "error",
              slug
                ? `${messages.terminal.noProjectMatch} "${slug}".`
                : messages.terminal.openWhatPrompt
            ),
          ],
        };
      }
      return {
        lines: [
          makeLine(
            "out",
            pickLocalizedText(locale, target.tagline, target.taglineBn)
          ),
          makeLine(
            "muted",
            `${messages.terminal.openingPrefix} /work/${target.slug} …`
          ),
        ],
        navigateTo: `/work/${target.slug}`,
      };
    }
    case "time":
    case "date": {
      const time = new Intl.DateTimeFormat(isBn ? "bn-BD" : "en-GB", {
        timeZone: "Asia/Dhaka",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date());
      return {
        lines: [
          makeLine("out", `${messages.chrome.dhakaCity} · ${time}`),
        ],
      };
    }
    case "email":
    case "contact":
      return {
        lines: [makeLine("out", data.siteConfig.contact.email)],
      };
    case "clear":
      return { lines: [], clear: true };
    default:
      return {
        lines: [
          makeLine(
            "error",
            `${messages.terminal.commandNotFound} ${name}. ${messages.terminal.typeHelpHint}`
          ),
        ],
      };
  }
}

export function MiniTerminal({
  data,
  className,
}: {
  data: HomeData;
  className?: string;
}) {
  const { locale, messages } = useHydratedLocale();
  const isBn = locale === "bn";
  const inputId = React.useId();
  const router = useRouter();
  const { openCommandPalette } = usePublicChrome();

  const logRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const historyRef = React.useRef<string[]>(["whoami"]);
  const cursorRef = React.useRef(-1);
  const navTimerRef = React.useRef<number | undefined>(undefined);

  const initialWhoamiTitle = pickLocalizedText(
    locale,
    data.siteConfig.identity.title,
    data.siteConfig.bilingualOverrides?.identityTitleBn ||
      (isBn ? messages.hero.defaultTitle : null)
  );
  const initialWhoamiLocation = pickLocalizedText(
    locale,
    data.siteConfig.identity.location,
    data.siteConfig.bilingualOverrides?.identityLocationBn ||
      (isBn ? "ঢাকা, বাংলাদেশ" : null)
  );

  const [customLines, setCustomLines] = React.useState<TermLine[] | null>(null);
  const lines = React.useMemo<TermLine[]>(() => {
    if (customLines !== null) return customLines;
    return [
      { id: 1, kind: "cmd", text: "whoami" },
      {
        id: 2,
        kind: "out",
        text: `${data.siteConfig.identity.fullName} (${data.siteConfig.identity.handle})`,
      },
      {
        id: 3,
        kind: "out",
        text: `${initialWhoamiTitle} · ${initialWhoamiLocation}`,
      },
    ];
  }, [customLines, data.siteConfig.identity.fullName, data.siteConfig.identity.handle, initialWhoamiLocation, initialWhoamiTitle]);

  const setLines = React.useCallback(
    (updater: React.SetStateAction<TermLine[]>) => {
      setCustomLines((prev) => {
        const current = prev ?? [
          { id: 1, kind: "cmd", text: "whoami" },
          {
            id: 2,
            kind: "out",
            text: `${data.siteConfig.identity.fullName} (${data.siteConfig.identity.handle})`,
          },
          {
            id: 3,
            kind: "out",
            text: `${initialWhoamiTitle} · ${initialWhoamiLocation}`,
          },
        ];
        return typeof updater === "function" ? updater(current) : updater;
      });
    },
    [data.siteConfig.identity.fullName, data.siteConfig.identity.handle, initialWhoamiLocation, initialWhoamiTitle]
  );
  const [value, setValue] = React.useState("");
  const [activeChip, setActiveChip] = React.useState<string>("whoami");

  React.useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [lines]);

  React.useEffect(
    () => () => {
      window.clearTimeout(navTimerRef.current);
    },
    []
  );

  const execute = (raw: string) => {
    const input = raw.trim();
    const echo = makeLine("cmd", input);
    if (!input) {
      setLines((prev) => [...prev, echo].slice(-60));
      return;
    }

    historyRef.current = [
      input,
      ...historyRef.current.filter((item) => item !== input),
    ].slice(0, 20);
    cursorRef.current = -1;
    setActiveChip(input.toLowerCase());

    const result = evaluateCommand(input, data, locale);
    if (result.clear) {
      setLines([]);
      return;
    }

    setLines((prev) => [...prev, echo, ...result.lines].slice(-60));

    if (result.navigateTo) {
      window.clearTimeout(navTimerRef.current);
      const path = result.navigateTo;
      navTimerRef.current = window.setTimeout(() => {
        router.push(path);
      }, 500);
    }
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    execute(value);
    setValue("");
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      const list = historyRef.current;
      if (list.length === 0) return;
      event.preventDefault();
      const step = event.key === "ArrowUp" ? 1 : -1;
      cursorRef.current = Math.max(
        -1,
        Math.min(list.length - 1, cursorRef.current + step)
      );
      setValue(
        cursorRef.current === -1 ? "" : (list[cursorRef.current] ?? "")
      );
    } else if (event.key === "Tab" && value.trim()) {
      const [head = "", arg] = value.split(/\s+/u);
      const pool =
        arg !== undefined
          ? data.projects.map((p) => `${head} ${p.slug}`)
          : [
              "help",
              "whoami",
              "stack",
              "work",
              "now",
              "ls",
              "open ",
              "time",
              "clear",
            ];
      const match = pool.find(
        (item) => item.startsWith(value) && item !== value
      );
      if (match) {
        event.preventDefault();
        setValue(match);
      }
    } else if (event.key === "l" && event.ctrlKey) {
      event.preventDefault();
      setLines([]);
    }
  };

  return (
    <TiltTile
      max={2}
      frameClassName={className}
      className="flex flex-col overflow-hidden"
    >
      <div className="flex items-center justify-between gap-3 px-[clamp(22px,2.8vw,34px)] pt-[clamp(22px,2.8vw,30px)] pb-4">
        <p className="mono-label m-0 flex items-center gap-2 text-muted-foreground">
          {messages.bento.terminalSubtitle}
        </p>

        <button
          type="button"
          onClick={() => openCommandPalette("terminal")}
          className="pressable inline-flex items-center gap-1 rounded-xs border border-line bg-[color-mix(in_srgb,var(--theme-ink)_3%,transparent)] px-3 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:border-line-strong hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
        >
          <span>{messages.bento.terminalOpenSheet}</span>
          <ArrowUpRight className="size-3 text-primary-text" />
        </button>
      </div>

      <div className="terminal mx-3 mb-3 flex min-h-0 flex-1 flex-col rounded-sm border border-line bg-[color-mix(in_srgb,var(--theme-ink)_3.5%,var(--theme-surface-solid))]">
        <div
          className="flex items-center gap-1.5 border-b border-line px-4 py-3"
          aria-hidden="true"
        >
          <span className="size-2 rounded-full bg-[color-mix(in_srgb,var(--theme-ink)_16%,transparent)]" />
          <span className="size-2 rounded-full bg-[color-mix(in_srgb,var(--theme-ink)_16%,transparent)]" />
          <span className="size-2 rounded-full bg-[color-mix(in_srgb,var(--theme-ink)_16%,transparent)]" />
          <MonoLabel className="ml-auto text-[10.5px]">
            ~/{data.siteConfig.identity.terminalHandle || "sifat"} — zsh
          </MonoLabel>
        </div>

        <div
          ref={logRef}
          onClick={() => inputRef.current?.focus({ preventScroll: true })}
          className="h-[224px] min-w-0 cursor-text overflow-y-auto overscroll-contain px-4 pt-3 pb-2 font-mono text-[12.5px] leading-[1.6]"
        >
          <div
            role="log"
            aria-live="polite"
            aria-label={isBn ? "টার্মিনাল আউটপুট" : "Terminal output"}
            className="min-w-0 space-y-0.5"
          >
            {lines.map((item) =>
              item.kind === "cmd" ? (
                <p
                  key={item.id}
                  className="m-0 text-foreground [overflow-wrap:anywhere]"
                >
                  <span aria-hidden="true" className="text-primary-text">
                    ❯{" "}
                  </span>
                  <span className="sr-only">
                    {isBn ? "কমান্ড: " : "Command: "}
                  </span>
                  {item.text}
                </p>
              ) : (
                <p
                  key={item.id}
                  className={cn(
                    "m-0 [overflow-wrap:anywhere] whitespace-pre-wrap",
                    item.kind === "out" && "text-ink-soft",
                    item.kind === "muted" && "text-muted-foreground",
                    item.kind === "error" && "text-destructive"
                  )}
                >
                  {item.text}
                </p>
              )
            )}
          </div>

          <form
            onSubmit={onSubmit}
            className="-mx-1.5 mt-1.5 flex items-center gap-2 rounded-xs px-1.5 font-mono text-[12.5px] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring focus-within:outline-solid"
          >
            <label htmlFor={inputId} className="text-primary-text">
              <span aria-hidden="true">❯</span>
              <span className="sr-only">
                {isBn ? "টার্মিনাল কমান্ড" : "Terminal command"}
              </span>
            </label>
            <input
              ref={inputRef}
              id={inputId}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              onKeyDown={onKeyDown}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="send"
              placeholder={
                isBn
                  ? "কমান্ড লিখুন: whoami, stack, work, now..."
                  : "whoami, stack, work, now..."
              }
              className="terminal-input min-h-7 min-w-0 flex-1 bg-transparent text-[16px] text-foreground caret-[var(--theme-accent-line)] outline-hidden placeholder:text-muted-foreground/70 sm:text-[12.5px]"
            />
          </form>
        </div>

        <div className="mt-auto flex flex-wrap gap-1.5 border-t border-line px-3 py-2">
          {QUICK_PILLS.map((command) => {
            const isSelected = activeChip === command;
            return (
              <button
                key={command}
                type="button"
                onClick={() => execute(command)}
                className={cn(
                  "pressable h-8 rounded-sm px-3 font-mono text-[12px] transition-[background-color,color,scale] duration-200",
                  isSelected
                    ? "bg-primary-soft text-primary-text"
                    : "text-muted-foreground hover:bg-[color-mix(in_srgb,var(--theme-ink)_6%,transparent)] hover:text-foreground"
                )}
              >
                <span className="sr-only">{isBn ? "চালান " : "Run "}</span>
                {command}
              </button>
            );
          })}
        </div>
      </div>
    </TiltTile>
  );
}
