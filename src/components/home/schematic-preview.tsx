"use client";

import { useId, useRef, type CSSProperties, type ReactNode } from "react";
import { useOffscreenPause } from "@/components/ui/portfolio-primitives";
import type { PreviewVariant } from "@/lib/project-meta";
import { cn } from "@/lib/utils";
import { posterStyles } from "./poster-styles";
import { useDepthTilt } from "./use-depth-tilt";

export const POSTER_WIDTH = 480;
export const POSTER_HEIGHT = 300;

interface PosterLayers {
  back: ReactNode;
  mid: ReactNode;
  front: ReactNode;
}

const PLANES = ["back", "mid", "front"] as const;

type Vars = CSSProperties & Record<`--${string}`, string | number>;

function hashString(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function Bar({
  x,
  y,
  w,
  h = 6,
  className = "wp-k2",
  style,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  className?: string;
  style?: Vars;
}) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={h / 2}
      className={className}
      style={style}
    />
  );
}

function TrafficLights({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={3.5} className="wp-k3" />
      <circle cx={x + 12} cy={y} r={3.5} className="wp-k2" />
      <circle cx={x + 24} cy={y} r={3.5} className="wp-k2" />
    </g>
  );
}

function Glow({
  uid,
  cx,
  cy,
  r,
}: {
  uid: string;
  cx: number;
  cy: number;
  r: number;
}) {
  const id = `${uid}-glow`;
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop
            offset="0%"
            style={{ stopColor: "var(--theme-accent)", stopOpacity: 0.28 }}
          />
          <stop
            offset="100%"
            style={{ stopColor: "var(--theme-accent)", stopOpacity: 0 }}
          />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} className="wp-glow" />
    </>
  );
}

/* 1. booking — Fly With Safety (multi-step itinerary, 4-tier RBAC, TOTP, SSLCommerz) */
function BookingArt(uid: string): PosterLayers {
  return {
    back: (
      <>
        <Glow uid={uid} cx={332} cy={104} r={148} />
        <path
          d="M-12 224 C 95 162, 232 198, 492 78"
          className="wp-as-soft"
          strokeWidth={1.6}
        />
        <path
          d="M36 220 C 144 134, 286 116, 424 72"
          className="wp-as wp-march"
          strokeWidth={1.8}
          strokeDasharray="2 7"
        />
        <path
          d="M110 46 Q 248 92 418 228"
          className="wp-road"
          strokeWidth={6}
        />
      </>
    ),
    mid: (
      <>
        <g className="wp-drop-lg">
          <rect
            x={42}
            y={24}
            width={396}
            height={224}
            rx={16}
            className="wp-raised"
          />
        </g>
        <line x1={42} y1={54} x2={438} y2={54} className="wp-ln" />
        <TrafficLights x={60} y={39} />
        <rect x={246} y={30} width={174} height={18} rx={9} className="wp-a1" />
        <text
          x={333}
          y={41.6}
          fontSize={7.5}
          fontWeight={600}
          letterSpacing={0.5}
          textAnchor="middle"
          className="wp-at"
        >
          4-TIER RBAC · TOTP MFA
        </text>
        {/* Route summary bar */}
        <rect x={60} y={68} width={360} height={38} rx={10} className="wp-k1" />
        <text x={74} y={84} fontSize={8.5} fontWeight={600} className="wp-ink">
          DAC ⇄ DXB
        </text>
        <text x={74} y={96} fontSize={7} className="wp-muted">
          BOOKING ENGINE · SERVER-VERIFIED STATE
        </text>
        <rect x={338} y={77} width={70} height={20} rx={10} className="wp-a2" />
        <text
          x={373}
          y={89.5}
          fontSize={7.5}
          fontWeight={600}
          textAnchor="middle"
          className="wp-at"
        >
          CONFIRMED
        </text>
        {/* Step ledger rows */}
        <Bar x={60} y={120} w={184} h={8} className="wp-k3" />
        <Bar x={60} y={136} w={152} h={6} className="wp-k2" />
        <Bar
          x={60}
          y={150}
          w={168}
          h={6}
          className="wp-a wp-stream wp-h"
          style={{ "--i": 0 }}
        />
        <Bar x={60} y={170} w={132} h={6} className="wp-k2" />
        <Bar
          x={60}
          y={184}
          w={146}
          h={6}
          className="wp-a2 wp-stream wp-h"
          style={{ "--i": 1 }}
        />
        {/* Gateway status footer */}
        <rect x={60} y={208} width={186} height={24} rx={8} className="wp-surface" />
        <circle cx={75} cy={220} r={3.5} className="wp-success wp-pulse" />
        <text x={85} y={222.5} fontSize={7.2} className="wp-ink">
          SSLCOMMERZ WEBHOOK OK
        </text>
      </>
    ),
    front: (
      <>
        <g className="wp-bob wp-drop-lg">
          <rect
            x={268}
            y={132}
            width={186}
            height={128}
            rx={14}
            className="wp-surface"
          />
          <line
            x1={284}
            y1={174}
            x2={438}
            y2={174}
            className="wp-ln"
            strokeDasharray="3 4"
          />
          <circle cx={294} cy={153} r={11} className="wp-a" />
          <path d="M289 153 l3.5 3.5 l6 -6.5" className="wp-on-a-s" />
          <text x={314} y={151} fontSize={8} fontWeight={600} className="wp-ink">
            TICKET ISSUED
          </text>
          <text x={314} y={162} fontSize={7} className="wp-at">
            ZERO-CLS CHECKOUT
          </text>
          <Bar x={284} y={188} w={94} h={7} className="wp-k3" />
          <Bar x={284} y={202} w={122} h={5.5} className="wp-k2" />
          <Bar x={284} y={214} w={82} h={5.5} className="wp-k2" />
          <rect x={284} y={230} width={154} height={16} rx={8} className="wp-a1" />
          <text
            x={361}
            y={240.5}
            fontSize={7.2}
            fontWeight={600}
            textAnchor="middle"
            className="wp-at"
          >
            OAUTH + TOTP SIGNED
          </text>
        </g>
      </>
    ),
  };
}

