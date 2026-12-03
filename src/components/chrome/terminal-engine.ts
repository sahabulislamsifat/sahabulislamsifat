import type { ChromeData } from "@/lib/chrome-data";
import type { Locale } from "@/lib/i18n/locale";
import { pickLocalizedText } from "@/lib/i18n/localize";
import { getMessages } from "@/lib/i18n/messages";

export type TerminalThemeMode = "light" | "dark" | "auto";
export type TerminalLineKind = "out" | "muted" | "error" | "accent";

export interface TerminalLine {
  kind: TerminalLineKind;
  text: string;
  description?: string;
}

export type TerminalEffect =
  | { type: "navigate"; path: string }
  | { type: "external"; href: string }
  | { type: "theme"; mode: TerminalThemeMode }
  | { type: "accent"; id: string }
  | { type: "copy"; text: string }
  | { type: "clear" }
  | { type: "exit" }
  | { type: "xray" };

export interface TerminalResult {
  lines: TerminalLine[];
  effect?: TerminalEffect;
}

export interface TerminalContext {
  name: string;
  handle: string;
  title: string;
  location: string;
  timeZone: string;
  philosophy: string;
  statusLabel: string;
  email: string;
  projects: readonly { slug: string; title: string; summary: string }[];
  capabilities: readonly { name: string; tier: string; category: string }[];
  nowEntries: readonly { bucket: string; title: string; detail: string }[];
  links: readonly {
    id: string;
    label: string;
    handle: string;
    platform: string;
    href: string;
  }[];
  theme: TerminalThemeMode;
  accent: string;
  accents: readonly { id: string; label: string }[];
  date: Date;
  visitorOffsetMinutes: number;
}

export interface TerminalPage {
  name: string;
  label: string;
  path: string;
  aliases: readonly string[];
}

export const TERMINAL_PAGES: readonly TerminalPage[] = [
  { name: "home", label: "Home", path: "/", aliases: ["~", "/", "index"] },
  { name: "work", label: "Work", path: "/work", aliases: ["projects"] },
  { name: "story", label: "Story", path: "/story", aliases: ["about"] },
  { name: "resume", label: "Résumé", path: "/resume", aliases: ["résumé", "cv"] },
  {
    name: "links",
    label: "Links",
    path: "/links",
    aliases: ["profiles", "contact"],
  },
  {
    name: "notes",
    label: "Field notes",
    path: "/notes",
    aliases: ["field-notes", "writing"],
  },
  { name: "now", label: "Now", path: "/now", aliases: ["focus"] },
];

interface CommandSpec {
  name: string;
  usage: string;
  description: string;
  aliases?: readonly string[];
  hidden?: boolean;
}

export const TERMINAL_COMMANDS: readonly CommandSpec[] = [
  {
    name: "help",
    usage: "help",
    description: "List what this terminal understands",
    aliases: ["?"],
  },
  { name: "whoami", usage: "whoami", description: "Who runs this site" },
  { name: "stack", usage: "stack", description: "3-tier capabilities matrix" },
  { name: "now", usage: "now", description: "What I am focused on now" },
  {
    name: "ls",
    usage: "ls [work|links]",
    description: "List pages, projects, or profiles",
  },
  {
    name: "open",
    usage: "open <page|project>",
    description: "Go there",
    aliases: ["cd"],
  },
  {
    name: "theme",
    usage: "theme <light|dark|auto>",
    description: "Switch the theme",
  },
  {
    name: "accent",
    usage: "accent <name>",
    description: "Switch the accent color",
  },
  {
    name: "time",
    usage: "time",
    description: "Local time in Dhaka (GMT+6)",
    aliases: ["date"],
  },
  {
    name: "email",
    usage: "email",
    description: "Copy my email address",
    aliases: ["contact"],
  },
  {
    name: "clear",
    usage: "clear",
    description: "Clear the output",
    aliases: ["cls"],
  },
  {
    name: "exit",
    usage: "exit",
    description: "Back to search",
    aliases: ["quit", "q"],
  },
  {
    name: "xray",
    usage: "xray",
    description: "See the boxes behind the interface",
    hidden: true,
  },
  { name: "sudo", usage: "sudo", description: "", hidden: true },
];

export const TERMINAL_QUICK_COMMANDS = [
  "help",
  "whoami",
  "ls work",
  "time",
] as const;

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/gu, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/gu, " ");
}

