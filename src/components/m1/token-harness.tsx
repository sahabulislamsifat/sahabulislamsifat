"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Check,
  Command,
  Layers,
  Monitor,
  Moon,
  Palette,
  SlidersHorizontal,
  Sun,
} from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  SPRING_PHYSICS,
  slideUpRevealVariants,
  staggerContainerVariants,
} from "@/lib/motion";
import { ACCENT_OPTIONS, type ThemeMode } from "@/lib/theme";
import { cn } from "@/lib/utils";

const THEME_MODE_OPTIONS: ReadonlyArray<{
  mode: ThemeMode;
  label: string;
  Icon: typeof Sun;
}> = [
  { mode: "light", label: "Light", Icon: Sun },
  { mode: "dark", label: "Dark", Icon: Moon },
  { mode: "auto", label: "Auto", Icon: Monitor },
];

const SURFACE_SAMPLES = [
  {
    token: "--bg-canvas",
    label: "Canvas",
    className: "bg-canvas border border-border-subtle",
  },
  {
    token: "--bg-subtle",
    label: "Subtle",
    className: "bg-subtle border border-border-subtle",
  },
  {
    token: "--bg-surface",
    label: "Surface",
    className: "bg-surface border border-border-strong shadow-card",
  },
  {
    token: "--bg-surface-hover",
    label: "Surface Hover",
    className: "bg-surface-hover border border-border-strong",
  },
] as const;