/* 2. sneaker3d — Anticyber (60fps R3F sneaker stage, 4 colorways EX-01..EX-04) */
function Sneaker3dArt(uid: string): PosterLayers {
  const glowId = `${uid}-stage-glow`;
  const editions = [
    { label: "EX-01", x: 102, active: true, dot: "var(--theme-accent)" },
    { label: "EX-02", x: 184, active: false, dot: "#b993f5" },
    { label: "EX-03", x: 266, active: false, dot: "#f59e0b" },
    { label: "EX-04", x: 348, active: false, dot: "#34d399" },
  ];

  return {
    back: (
      <>
        <defs>
          <radialGradient id={glowId}>
            <stop
              offset="0%"
              style={{ stopColor: "var(--theme-accent)", stopOpacity: 0.34 }}
            />
            <stop
              offset="100%"
              style={{ stopColor: "var(--theme-accent)", stopOpacity: 0 }}
            />
          </radialGradient>
        </defs>
        <circle cx={240} cy={138} r={146} fill={`url(#${glowId})`} className="wp-glow" />
        {/* Orbit stage rings */}
        <ellipse
          cx={240}
          cy={186}
          rx={164}
          ry={34}
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth={1}
        />
        <ellipse
          cx={240}
          cy={186}
          rx={122}
          ry={24}
          fill="none"
          stroke="var(--theme-accent-line)"
          strokeOpacity={0.35}
          strokeDasharray="4 6"
          className="wp-march"
        />
        <g transform="translate(240 132)" opacity={0.36}>
          <circle
            r={78}
            fill="none"
            stroke="rgba(255,255,255,0.2)"
            strokeDasharray="3 10"
            className="wp-spin"
          />
          <circle
            r={94}
            fill="none"
            stroke="var(--theme-accent-line)"
            strokeOpacity={0.45}
            strokeDasharray="2 16"
            className="wp-spin-rev"
          />
        </g>
      </>
    ),
    mid: (
      <>
        {/* HUD Header pills */}
        <rect
          x={28}
          y={22}
          width={126}
          height={22}
          rx={11}
          fill="rgba(255,255,255,0.08)"
          stroke="rgba(255,255,255,0.18)"
        />
        <circle cx={42} cy={33} r={3.5} fill="#4cd387" className="wp-pulse" />
        <text x={52} y={35.8} fontSize={7.8} fontWeight={600} fill="#f5f5f7">
          60 FPS · 360° ORBIT
        </text>

        <rect
          x={328}
          y={22}
          width={124}
          height={22}
          rx={11}
          fill="rgba(255,255,255,0.08)"
          stroke="rgba(255,255,255,0.18)"
        />
        <text
          x={390}
          y={35.8}
          fontSize={7.5}
          fontWeight={600}
          textAnchor="middle"
          fill="var(--theme-accent)"
        >
          DRACO · WEBP GLB
        </text>

        {/* Architectural geometric sneaker silhouette */}
        <g className="wp-sway wp-drop-lg" transform="translate(114 78)">
          {/* Ground reflection oval */}
          <ellipse cx={126} cy={102} rx={104} ry={10} fill="rgba(0,0,0,0.55)" />
          {/* Midsole sculpting */}
          <path
            d="M18 82 C 44 92, 134 94, 232 82 C 242 78, 240 66, 224 64 L 18 68 C 12 69, 10 79, 18 82 Z"
            fill="#1f2530"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth={1.2}
          />
          {/* Upper aero shell */}
          <path
            d="M28 68 L 42 26 C 48 16, 62 20, 74 34 C 92 48, 126 30, 152 38 C 176 46, 204 54, 228 64 L 28 68 Z"
            fill="rgba(255,255,255,0.12)"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth={1.3}
          />
          {/* Exosole dynamic vector vein */}
          <path
            d="M46 66 C 78 52, 124 44, 178 58 C 194 62, 212 64, 224 64"
            fill="none"
            stroke="var(--theme-accent)"
            strokeWidth={3}
            strokeLinecap="round"
          />
          <path
            d="M72 42 L 88 54 M 90 38 L 106 50 M 108 36 L 122 48"
            stroke="rgba(255,255,255,0.68)"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </g>
      </>
    ),
    front: (
      <>
        <g className="wp-drop-lg">
          <rect
            x={58}
            y={222}
            width={364}
            height={52}
            rx={16}
            className="wp-stage-card"
          />
          <text
            x={76}
            y={241}
            fontSize={7.2}
            letterSpacing={0.8}
            fill="rgba(255,255,255,0.58)"
          >
            EDITIONS
          </text>
          {editions.map((ed) => (
            <g key={ed.label}>
              <rect
                x={ed.x}
                y={248}
                width={74}
                height={18}
                rx={9}
                fill={ed.active ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.05)"}
                stroke={ed.active ? "var(--theme-accent)" : "rgba(255,255,255,0.14)"}
                strokeWidth={1}
              />
              <circle cx={ed.x + 12} cy={257} r={3.5} fill={ed.dot} />
              <text
                x={ed.x + 22}
                y={259.8}
                fontSize={7.2}
                fontWeight={600}
                fill="#f5f5f7"
              >
                {ed.label}
              </text>
            </g>
          ))}
        </g>
      </>
    ),
  };
}