function isBoundary(character: string | undefined): boolean {
  return character === undefined || /[\s\-_/.@]/u.test(character);
}

/** Fuzzy matcher matching the external design reference ranking behavior. */
export function fuzzyScore(query: string, text: string): number | null {
  const needle = normalizeText(query);
  if (!needle) return 0;
  const haystack = normalizeText(text);
  if (!haystack) return null;

  const direct = haystack.indexOf(needle);
  if (direct !== -1) {
    const atWordStart = direct === 0 || isBoundary(haystack[direct - 1]);
    return (
      1000 -
      direct * 2 +
      (atWordStart ? 200 : 0) +
      (direct === 0 ? 150 : 0) -
      haystack.length * 0.1
    );
  }

  let score = 0;
  let position = 0;
  let previousMatch = -2;
  let firstMatch = -1;
  for (const character of needle) {
    if (character === " ") continue;
    const index = haystack.indexOf(character, position);
    if (index === -1) return null;
    if (firstMatch === -1) firstMatch = index;
    if (index === previousMatch + 1) score += 12;
    if (index === 0 || isBoundary(haystack[index - 1])) score += 18;
    score -= Math.min(index - position, 12);
    previousMatch = index;
    position = index + 1;
  }
  const span = previousMatch - firstMatch + 1;
  if (span > needle.replaceAll(" ", "").length * 3 + 2) return null;
  return score - haystack.length * 0.1;
}

export function scoreItem(
  query: string,
  label: string,
  keywords = ""
): number | null {
  const labelScore = fuzzyScore(query, label);
  const keywordScore =
    keywords && normalizeText(keywords).includes(normalizeText(query))
      ? fuzzyScore(query, keywords)
      : null;
  if (labelScore === null && keywordScore === null) return null;
  return Math.max(
    labelScore === null ? -Infinity : labelScore + 40,
    keywordScore ?? -Infinity
  );
}

const commandByName = new Map<string, CommandSpec>();
for (const command of TERMINAL_COMMANDS) {
  commandByName.set(command.name, command);
  for (const alias of command.aliases ?? []) commandByName.set(alias, command);
}

export function normalizeTerminalInput(raw: string): string {
  return raw
    .replace(/^\s*>\s*/u, "")
    .trim()
    .replace(/\s+/gu, " ");
}

export function hasTerminalPrefix(raw: string): boolean {
  return /^\s*>/u.test(raw);
}

export function matchTerminalCommand(raw: string): string | null {
  const input = normalizeTerminalInput(raw);
  if (!input) return null;
  const [head = ""] = input.split(" ");
  return commandByName.get(head.toLowerCase())?.name ?? null;
}

function fold(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/gu, "")
    .toLowerCase()
    .trim();
}

