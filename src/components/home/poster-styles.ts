/*
 * Shared CSS rules for the 3-plane SVG project posters. Emitted once via
 * React 19 hoisted <style href="sifat-work-posters" precedence="default"> so
 * all posters share one copy and follow every theme & accent token dynamically.
 */
export const posterStyles = String.raw`
[data-poster] {
  --wp-ink-1: color-mix(in srgb, var(--theme-ink) 5%, transparent);
  --wp-ink-2: color-mix(in srgb, var(--theme-ink) 10%, transparent);
  --wp-ink-3: color-mix(in srgb, var(--theme-ink) 18%, transparent);
  --wp-ink-4: color-mix(in srgb, var(--theme-ink) 34%, transparent);
  --wp-accent-1: color-mix(in srgb, var(--theme-accent) 12%, transparent);
  --wp-accent-2: color-mix(in srgb, var(--theme-accent) 24%, transparent);
  --wp-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --wp-soft: cubic-bezier(0.65, 0, 0.35, 1);
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background-color: color-mix(in srgb, var(--theme-ink) 2.5%, var(--theme-surface-solid));
  background-image:
    radial-gradient(var(--wp-glow-size, 70%) 80% at var(--wp-glow-x, 82%) var(--wp-glow-y, 8%), color-mix(in srgb, var(--theme-accent) 13%, transparent), transparent 70%),
    radial-gradient(circle at 1px 1px, color-mix(in srgb, var(--theme-ink) 9%, transparent) 1px, transparent 1.2px);
  background-size: 100% 100%, 18px 18px;
  background-position: 0 0, 9px 9px;
  box-shadow: inset 0 0 0 1px var(--theme-line);
}
html[data-theme-resolved="dark"] [data-poster],
html.dark [data-poster] {
  background-color: color-mix(in srgb, var(--theme-ink) 3.5%, var(--theme-surface-solid));
}
[data-poster][data-stage-tone="obsidian"] {
  background-color: #0b0d12;
  background-image:
    radial-gradient(68% 82% at var(--wp-glow-x, 50%) var(--wp-glow-y, 38%), color-mix(in srgb, var(--theme-accent) 20%, transparent), transparent 72%),
    radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.08) 1px, transparent 1.2px);
}
[data-poster] {
  --wp-sep: 5px;
  --wp-sep-open: 26px;
  perspective: 1100px;
}
[data-poster][data-depth="hero"] {
  --wp-sep: 10px;
  --wp-sep-open: 44px;
  perspective: 1500px;
}
[data-poster] [data-poster-stage] {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  transform: rotateX(var(--wp-rx, 0deg)) rotateY(var(--wp-ry, 0deg));
  transition: transform 800ms var(--wp-ease), scale 700ms var(--wp-ease);
}
[data-poster][data-tilt] [data-poster-stage] {
  transition-duration: 240ms, 700ms;
}
[data-poster] [data-plane] {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
  transform: translateZ(calc(var(--wp-z) * var(--wp-sep)));
  transition: transform 800ms var(--wp-ease);
}
[data-poster] [data-plane="back"] { --wp-z: -1; }
[data-poster] [data-plane="mid"] { --wp-z: 0; }
[data-poster] [data-plane="front"] { --wp-z: 1; }
[data-poster][data-depth="flat"] [data-poster-stage],
[data-poster][data-depth="flat"] [data-plane] {
  transform: none;
}
[data-poster][data-tilt]:not([data-depth="flat"]) {
  --wp-sep: var(--wp-sep-open);
}

[data-poster] [data-poster-light] {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(55% 75% at var(--wp-lx, 50%) var(--wp-ly, 0%), color-mix(in srgb, #fff 55%, transparent), transparent 70%);
  mix-blend-mode: soft-light;
  transition: opacity 600ms var(--wp-ease);
}
html[data-theme-resolved="dark"] [data-poster] [data-poster-light],
html.dark [data-poster] [data-poster-light] {
  background: radial-gradient(55% 75% at var(--wp-lx, 50%) var(--wp-ly, 0%), color-mix(in srgb, #fff 16%, transparent), transparent 70%);
  mix-blend-mode: screen;
}
[data-poster][data-tilt] [data-poster-light] {
  opacity: 1;
}
[data-poster][data-depth="flat"] [data-poster-light] {
  display: none;
}
.wp-o, .wp-ping, .wp-sway, .wp-spin, .wp-spin-rev, .wp-confirm {
  transform-box: fill-box;
  transform-origin: center;
}
.wp-stream {
  transform-box: fill-box;
  transform-origin: left center;
}
[data-poster] text {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.wp-surface { fill: var(--theme-surface-solid); stroke: var(--theme-line-strong); stroke-width: 1; }
.wp-raised { fill: color-mix(in srgb, var(--theme-ink) 3%, var(--theme-surface-solid)); stroke: var(--theme-line-strong); stroke-width: 1; }
.wp-stage-card { fill: rgba(18, 22, 30, 0.92); stroke: rgba(255, 255, 255, 0.16); stroke-width: 1; }
.wp-paper { fill: var(--theme-paper); }
.wp-k1 { fill: var(--wp-ink-1); }
.wp-k2 { fill: var(--wp-ink-2); }
.wp-k3 { fill: var(--wp-ink-3); }
.wp-k4 { fill: var(--wp-ink-4); }
.wp-k5 { fill: color-mix(in srgb, var(--theme-ink) 62%, transparent); }
.wp-ink { fill: var(--theme-ink); }
.wp-muted { fill: var(--theme-muted); }
.wp-a { fill: var(--theme-accent); }
.wp-a1 { fill: var(--wp-accent-1); }
.wp-a2 { fill: var(--wp-accent-2); }
.wp-at { fill: var(--theme-accent-text); }
.wp-on-a { fill: var(--theme-accent-foreground); }
.wp-signal { fill: var(--theme-signal); }
.wp-success { fill: var(--theme-success); }
.wp-ln { fill: none; stroke: var(--theme-line-strong); stroke-width: 1; }
.wp-ln2 { fill: none; stroke: var(--wp-ink-3); stroke-width: 1.5; }
.wp-ln3 { fill: none; stroke: var(--wp-ink-2); }
.wp-as { fill: none; stroke: var(--theme-accent-line); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.wp-as-soft { fill: none; stroke: color-mix(in srgb, var(--theme-accent-line) 28%, transparent); stroke-linecap: round; }
.wp-on-a-s { fill: none; stroke: var(--theme-accent-foreground); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.wp-dash { stroke-dasharray: 3 5; }
.wp-road { fill: none; stroke: var(--wp-ink-1); stroke-linecap: round; }
.wp-drop { filter: drop-shadow(0 1px 1.5px var(--theme-shadow-soft)) drop-shadow(0 10px 22px var(--theme-shadow)); }
.wp-drop-lg { filter: drop-shadow(0 2px 3px var(--theme-shadow-soft)) drop-shadow(0 18px 34px var(--theme-shadow-strong)); }
.wp-glow { opacity: 0.55; transition: opacity 600ms var(--wp-ease); }

@media (hover: hover) and (pointer: fine) {
  [data-poster-host]:hover [data-poster] [data-poster-stage] { scale: 1.03; }
  [data-poster-host]:hover [data-poster]:not([data-depth="flat"]) { --wp-sep: var(--wp-sep-open); }
  [data-poster-host]:hover [data-poster] .wp-glow { opacity: 1; }
}
[data-poster-host]:has(:focus-visible) [data-poster]:not([data-tilt]):not([data-depth="flat"]) {
  --wp-sep: var(--wp-sep-open);
  --wp-rx: 5deg;
  --wp-ry: -8deg;
  --wp-lx: 25%;
  --wp-ly: 10%;
}
[data-poster-host]:has(:focus-visible) [data-poster] [data-poster-light] { opacity: 1; }
[data-poster-host]:focus-within [data-poster] .wp-glow { opacity: 1; }

@media (prefers-reduced-motion: no-preference) {
  .wp-run { stroke-dasharray: 12 120; animation: wp-run var(--wp-d, 3.6s) var(--wp-soft) infinite; }
  .wp-march { animation: wp-march 1.6s linear infinite; }
  .wp-ping { animation: wp-ping 2.6s var(--wp-ease) infinite; }
  .wp-bob { animation: wp-bob 4.8s var(--wp-soft) infinite; }
  .wp-sway { animation: wp-sway 7s var(--wp-soft) infinite; }
  .wp-pulse { animation: wp-pulse 2.8s var(--wp-soft) infinite; }
  .wp-spin { animation: wp-spin 22s linear infinite; }
  .wp-spin-rev { animation: wp-spin 30s linear infinite reverse; }
  .wp-stream { animation: wp-stream 6.4s var(--wp-ease) calc(var(--i, 0) * 0.16s) infinite backwards; }
  .wp-confirm { animation: wp-confirm 5.6s var(--wp-ease) infinite; }
  .wp-packet { animation: wp-packet 2.1s var(--wp-soft) infinite; }

  .wp-h { animation-play-state: paused; }
  @media (hover: hover) and (pointer: fine) {
    [data-poster-host]:hover .wp-h { animation-play-state: running; }
  }
  [data-poster-host]:focus-within .wp-h { animation-play-state: running; }
}

[data-poster][data-paused] *,
[data-poster][data-paused] *::before,
[data-poster][data-paused] *::after {
  animation-play-state: paused !important;
}

@media (prefers-reduced-motion: reduce) {
  [data-poster] *,
  [data-poster] *::before,
  [data-poster] *::after {
    animation: none !important;
  }
  [data-poster] [data-poster-stage],
  [data-poster] [data-plane] { transition: none; transform: none !important; }
  [data-poster-host]:hover [data-poster] [data-poster-stage] { scale: none; }
  [data-poster] [data-poster-light] { display: none; }
}

@keyframes wp-run {
  from { stroke-dashoffset: 12; }
  to { stroke-dashoffset: -100; }
}
@keyframes wp-march {
  to { stroke-dashoffset: -16; }
}
@keyframes wp-ping {
  0% { scale: 1; opacity: 0.7; }
  70%, 100% { scale: 2.35; opacity: 0; }
}
@keyframes wp-bob {
  0%, 100% { translate: 0 0; }
  50% { translate: 0 -6px; }
}
@keyframes wp-sway {
  0%, 100% { rotate: 0deg; translate: 0 0; }
  50% { rotate: 1.4deg; translate: 0 -4px; }
}
@keyframes wp-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.38; }
}
@keyframes wp-spin {
  to { rotate: 360deg; }
}
@keyframes wp-stream {
  0% { scale: 0 1; opacity: 0; }
  12%, 82% { scale: 1 1; opacity: 1; }
  90%, 100% { scale: 1 1; opacity: 0; }
}
@keyframes wp-confirm {
  0%, 24% { opacity: 0.4; scale: 0.86; }
  40%, 88% { opacity: 1; scale: 1; }
  96%, 100% { opacity: 0.4; scale: 0.92; }
}
@keyframes wp-packet {
  0% { translate: 0 0; opacity: 0; }
  16% { opacity: 1; }
  84% { opacity: 1; }
  100% { translate: var(--wp-dx, 42px) var(--wp-dy, 0px); opacity: 0; }
}
`;