/* 3. agency — DeSitudio Agency (web engineering studio, component systems, WebGL UI) */
function AgencyArt(uid: string): PosterLayers {
  return {
    back: (
      <>
        <Glow uid={uid} cx={160} cy={112} r={148} />
        <path
          d="M-8 90 H 488 M-8 156 H 488 M-8 222 H 488"
          className="wp-ln"
          strokeOpacity={0.35}
          strokeDasharray="3 7"
        />
        <path
          d="M52 246 Q 210 198 418 76"
          pathLength={100}
          className="wp-as wp-run wp-h"
          style={{ "--wp-d": "3.2s" } as Vars}
        />
      </>
    ),
    mid: (
      <>
        <g className="wp-drop-lg">
          <rect
            x={38}
            y={24}
            width={404}
            height={226}
            rx={16}
            className="wp-raised"
          />
        </g>
        <line x1={38} y1={54} x2={442} y2={54} className="wp-ln" />
        <TrafficLights x={56} y={39} />
        <rect x={294} y={30} width={130} height={18} rx={9} className="wp-a1" />
        <text
          x={359}
          y={41.6}
          fontSize={7.5}
          fontWeight={600}
          textAnchor="middle"
          className="wp-at"
        >
          DESITUDIO · SYSTEM
        </text>
        {/* Modular 3-card design grid */}
        <rect x={58} y={70} width={116} height={74} rx={10} className="wp-surface" />
        <Bar x={70} y={84} w={68} h={9} className="wp-a" />
        <Bar x={70} y={100} w={84} h={6} className="wp-k2" />
        <Bar x={70} y={112} w={58} h={6} className="wp-k2" />
        <rect x={70} y={125} width={44} height={10} rx={5} className="wp-a1" />

        <rect x={184} y={70} width={116} height={74} rx={10} className="wp-surface" />
        <circle cx={204} cy={92} r={9} className="wp-a2" />
        <Bar x={220} y={86} w={62} h={7} className="wp-k3" />
        <Bar x={220} y={97} w={42} h={5} className="wp-k2" />
        <path
          d="M196 130 Q 222 112 246 122 T 286 108"
          className="wp-as"
          strokeWidth={1.8}
        />

        <rect x={310} y={70} width={114} height={74} rx={10} className="wp-k1" />
        <Bar x={324} y={84} w={48} h={6} className="wp-k3" />
        <Bar x={324} y={96} w={82} h={6} className="wp-k2" />
        <Bar x={324} y={108} w={70} h={6} className="wp-k2" />

        {/* Bottom release pipeline bars */}
        <rect x={58} y={158} width={220} height={74} rx={10} className="wp-k1" />
        <text x={72} y={176} fontSize={7.5} fontWeight={600} className="wp-ink">
          CLIENT DELIVERY PIPELINE
        </text>
        <Bar
          x={72}
          y={188}
          w={164}
          h={6}
          className="wp-a wp-stream"
          style={{ "--i": 0 }}
        />
        <Bar
          x={72}
          y={201}
          w={136}
          h={6}
          className="wp-k3 wp-stream"
          style={{ "--i": 1 }}
        />
        <Bar
          x={72}
          y={214}
          w={178}
          h={6}
          className="wp-a2 wp-stream"
          style={{ "--i": 2 }}
        />
      </>
    ),
    front: (
      <>
        <g className="wp-bob wp-drop-lg">
          <rect
            x={286}
            y={152}
            width={172}
            height={108}
            rx={14}
            className="wp-surface"
          />
          <circle cx={304} cy={173} r={4} className="wp-success wp-pulse" />
          <text x={315} y={175.8} fontSize={8} fontWeight={600} className="wp-ink">
            CLIENT RELEASE
          </text>
          <path
            d="M302 224 L 328 208 L 354 214 L 386 194 L 418 198 L 442 184"
            className="wp-as"
            strokeWidth={2}
          />
          <rect x={302} y={232} width={140} height={16} rx={8} className="wp-a1" />
          <text
            x={372}
            y={242.5}
            fontSize={7.2}
            fontWeight={600}
            textAnchor="middle"
            className="wp-at"
          >
            FULL-STACK · 3D CRAFT
          </text>
        </g>
      </>
    ),
  };
}