export function resolvePage(target: string): TerminalPage | null {
  const wanted = fold(target).replace(/\/+$/u, "") || "/";
  return (
    TERMINAL_PAGES.find(
      (page) =>
        page.name === wanted.replace(/^\//u, "") ||
        fold(page.label) === wanted ||
        page.path === wanted ||
        page.aliases.some((alias) => fold(alias) === wanted)
    ) ?? null
  );
}

type OpenTarget =
  | { kind: "page"; page: TerminalPage }
  | { kind: "project"; slug: string; title: string; summary: string }
  | { kind: "link"; label: string; href: string };

export function resolveOpenTarget(
  target: string,
  context: TerminalContext
): OpenTarget | null {
  if (!fold(target)) return null;
  const page = resolvePage(target);
  if (page) return { kind: "page", page };
  const wanted = fold(target)
    .replace(/^\/?work\//u, "")
    .replace(/\/+$/u, "");
  if (!wanted) return null;

  const projects = context.projects.filter(
    (project) => project.slug && project.title.trim()
  );
  const exactProject = projects.find(
    (project) => fold(project.slug) === wanted || fold(project.title) === wanted
  );
  if (exactProject) return { kind: "project", ...exactProject };

  const links = context.links.filter((link) => link.href.trim());
  const exactLink = links.find(
    (link) =>
      fold(link.label) === wanted ||
      fold(link.platform) === wanted ||
      fold(link.id) === wanted
  );
  if (exactLink)
    return { kind: "link", label: exactLink.label, href: exactLink.href };

  const projectPrefix = projects.filter(
    (project) =>
      fold(project.slug).startsWith(wanted) ||
      fold(project.title).startsWith(wanted)
  );
  if (projectPrefix.length === 1 && projectPrefix[0]) {
    return { kind: "project", ...projectPrefix[0] };
  }
  const linkPrefix = links.filter(
    (link) =>
      fold(link.label).startsWith(wanted) ||
      fold(link.platform).startsWith(wanted)
  );
  if (projectPrefix.length === 0 && linkPrefix.length === 1 && linkPrefix[0]) {
    return {
      kind: "link",
      label: linkPrefix[0].label,
      href: linkPrefix[0].href,
    };
  }
  return null;
}

export function buildTerminalContext(
  data: ChromeData,
  appearance: {
    theme: TerminalThemeMode;
    accent: string;
    accents: readonly { id: string; label: string }[];
  },
  locale: Locale = "en"
): TerminalContext {
  const isBn = locale === "bn";
  const overrides = data.bilingualOverrides;
  const messages = getMessages(locale);

  return {
    name: data.identity.fullName,
    handle: data.identity.handle,
    title: pickLocalizedText(
      locale,
      data.identity.title,
      overrides?.identityTitleBn || (isBn ? messages.hero.defaultTitle : null)
    ),
    location: pickLocalizedText(
      locale,
      data.identity.location,
      overrides?.identityLocationBn || (isBn ? "ঢাকা, বাংলাদেশ" : null)
    ),
    timeZone: "Asia/Dhaka",
    philosophy: pickLocalizedText(
      locale,
      data.identity.philosophy,
      overrides?.identityPhilosophyBn
    ),
    statusLabel: pickLocalizedText(
      locale,
      data.identity.statusLabel,
      overrides?.identityStatusBn || (isBn ? messages.hero.defaultStatus : null)
    ),
    email: data.contact.email,
    projects: data.projects.map((p) => ({
      slug: p.slug,
      title: pickLocalizedText(locale, p.title, p.titleBn),
      summary: pickLocalizedText(locale, p.tagline, p.taglineBn),
    })),
    capabilities: data.capabilities.map((c) => ({
      name: pickLocalizedText(locale, c.name, c.nameBn),
      tier: c.tier,
      category: pickLocalizedText(locale, c.category, c.categoryBn),
    })),
    nowEntries: data.nowEntries.map((entry) => ({
      bucket: entry.bucket,
      title: pickLocalizedText(locale, entry.title, entry.titleBn),
      detail: pickLocalizedText(locale, entry.detail, entry.detailBn),
    })),
    links: data.profileLinks.map((l, idx) => ({
      id: `link-${idx}`,
      label: pickLocalizedText(locale, l.label, l.labelBn),
      handle: l.handle,
      platform: l.category,
      href: l.url,
    })),
    theme: appearance.theme,
    accent: appearance.accent,
    accents: appearance.accents,
    date: new Date(0),
    visitorOffsetMinutes: 0,
  };
}

export function withCurrentClock(context: TerminalContext): TerminalContext {
  const now = new Date();
  return {
    ...context,
    date: now,
    visitorOffsetMinutes: -now.getTimezoneOffset(),
  };
}

const out = (text: string): TerminalLine => ({ kind: "out", text });
const muted = (text: string): TerminalLine => ({ kind: "muted", text });
const error = (text: string): TerminalLine => ({ kind: "error", text });
const accent = (text: string): TerminalLine => ({ kind: "accent", text });

function zoneOffsetMinutes(timeZone: string, date: Date): number | null {
  try {
    const part = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "shortOffset",
    })
      .formatToParts(date)
      .find((item) => item.type === "timeZoneName")?.value;
    if (!part) return null;
    if (part === "GMT" || part === "UTC") return 0;
    const match = /([+-])(\d{1,2})(?::(\d{2}))?/u.exec(part);
    if (!match) return null;
    const minutes = Number(match[2]) * 60 + Number(match[3] ?? 0);
    return match[1] === "-" ? -minutes : minutes;
  } catch {
    return null;
  }
}

function formatOffset(minutes: number): string {
  const sign = minutes < 0 ? "-" : "+";
  const absolute = Math.abs(minutes);
  const hours = Math.floor(absolute / 60);
  const rest = absolute % 60;
  return `UTC${sign}${hours}${rest ? `:${String(rest).padStart(2, "0")}` : ""}`;
}