export function TokenHarness() {
  const { themeMode, resolvedTheme, accent, setThemeMode, setAccent } =
    useTheme();
  const [sampleName, setSampleName] = React.useState("sahabulislamsifat.web.app");
  const [reducedMotionPreview, setReducedMotionPreview] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);

  const activeAccentMeta =
    ACCENT_OPTIONS.find((item) => item.id === accent) ?? ACCENT_OPTIONS[1];

  return (
    <div className="min-h-screen bg-canvas text-text-primary">
      {/* Floating Pill Navbar Preview (approved rounded-full element #1) */}
      <header className="sticky top-4 z-40 mx-auto max-w-5xl px-4 sm:px-6 no-print">
        <nav
          aria-label="Design token harness navigation"
          className="flex items-center justify-between gap-3 rounded-full border border-border-subtle bg-glass px-3 py-2 shadow-pill backdrop-blur-md"
        >
          <div className="flex items-center gap-3">
            {/* Circular Monogram Avatar (approved rounded-full element #2) */}
            <div
              aria-label="Sahabul Islam Sifat monogram"
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border-strong bg-surface font-mono text-xs font-semibold tracking-tight text-text-primary"
            >
              SI
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium tracking-tight text-text-primary">
                Sahabul Islam Sifat
              </p>
              <p className="truncate font-mono text-[11px] text-text-secondary tabular-nums">
                M1 Foundation · {resolvedTheme} / {accent}
              </p>
            </div>
          </div>

          {/* Status Indicator Pill + Dot (approved rounded-full element #3) */}
          <Badge variant="status" className="font-mono text-[11px]">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-accent"
            />
            <span>Design Tokens Active</span>
          </Badge>
        </nav>
      </header>

      <motion.main
        initial="hidden"
        animate="visible"
        variants={staggerContainerVariants}
        className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 pt-10 pb-20 sm:px-6"
      >
        {/* Hero / Typography Scale Verification */}
        <motion.section
          variants={slideUpRevealVariants}
          className="rounded-sm border border-border-subtle bg-surface p-6 shadow-card sm:p-8"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="font-mono">
                  --radius: 0.25rem
                </Badge>
                <Badge variant="outline" className="font-mono">
                  Geist Sans + Geist Mono
                </Badge>
              </div>
              <h1 className="text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
                Sahabul Islam Sifat
              </h1>
              <p className="text-base leading-relaxed text-text-secondary">
                Milestone M1 design token, corner geometry, theme hydration, and
                motion accessibility verification harness.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-sm border border-border-subtle bg-subtle p-3 font-mono text-xs tabular-nums">
              <div>
                <div className="text-text-muted">Theme</div>
                <div className="mt-0.5 font-medium text-text-primary">
                  {themeMode} ({resolvedTheme})
                </div>
              </div>
              <div>
                <div className="text-text-muted">Accent</div>
                <div className="mt-0.5 font-medium text-accent">
                  {activeAccentMeta.label}
                </div>
              </div>
              <div>
                <div className="text-text-muted">Radius</div>
                <div className="mt-0.5 font-medium text-text-primary">
                  0.25rem
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Theme Mode & 6 Selectable Accents Switcher */}
        <motion.section
          variants={slideUpRevealVariants}
          className="grid gap-6 md:grid-cols-2"
        >
          <div className="rounded-sm border border-border-subtle bg-surface p-5 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="size-4 text-accent" />
                <h2 className="text-sm font-medium text-text-primary">
                  Theme Mode
                </h2>
              </div>
              <span className="font-mono text-xs text-text-muted tabular-nums">
                resolved: {resolvedTheme}
              </span>
            </div>

            <div
              role="group"
              aria-label="Theme mode selector"
              className="grid grid-cols-3 gap-2"
            >
              {THEME_MODE_OPTIONS.map(({ mode, label, Icon }) => {
                const isSelected = themeMode === mode;
                return (
                  <Button
                    key={mode}
                    type="button"
                    variant={isSelected ? "default" : "outline"}
                    onClick={() => setThemeMode(mode)}
                    aria-pressed={isSelected}
                    className="justify-center"
                  >
                    <Icon className="size-3.5" />
                    <span>{label}</span>
                  </Button>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-text-secondary">
              Persists to <code className="font-mono text-text-primary">localStorage</code>{" "}
              and hydrates synchronously in{" "}
              <code className="font-mono text-text-primary">&lt;head&gt;</code>{" "}
              before first paint.
            </p>
          </div>

          <div className="rounded-sm border border-border-subtle bg-surface p-5 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Palette className="size-4 text-accent" />
                <h2 className="text-sm font-medium text-text-primary">
                  Accent Palette (6 Presets)
                </h2>
              </div>
              <span className="font-mono text-xs text-text-muted">
                [data-accent=&quot;{accent}&quot;]
              </span>
            </div>

            <div
              role="group"
              aria-label="Accent color selector"
              className="grid grid-cols-3 gap-2"
            >
              {ACCENT_OPTIONS.map((option) => {
                const isSelected = accent === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setAccent(option.id)}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-sm border px-2.5 py-2 text-left text-xs font-medium transition-colors",
                      isSelected
                        ? "border-accent bg-accent-soft text-text-primary"
                        : "border-border-subtle bg-subtle text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="size-3 shrink-0 rounded-xs border border-black/15"
                        style={{ backgroundColor: option.swatch }}
                      />
                      <span>{option.label}</span>
                    </span>
                    {isSelected && <Check className="size-3.5 text-accent" />}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.section>

        {/* Typography Specimen & Public Surfaces */}
        <motion.section
          variants={slideUpRevealVariants}
          className="grid gap-6 lg:grid-cols-12"
        >
          <div className="rounded-sm border border-border-subtle bg-surface p-5 shadow-card lg:col-span-5">
            <h2 className="mb-4 text-sm font-medium text-text-primary">
              Typography &amp; Tabular Numerals
            </h2>
            <div className="space-y-4">
              <div className="rounded-sm border border-border-subtle bg-subtle p-3.5">
                <p className="font-mono text-[11px] text-text-muted">
                  Display · Geist Sans
                </p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-text-primary">
                  Clear Systems, Quiet Precision
                </p>
              </div>
              <div className="rounded-sm border border-border-subtle bg-subtle p-3.5">
                <p className="font-mono text-[11px] text-text-muted">
                  Body · Geist Sans
                </p>
                <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                  Primary ink maintains crisp contrast on both white light
                  surfaces and deep obsidian dark canvases.
                </p>
              </div>
              <div className="rounded-sm border border-border-subtle bg-subtle p-3.5">
                <p className="font-mono text-[11px] text-text-muted">
                  Monospace · Geist Mono (tabular-nums)
                </p>
                <div className="mt-1.5 grid grid-cols-3 gap-2 font-mono text-sm tabular-nums text-text-primary">
                  <span>320 / 30</span>
                  <span>0.25rem</span>
                  <span>100.0%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-sm border border-border-subtle bg-surface p-5 shadow-card lg:col-span-7">
            <h2 className="mb-4 text-sm font-medium text-text-primary">
              Public Surface Hierarchy (rounded-sm)
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {SURFACE_SAMPLES.map((surface) => (
                <div
                  key={surface.token}
                  className={cn("rounded-sm p-4 transition-colors", surface.className)}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-text-primary">
                      {surface.label}
                    </span>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      rounded-sm
                    </Badge>
                  </div>
                  <p className="mt-2 font-mono text-xs text-text-secondary">
                    {surface.token}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Frosted Control Plane Glass Surface Preview */}
        <motion.section
          variants={slideUpRevealVariants}
          className="rounded-sm border border-border-subtle p-5 shadow-card sm:p-6"
          style={{ backgroundImage: "var(--admin-bg-gradient)" }}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-accent" />
              <h2 className="text-sm font-medium text-text-primary">
                Frosted Control Plane Glass Surface Preview
              </h2>
            </div>
            <Badge variant="status" className="font-mono text-[11px]">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-accent"
              />
              <span>Glass Tokens Verified</span>
            </Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-12">
            <aside
              className="rounded-sm border p-4 backdrop-blur-md md:col-span-4"
              style={{
                backgroundColor: "var(--admin-sidebar-bg)",
                borderColor: "var(--admin-card-border)",
              }}
            >
              <p className="font-mono text-xs text-text-muted">
                --admin-sidebar-bg
              </p>
              <ul className="mt-3 space-y-1.5 text-sm">
                <li className="rounded-sm bg-accent-soft px-2.5 py-1.5 font-medium text-text-primary">
                  Surface Overview
                </li>
                <li className="rounded-sm px-2.5 py-1.5 text-text-secondary">
                  Accent &amp; Theme Tokens
                </li>
                <li className="rounded-sm px-2.5 py-1.5 text-text-secondary">
                  Motion Configuration
                </li>
              </ul>
            </aside>

            <div
              className="rounded-sm border p-4 backdrop-blur-md md:col-span-8"
              style={{
                backgroundColor: "var(--admin-card-bg)",
                borderColor: "var(--admin-card-border)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-xs text-text-muted">
                  --admin-card-bg + --admin-card-border
                </p>
                <span className="font-mono text-xs text-accent tabular-nums">
                  {activeAccentMeta.swatch}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                Control Plane cards inherit translucent frosted surfaces and
                strict 0.25rem corner geometry over the art-directed radial
                backdrop.
              </p>
            </div>
          </div>
        </motion.section>

        {/* Interactive shadcn/ui Primitives & Motion Preview */}
        <motion.section
          variants={slideUpRevealVariants}
          className="rounded-sm border border-border-subtle bg-surface p-5 shadow-card sm:p-6"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Command className="size-4 text-accent" />
              <h2 className="text-sm font-medium text-text-primary">
                shadcn/ui Primitives (Strict rounded-sm)
              </h2>
            </div>
            <span className="font-mono text-xs text-text-muted">
              button · badge · input · tabs · switch · dialog
            </span>
          </div>

          <Tabs defaultValue="controls" className="w-full">
            <TabsList>
              <TabsTrigger value="controls">Controls</TabsTrigger>
              <TabsTrigger value="motion">Spring Motion</TabsTrigger>
            </TabsList>

            <TabsContent value="controls" className="mt-4 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="harness-domain-input"
                    className="block text-xs font-medium text-text-secondary"
                  >
                    Launch Origin Input
                  </label>
                  <Input
                    id="harness-domain-input"
                    value={sampleName}
                    onChange={(event) => setSampleName(event.target.value)}
                    placeholder="https://sahabulislamsifat.web.app"
                  />
                </div>

                <div className="flex items-center justify-between rounded-sm border border-border-subtle bg-subtle px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-medium text-text-primary">
                      Interactive Switch (rounded-sm)
                    </p>
                    <p className="font-mono text-[11px] text-text-muted">
                      state: {reducedMotionPreview ? "checked" : "unchecked"}
                    </p>
                  </div>
                  <Switch
                    aria-label="Toggle sample state"
                    checked={reducedMotionPreview}
                    onCheckedChange={setReducedMotionPreview}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Button type="button">Primary Accent</Button>
                <Button type="button" variant="outline">
                  Outline Surface
                </Button>
                <Button type="button" variant="secondary">
                  Secondary Subtle
                </Button>
                <Button type="button" variant="ghost">
                  Ghost Control
                </Button>

                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <DialogTrigger asChild>
                    <Button type="button" variant="outline">
                      Open Modal Preview
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Modal Surface Preview</DialogTitle>
                      <DialogDescription>
                        Dialog containers enforce 0.25rem (rounded-sm) geometry,
                        semantic border tokens, and active accent focus rings.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="rounded-sm border border-border-subtle bg-subtle p-3 font-mono text-xs text-text-secondary">
                      theme={resolvedTheme} · accent={accent} · radius=0.25rem
                    </div>
                    <DialogFooter showCloseButton>
                      <Button
                        type="button"
                        onClick={() => setDialogOpen(false)}
                      >
                        Confirm
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </TabsContent>

            <TabsContent value="motion" className="mt-4">
              <div className="flex flex-col gap-3 rounded-sm border border-border-subtle bg-subtle p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-text-primary">
                    MotionConfig reducedMotion=&quot;user&quot;
                  </p>
                  <p className="font-mono text-xs text-text-secondary">
                    stiffness: 320 · damping: 30 · mass: 0.8
                  </p>
                </div>
                <motion.div
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={SPRING_PHYSICS}
                  className="inline-flex items-center gap-2 rounded-sm border border-border-strong bg-surface px-3 py-1.5 font-mono text-xs text-text-primary shadow-xs"
                >
                  <span className="size-2 rounded-xs bg-accent" />
                  <span>GPU Spring Tile</span>
                </motion.div>
              </div>
            </TabsContent>
          </Tabs>
        </motion.section>
      </motion.main>
    </div>
  );
}