/* 4. marketplace — SoloBids (freelance marketplace, ranked bids & milestone escrow) */
function MarketplaceArt(uid: string): PosterLayers {
  return {
    back: (
      <>
        <Glow uid={uid} cx={240} cy={136} r={154} />
        <path
          d="M52 104 C 148 104, 180 156, 290 156"
          pathLength={100}
          className="wp-as wp-run"
          style={{ "--wp-d": "3.4s" } as Vars}
        />
        <path
          d="M52 172 C 148 172, 196 196, 290 196"
          className="wp-as-soft"
          strokeWidth={1.5}
        />
      </>
    ),
    mid: (
      <>
        <g className="wp-drop-lg">
          <rect
            x={42}
            y={24}
            width={396}
            height={226}
            rx={16}
            className="wp-raised"
          />
        </g>
        <line x1={42} y1={54} x2={438} y2={54} className="wp-ln" />
        <TrafficLights x={60} y={39} />
        <rect x={286} y={30} width={134} height={18} rx={9} className="wp-a1" />
        <text
          x={353}
          y={41.6}
          fontSize={7.5}
          fontWeight={600}
          textAnchor="middle"
          className="wp-at"
        >
          ESCROW · BIDS STREAM
        </text>
        {/* Client Brief pane */}
        <rect x={58} y={68} width={154} height={164} rx={10} className="wp-surface" />
        <text x={72} y={86} fontSize={7.5} fontWeight={600} className="wp-at">
          PROJECT BRIEF
        </text>
        <Bar x={72} y={96} w={116} h={9} className="wp-k3" />
        <Bar x={72} y={112} w={92} h={6} className="wp-k2" />
        <Bar x={72} y={124} w={106} h={6} className="wp-k2" />
        <text x={72} y={152} fontSize={7} className="wp-muted">
          MILESTONES (3)
        </text>
        <Bar x={72} y={162} w={122} h={6} className="wp-a" />
        <Bar x={72} y={176} w={122} h={6} className="wp-a2" />
        <Bar x={72} y={190} w={122} h={6} className="wp-k2" />
        {/* Proposal cards */}
        <rect x={224} y={68} width={196} height={42} rx={10} className="wp-k1" />
        <circle cx={244} cy={89} r={9} className="wp-a2" />
        <Bar x={262} y={82} w={92} h={7} className="wp-k4" />
        <Bar x={262} y={94} w={62} h={5.5} className="wp-k2" />

        <rect x={224} y={118} width={196} height={42} rx={10} className="wp-k1" />
        <circle cx={244} cy={139} r={9} className="wp-k2" />
        <Bar x={262} y={132} w={84} h={7} className="wp-k3" />
        <Bar x={262} y={144} w={54} h={5.5} className="wp-k2" />
      </>
    ),
    front: (
      <>
        <g className="wp-bob wp-drop-lg">
          <rect
            x={276}
            y={156}
            width={178}
            height={104}
            rx={14}
            className="wp-surface"
          />
          <circle cx={298} cy={178} r={10} className="wp-a wp-confirm" />
          <path d="M294 178 l3 3 l5 -5.5" className="wp-on-a-s" />
          <text x={315} y={176} fontSize={7.8} fontWeight={600} className="wp-ink">
            PROPOSAL AWARDED
          </text>
          <text x={315} y={187} fontSize={6.8} className="wp-muted">
            MILESTONE ESCROW LOCKED
          </text>
          <Bar x={290} y={202} w={146} h={7} className="wp-k2" />
          <rect x={290} y={222} width={146} height={22} rx={11} className="wp-a1" />
          <text
            x={363}
            y={235.5}
            fontSize={7.4}
            fontWeight={600}
            textAnchor="middle"
            className="wp-at"
          >
            RELEASED UPON VERIFY
          </text>
        </g>
      </>
    ),
  };
}