function formatGap(minutes: number, locale: Locale = "en"): string {
  const absolute = Math.abs(minutes);
  const hours = Math.floor(absolute / 60);
  const rest = absolute % 60;
  if (locale === "bn") {
    const text = rest ? `${hours} ঘণ্টা ${rest} মিনিট` : `${hours} ঘণ্টা`;
    return minutes > 0 ? `আপনার সময়ের চেয়ে ${text} এগিয়ে` : `আপনার সময়ের চেয়ে ${text} পিছিয়ে`;
  }
  const text = rest ? `${hours}h ${rest}m` : `${hours}h`;
  return minutes > 0 ? `${text} ahead of you` : `${text} behind you`;
}

function timeLines(context: TerminalContext, locale: Locale = "en"): TerminalLine[] {
  const city =
    locale === "bn"
      ? "ঢাকা"
      : context.location.split(",")[0]?.trim() || context.timeZone;
  let clock: string;
  try {
    clock = new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", {
      timeZone: context.timeZone,
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(context.date);
  } catch {
    return [
      {
        kind: "error",
        text: locale === "bn" ? "সময় পাওয়া যায়নি।" : "Clock unavailable.",
      },
    ];
  }
  const offset = zoneOffsetMinutes(context.timeZone, context.date);
  const lines: TerminalLine[] = [
    out(
      locale === "bn"
        ? `${city} · ${clock}${offset === null ? "" : ` (${formatOffset(offset)})`}`
        : `${clock} in ${city}${offset === null ? "" : ` (${formatOffset(offset)})`}`
    ),
  ];
  if (offset !== null) {
    const gap = offset - context.visitorOffsetMinutes;
    lines.push(
      muted(
        locale === "bn"
          ? gap === 0
            ? "আপনার স্থানীয় সময় অঞ্চলের সাথে মিলে যায়।"
            : `${formatGap(gap, "bn")}।`
          : gap === 0
            ? "Same time zone as you."
            : `That is ${formatGap(gap, "en")}.`
      )
    );
  }
  return lines;
}

const THEME_ALIASES: Record<string, TerminalThemeMode> = {
  light: "light",
  day: "light",
  dark: "dark",
  night: "dark",
  system: "auto",
  auto: "auto",
};

const TIER_BN_LABELS: Record<string, string> = {
  CORE_STACK: "মূল স্ট্যাক",
  PROJECT_EXPERIENCE: "প্রজেক্ট অভিজ্ঞতা",
  CURRENTLY_EXPLORING: "বর্তমান অন্বেষণ",
};

const BUCKET_BN_LABELS: Record<string, string> = {
  building: "নির্মাণাধীন",
  exploring: "অন্বেষণ",
  growing: "বিকাশ",
};

export function runTerminalCommand(
  raw: string,
  context: TerminalContext,
  locale: Locale = "en"
): TerminalResult {
  const isBn = locale === "bn";
  const messages = getMessages(locale);
  const input = normalizeTerminalInput(raw);
  if (!input) return { lines: [] };
  const [head = "", ...rest] = input.split(" ");
  const argument = rest.join(" ");
  const command = commandByName.get(head.toLowerCase())?.name;

  switch (command) {
    case "help":
      return {
        lines: [
          ...TERMINAL_COMMANDS.filter((c) => !c.hidden).map((c) => ({
            kind: "out" as const,
            text: c.usage,
            description:
              messages.terminal.commands[
                c.name as keyof typeof messages.terminal.commands
              ] ?? c.description,
          })),
          muted(
            isBn
              ? "ইনপুটের বাইরে xray টাইপ করলে আউটলাইন মোড দেখা যাবে।"
              : "Type xray anywhere outside an input to toggle outline mode."
          ),
        ],
      };

    case "whoami":
      return {
        lines: [
          accent(`${context.name} (${context.handle})`),
          out(`${context.title} · ${context.location}`),
          muted(context.philosophy),
        ],
      };

    case "stack": {
      const tiers = ["CORE_STACK", "PROJECT_EXPERIENCE", "CURRENTLY_EXPLORING"];
      return {
        lines: tiers.map((tier) => {
          const names = context.capabilities
            .filter((c) => c.tier === tier)
            .map((c) => c.name);
          return {
            kind: "out" as const,
            text: isBn
              ? (TIER_BN_LABELS[tier] ?? tier.toLowerCase().replaceAll("_", " "))
              : tier.toLowerCase().replaceAll("_", " "),
            description: names.join(", ") || "—",
          };
        }),
      };
    }

    case "now":
      if (!context.nowEntries.length) {
        return { lines: [out(context.statusLabel)] };
      }
      return {
        lines: context.nowEntries.map((entry) => ({
          kind: "out" as const,
          text: isBn
            ? (BUCKET_BN_LABELS[entry.bucket.toLowerCase()] ?? entry.bucket)
            : entry.bucket.toLowerCase(),
          description: `${entry.title} — ${entry.detail}`,
        })),
      };

    case "ls": {
      const target = fold(argument).replace(/\/+$/u, "");
      if (!target || target === "~" || target === "/" || target === ".") {
        return {
          lines: [
            out(
              TERMINAL_PAGES.filter((p) => p.name !== "home")
                .map((p) => `${p.name}/`)
                .join("  ")
            ),
            muted(isBn ? "চেষ্টা করুন: ls work" : "Try: ls work"),
          ],
        };
      }
      if (target === "work" || target === "projects") {
        return {
          lines: [
            ...context.projects.map((project) => ({
              kind: "out" as const,
              text: project.slug,
              description: project.summary || project.title,
            })),
            muted(
              `${isBn ? "চেষ্টা করুন" : "Try"}: open ${context.projects[0]?.slug ?? "fly-with-safety"}`
            ),
          ],
        };
      }
      if (target === "links" || target === "profiles") {
        return {
          lines: context.links.map((link) => ({
            kind: "out" as const,
            text: link.label,
            description: link.handle || link.href,
          })),
        };
      }
      return {
        lines: [
          error(
            isBn
              ? `ls: ${argument}: পাওয়া যায়নি। ls, ls work অথবা ls links চালিয়ে দেখুন।`
              : `ls: ${argument}: No such directory. Try ls, ls work, or ls links.`
          ),
        ],
      };
    }

    case "open": {
      if (!argument) {
        return { lines: [error(messages.terminal.openWhatPrompt)] };
      }
      const target = resolveOpenTarget(argument, context);
      if (!target) {
        return {
          lines: [
            error(
              isBn
                ? `${argument} নামে কিছু পাওয়া যায়নি। ls work চালান।`
                : `Nothing called ${argument}. Try ls work.`
            ),
          ],
        };
      }
      if (target.kind === "page") {
        return {
          lines: [muted(`${messages.terminal.openingPrefix} ${target.page.path} …`)],
          effect: { type: "navigate", path: target.page.path },
        };
      }
      if (target.kind === "project") {
        return {
          lines: [
            out(target.summary),
            muted(`${messages.terminal.openingPrefix} /work/${target.slug} …`),
          ],
          effect: { type: "navigate", path: `/work/${target.slug}` },
        };
      }
      if (/^mailto:/iu.test(target.href)) {
        return {
          lines: [
            muted(
              isBn
                ? `${target.label}-এর ইমেইল অ্যাপ খোলা হচ্ছে …`
                : `Opening mail client for ${target.label} …`
            ),
          ],
          effect: { type: "external", href: target.href },
        };
      }
      return {
        lines: [
          muted(
            isBn
              ? `নতুন ট্যাবে ${target.label} খোলা হচ্ছে …`
              : `Opening ${target.label} in a new tab …`
          ),
        ],
        effect: { type: "external", href: target.href },
      };
    }

    case "theme": {
      if (!argument) {
        return {
          lines: [
            out(`${messages.chrome.themeLabel}: ${context.theme}`),
            muted(
              isBn
                ? "চেষ্টা করুন: theme light, theme dark, theme auto"
                : "Try: theme light, theme dark, theme auto"
            ),
          ],
        };
      }
      const mode = THEME_ALIASES[fold(argument)];
      if (!mode) {
        return {
          lines: [
            error(
              isBn
                ? `theme: ${argument} সঠিক নয়। light, dark অথবা auto ব্যবহার করুন।`
                : `theme: unknown mode ${argument}. Use light, dark, or auto.`
            ),
          ],
        };
      }
      return {
        lines: [
          out(
            isBn ? `থিম পরিবর্তন করা হয়েছে: ${mode}।` : `Theme set to ${mode}.`
          ),
        ],
        effect: { type: "theme", mode },
      };
    }

    case "accent": {
      const names = context.accents.map((o) =>
        o.id === context.accent ? `${fold(o.label)}*` : fold(o.label)
      );
      if (!argument) {
        return {
          lines: [
            out(names.join("  ")),
            muted(isBn ? "চেষ্টা করুন: accent sky" : "Try: accent sky"),
          ],
        };
      }
      const wanted = fold(argument);
      const option = context.accents.find(
        (item) => fold(item.id) === wanted || fold(item.label) === wanted
      );
      if (!option) {
        return {
          lines: [
            error(
              isBn
                ? `accent: ${argument} রঙ পাওয়া যায়নি।`
                : `accent: unknown color ${argument}.`
            ),
            muted(names.join("  ")),
          ],
        };
      }
      return {
        lines: [
          out(
            isBn
              ? `অ্যাকসেন্ট রঙ পরিবর্তন: ${option.label}।`
              : `Accent set to ${option.label}.`
          ),
        ],
        effect: { type: "accent", id: option.id },
      };
    }

    case "time":
      return { lines: timeLines(context, locale) };

    case "email":
      return {
        lines: [
          out(context.email),
          muted(
            isBn ? "ক্লিপবোর্ডে কপি করা হচ্ছে …" : "Copying to your clipboard …"
          ),
        ],
        effect: { type: "copy", text: context.email },
      };

    case "clear":
      return { lines: [], effect: { type: "clear" } };

    case "exit":
      return { lines: [], effect: { type: "exit" } };

    case "xray":
      return {
        lines: [
          muted(
            isBn
              ? "এক্স-রে মোড পরিবর্তন হচ্ছে। বন্ধ করতে Esc চাপুন।"
              : "Toggling x-ray. Press Esc on the page to turn it off."
          ),
        ],
        effect: { type: "xray" },
      };

    case "sudo":
      return {
        lines: [
          error(
            isBn
              ? "অনুমতি নেই। এই শেল শুধুমাত্র পঠনযোগ্য।"
              : "Permission denied. This shell is read-only."
          ),
        ],
      };

    default: {
      return {
        lines: [
          error(`${messages.terminal.commandNotFound} ${head}`),
          muted(messages.terminal.typeHelpHint),
        ],
      };
    }
  }
}