/* 5. bidding — Real-Estate Bidding SaaS (multi-tenant isolation, live property auction) */
function BiddingArt(uid: string): PosterLayers {
  return {
    back: (
      <>
        <Glow uid={uid} cx={334} cy={154} r={146} />
        <rect
          x={22}
          y={18}
          width={142}
          height={92}
          rx={10}
          className="wp-ln"
          strokeOpacity={0.35}
          strokeDasharray="3 5"
        />
        <rect
          x={314}
          y={18}
          width={142}
          height={92}
          rx={10}
          className="wp-ln"
          strokeOpacity={0.35}
          strokeDasharray="3 5"
        />
        <path
          d="M84 188 L 198 156 L 306 168 L 418 110"
          pathLength={100}
          className="wp-as wp-run wp-h"
          style={{ "--wp-d": "2.9s" } as Vars}
        />
      </>
    ),
    mid: (
      <>
        <g className="wp-drop-lg">
          <rect
            x={42}
            y={26}
            width={396}
            height={222}
            rx={16}
            className="wp-raised"
          />
        </g>
        <line x1={42} y1={56} x2={438} y2={56} className="wp-ln" />
        <TrafficLights x={60} y={41} />
        <rect x={264} y={32} width={156} height={18} rx={9} className="wp-a1" />
        <text
          x={342}
          y={43.6}
          fontSize={7.3}
          fontWeight={600}
          textAnchor="middle"
          className="wp-at"
        >
          MULTI-TENANT AUCTION
        </text>
        {/* Property wireframe silhouette card */}
        <rect x={60} y={70} width={166} height={158} rx={10} className="wp-surface" />
        <g transform="translate(86 86)">
          <rect x={0} y={24} width={44} height={62} rx={4} className="wp-k2" />
          <rect x={36} y={6} width={52} height={80} rx={4} className="wp-k3" />
          <rect x={76} y={34} width={36} height={52} rx={4} className="wp-k2" />
          <rect x={46} y={18} width={10} height={10} rx={2} className="wp-a2" />
          <rect x={62} y={18} width={10} height={10} rx={2} className="wp-a2" />
          <rect x={46} y={36} width={10} height={10} rx={2} className="wp-a" />
          <rect x={62} y={36} width={10} height={10} rx={2} className="wp-a2" />
        </g>
        <Bar x={76} y={188} w={92} h={7} className="wp-k3" />
        <Bar x={76} y={202} w={122} h={5.5} className="wp-k2" />
        {/* Bid stream ladder */}
        <text x={242} y={84} fontSize={7.5} fontWeight={600} className="wp-ink">
          TENANT-ISOLATED BIDS
        </text>
        <Bar
          x={242}
          y={96}
          w={172}
          h={8}
          className="wp-a wp-stream"
          style={{ "--i": 0 }}
        />
        <Bar
          x={242}
          y={114}
          w={144}
          h={8}
          className="wp-a2 wp-stream"
          style={{ "--i": 1 }}
        />
        <Bar
          x={242}
          y={132}
          w={118}
          h={8}
          className="wp-k2 wp-stream"
          style={{ "--i": 2 }}
        />
      </>
    ),
    front: (
      <>
        <g className="wp-bob wp-drop-lg">
          <rect
            x={284}
            y={152}
            width={168}
            height={108}
            rx={14}
            className="wp-surface"
          />
          <circle cx={304} cy={173} r={7} className="wp-as-soft wp-ping" />
          <circle cx={304} cy={173} r={4} className="wp-a" />
          <text x={316} y={175.8} fontSize={7.8} fontWeight={600} className="wp-ink">
            LIVE BID LOCK
          </text>
          <path
            d="M300 222 H 324 V 210 H 352 V 198 H 380 V 188 H 434"
            className="wp-as"
            strokeWidth={2}
          />
          <rect x={300} y={232} width={136} height={16} rx={8} className="wp-a1" />
          <text
            x={368}
            y={242.5}
            fontSize={7.2}
            fontWeight={600}
            textAnchor="middle"
            className="wp-at"
          >
            PRIVATE SAAS ARCHITECTURE
          </text>
        </g>
      </>
    ),
  };
}