export function completeTerminalInput(
  raw: string,
  context: TerminalContext
): string | null {
  const prefix = hasTerminalPrefix(raw) ? "> " : "";
  const input = raw.replace(/^\s*>\s*/u, "").replace(/^\s+/u, "");
  const spaceIndex = input.indexOf(" ");
  if (spaceIndex === -1) {
    const head = input.toLowerCase();
    if (!head) return null;
    const matches = TERMINAL_COMMANDS.filter(
      (c) => !c.hidden && c.name.startsWith(head)
    );
    if (matches.length !== 1 || !matches[0]) return null;
    const needsArg = ["open", "ls", "theme", "accent"].includes(
      matches[0].name
    );
    if (matches[0].name === head && !needsArg) return null;
    return `${prefix}${matches[0].name}${needsArg ? " " : ""}`;
  }
  const head = input.slice(0, spaceIndex).toLowerCase();
  const argument = fold(input.slice(spaceIndex + 1));
  const command = commandByName.get(head)?.name;
  let pool: string[] = [];
  if (command === "open") {
    pool = [
      ...TERMINAL_PAGES.map((p) => p.name),
      ...context.projects.map((p) => p.slug).filter(Boolean),
    ];
  } else if (command === "ls") {
    pool = ["work", "links"];
  } else if (command === "theme") {
    pool = ["light", "dark", "auto"];
  } else if (command === "accent") {
    pool = context.accents.map((o) => fold(o.label));
  }
  const matches = pool.filter(
    (item) => item.startsWith(argument) && item !== argument
  );
  if (matches.length === 0) return null;
  let shared = matches[0] ?? "";
  for (const item of matches) {
    while (!item.startsWith(shared)) shared = shared.slice(0, -1);
  }
  if (shared.length <= argument.length) return null;
  return `${prefix}${input.slice(0, spaceIndex)} ${shared}`;
}