function getPosterLayers(variant: PreviewVariant, uid: string): PosterLayers {
  switch (variant) {
    case "booking":
      return BookingArt(uid);
    case "sneaker3d":
      return Sneaker3dArt(uid);
    case "agency":
      return AgencyArt(uid);
    case "marketplace":
      return MarketplaceArt(uid);
    case "bidding":
      return BiddingArt(uid);
  }
}

export function SchematicPreview({
  variant,
  className,
  depth = "card",
  seedKey,
}: {
  variant: PreviewVariant;
  className?: string;
  depth?: "card" | "hero" | "flat";
  seedKey?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = `wp${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  useOffscreenPause(ref, true);
  useDepthTilt(ref, depth !== "flat");

  const seed = hashString(`${variant}:${seedKey ?? variant}`);
  const style = {
    "--wp-glow-x": `${24 + (seed % 52)}%`,
    "--wp-glow-y": `${(seed >>> 8) % 24}%`,
  } as CSSProperties;

  const layers = getPosterLayers(variant, uid);

  return (
    <div
      ref={ref}
      data-slot="project-poster"
      data-poster={variant}
      data-depth={depth}
      data-stage-tone={variant === "sneaker3d" ? "obsidian" : undefined}
      aria-hidden="true"
      className={cn("aspect-[16/10] w-full", className)}
      style={style}
    >
      <style href="sifat-work-posters" precedence="default">
        {posterStyles}
      </style>
      <div data-poster-stage="">
        {PLANES.map((plane) => (
          <svg
            key={plane}
            data-plane={plane}
            viewBox={`0 0 ${POSTER_WIDTH} ${POSTER_HEIGHT}`}
            preserveAspectRatio="xMidYMid meet"
            focusable="false"
            role="presentation"
          >
            {layers[plane]}
          </svg>
        ))}
      </div>
      <div data-poster-light="" />
    </div>
  );
}
