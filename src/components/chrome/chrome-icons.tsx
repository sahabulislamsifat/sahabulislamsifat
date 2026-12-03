"use client";

import * as React from "react";
import type { SVGProps } from "react";
import Image from "next/image";
import { isOptimizableImageSrc } from "@/lib/image-src";
import { cn } from "@/lib/utils";

/** Stroke icons matching the external design reference 20px grid, 1.5px stroke, round caps. */
function Icon({ className, children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className={cn(
        "size-5 shrink-0 fill-none stroke-current stroke-[1.5] [stroke-linecap:round] [stroke-linejoin:round]",
        className
      )}
      {...props}
    >
      {children}
    </svg>
  );
}

const TECH_BRAND_ALIASES: Record<string, string> = {
  cloudflare: "cloudflare",
  cloudflarer2: "cloudflare",
  next: "nextjs",
  nextjs: "nextjs",
  typescript: "typescript",
  react: "react",
  tailwind: "tailwind",
  tailwindcss: "tailwind",
  node: "nodejs",
  nodejs: "nodejs",
  express: "express",
  expressjs: "express",
  prisma: "prisma",
  postgres: "postgresql",
  postgresql: "postgresql",
  mongodb: "mongodb",
  three: "threejs",
  threejs: "threejs",
  gsap: "gsap",
  framermotion: "framer-motion",
  motion: "framer-motion",
  vercel: "vercel",
  netlify: "netlify",
  authjs: "authjs",
  googledrive: "google-drive",
  github: "github",
  linkedin: "linkedin",
  facebook: "facebook",
};

export function TechBrandIcon({
  name,
  size = 18,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const normalized = name.toLowerCase().replace(/[^a-z0-9]+/g, "");
  const brand = TECH_BRAND_ALIASES[normalized] ?? "generic";
  let glyph: React.ReactNode;

  switch (brand) {
    case "cloudflare":
      glyph = (
        <>
          <path d="M4.1 15.8h14.5c1.5 0 2.4-1.8 1.3-2.8l-1.5-1.4a4.6 4.6 0 0 0-7.9-2.1 5.5 5.5 0 0 0-10.2 1.7A2.8 2.8 0 0 0 4.1 15.8Z" fill="currentColor" />
          <path d="M5.2 18.4h11.7" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
        </>
      );
      break;
    case "nextjs":
      glyph = (
        <>
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.7" />
          <path d="M7.3 16.5V7.7l9.4 9M16.7 7.5v5.1" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
        </>
      );
      break;
    case "typescript":
      glyph = (
        <>
          <path d="M3 3h18v18H3z" fill="#3178c6" />
          <path d="M6.2 9.2h7.1v1.9h-2.5v6.1H8.7v-6.1H6.2zm8.3 5.8c.5.4 1.2.7 2 .7.6 0 1-.2 1-.6s-.3-.6-1.2-.9c-1.6-.5-2.4-1.2-2.4-2.6 0-1.5 1.2-2.5 3-2.5.9 0 1.8.2 2.5.7l-.8 1.7c-.5-.3-1.1-.5-1.7-.5s-.9.2-.9.5.3.5 1.3.8c1.6.5 2.3 1.2 2.3 2.6 0 1.6-1.2 2.6-3.2 2.6-1.1 0-2.2-.3-3-.9z" fill="white" />
        </>
      );
      break;
    case "react":
      glyph = (
        <>
          <circle cx="12" cy="12" r="1.8" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="9.4" ry="3.7" fill="none" stroke="currentColor" strokeWidth="1.25" />
          <ellipse cx="12" cy="12" rx="9.4" ry="3.7" fill="none" stroke="currentColor" strokeWidth="1.25" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9.4" ry="3.7" fill="none" stroke="currentColor" strokeWidth="1.25" transform="rotate(120 12 12)" />
        </>
      );
      break;
    case "tailwind":
      glyph = <path d="M12 5.2c-3.2 0-5.2 1.6-6.1 4.8 1.2-1.6 2.6-2.2 4.2-1.8 1 .2 1.7 1 2.5 1.8 1.2 1.2 2.5 2.5 5.2 2.5 3.2 0 5.2-1.6 6.1-4.8-1.2 1.6-2.6 2.2-4.2 1.8-1-.2-1.7-1-2.5-1.8-1.2-1.2-2.5-2.5-5.2-2.5Zm-6.1 7c-3.2 0-5.2 1.6-6.1 4.8 1.2-1.6 2.6-2.2 4.2-1.8 1 .2 1.7 1 2.5 1.8 1.2 1.2 2.5 2.5 5.2 2.5 3.2 0 5.2-1.6 6.1-4.8-1.2 1.6-2.6 2.2-4.2 1.8-1-.2-1.7-1-2.5-1.8-1.2-1.2-2.5-2.5-5.2-2.5Z" fill="currentColor" transform="translate(1 -1) scale(.92)" />;
      break;
    case "nodejs":
      glyph = <><path d="m12 2.6 8.1 4.7v9.4L12 21.4l-8.1-4.7V7.3z" fill="none" stroke="#539e43" strokeLinejoin="round" strokeWidth="1.7" /><path d="M9 16V8l6 8V8" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" /></>;
      break;
    case "express":
      glyph = <><path d="M3.2 7h17.6M3.2 12h13.4M3.2 17h17.6" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" /><path d="M18.5 10.3 21 12l-2.5 1.7" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" /></>;
      break;
    case "prisma":
      glyph = <><path d="m8.4 2.7 10 2.2 2.2 14.5-7.4 2-9.8-3.2z" fill="currentColor" opacity=".28" /><path d="m8.4 2.7 10 2.2 2.2 14.5-7.4 2-9.8-3.2z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.5" /><path d="m8.4 2.7 4.8 18.7" fill="none" stroke="currentColor" strokeWidth="1.5" /></>;
      break;
    case "postgresql":
      glyph = <><path d="M5.4 5.2c1.4-2.1 4.3-2.2 6.5-1.2 2.1-1 5.1-.7 6.5 1.3 1.5 2.1 1.3 5.3.3 7.7-.7 1.8-2 2.9-3.6 3.3l-.7 3.1-2.6-.2-.4-3.3-1.4-.4-.5 3.2-2.5-.4.2-4.2C3.6 12.2 3.3 8.4 5.4 5.2Z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.45" /><circle cx="8.6" cy="8.8" r=".65" fill="currentColor" /><circle cx="15.8" cy="8.8" r=".65" fill="currentColor" /></>;
      break;
    case "mongodb":
      glyph = <><path d="M12 2.3c2.4 3.7 5.5 6.8 5.2 11.4-.2 3.4-2.1 6.2-5.2 8-3.1-1.8-5-4.6-5.2-8C6.5 9.1 9.6 6 12 2.3Z" fill="#47a248" /><path d="M12 6v13" stroke="white" strokeLinecap="round" strokeWidth="1.25" /></>;
      break;
    case "threejs":
      glyph = <><path d="M12 2.8 21 18H3z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.7" /><text x="12" y="15.2" fill="currentColor" fontSize="7" fontWeight="700" textAnchor="middle">3</text></>;
      break;
    case "gsap":
      glyph = <><path d="M3 5h18v14H3z" fill="#88ce02" /><text x="12" y="14.5" fill="#101010" fontSize="6.4" fontWeight="800" textAnchor="middle">GSAP</text></>;
      break;
    case "framer-motion":
      glyph = <><path d="M4 4h16v8H4l8 8v-8H4z" fill="currentColor" /><path d="M4 4h8v8L4 4Z" fill="currentColor" opacity=".45" /></>;
      break;
    case "vercel":
      glyph = <path d="M12 3 22 20H2z" fill="currentColor" />;
      break;
    case "netlify":
      glyph = <><path d="m12 2.7 3 3-3 3-3-3zM5.7 9l3 3-3 3-3-3zM18.3 9l3 3-3 3-3-3zM12 15.3l3 3-3 3-3-3z" fill="currentColor" /><path d="m8 8 8 8M16 8l-8 8" stroke="currentColor" strokeWidth="1.5" /></>;
      break;
    case "authjs":
      glyph = <><circle cx="9" cy="9" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="m12.8 12.8 7 7m-3.2-3.2 2.2-2.2m-4.5-.2 2.2-2.2" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" /></>;
      break;
    case "google-drive":
      glyph = <><path d="m8 3 4-1 9 16-2 4H6l-3-4z" fill="#34a853" /><path d="m8 3 4-1 4 7-4 7H3l-1-2z" fill="#4285f4" /><path d="M3 16h13l4 6H6z" fill="#fbbc04" /></>;
      break;
    case "github":
      glyph = <><path d="M12 2.6a9.4 9.4 0 0 0-3 18.3c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.7.4-1.1.6-1.4-2.2-.2-4.5-1.1-4.5-4.7 0-1 .4-1.9 1-2.6-.1-.2-.4-1.2.1-2.5 0 0 .8-.3 2.6 1a9 9 0 0 1 4.8 0c1.8-1.3 2.6-1 2.6-1 .5 1.3.2 2.3.1 2.5.6.7 1 1.6 1 2.6 0 3.6-2.3 4.5-4.5 4.7.4.3.7.9.7 1.8v2.7c0 .3.2.6.7.5A9.4 9.4 0 0 0 12 2.6Z" fill="currentColor" /></>;
      break;
    case "linkedin":
      glyph = <><path d="M3 3h18v18H3z" fill="#0a66c2" /><path d="M7.1 9.4v7.8M7.1 6.7v.1M11 17.2v-7.8m0 3.4c.3-2.5 5.9-3 5.9 1.1v3.3" fill="none" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" /></>;
      break;
    case "facebook":
      glyph = <><path d="M3 3h18v18H3z" fill="#0866ff" /><path d="M13.6 21v-7.1H16l.4-2.8h-2.8V9.3c0-.8.2-1.4 1.4-1.4h1.5V5.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v1.8H8v2.8h2.3V21z" fill="white" /></>;
      break;
    default:
      glyph = <><rect x="3" y="3" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M7 12h10M12 7v10" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" /></>;
  }

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={cn("shrink-0", className)}
    >
      {glyph}
    </svg>
  );
}

export function HomeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="M3.75 8.6 10 3.5l6.25 5.1V16a.75.75 0 0 1-.75.75h-3.25v-4.5h-4.5v4.5H4.5a.75.75 0 0 1-.75-.75Z" />
    </Icon>
  );
}

export function WorkIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <rect x="2.75" y="5.75" width="14.5" height="10.5" rx="2.25" />
      <path d="M7.25 5.75V4.5c0-.69.56-1.25 1.25-1.25h3c.69 0 1.25.56 1.25 1.25v1.25M2.75 10.25h14.5" />
    </Icon>
  );
}

export function StoryIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="M10 5.25c-1.6-1.15-3.7-1.5-6.25-1.25v11.5c2.55-.25 4.65.1 6.25 1.25 1.6-1.15 3.7-1.5 6.25-1.25V4c-2.55-.25-4.65.1-6.25 1.25ZM10 5.25v11.5" />
    </Icon>
  );
}

export function ResumeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="M5.25 2.75h6.5l3 3v11.5H5.25Z" />
      <path d="M11.5 2.75V6h3.25M7.75 9.75h4.5M7.75 12.75h4.5" />
    </Icon>
  );
}

export function LinksIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="M8.6 11.4a3.1 3.1 0 0 0 4.4 0l2.5-2.5a3.1 3.1 0 0 0-4.4-4.4l-.9.9" />
      <path d="M11.4 8.6a3.1 3.1 0 0 0-4.4 0l-2.5 2.5a3.1 3.1 0 0 0 4.4 4.4l.9-.9" />
    </Icon>
  );
}

export function NotesIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <circle cx="10" cy="10" r="7.25" />
      <path d="m12.75 7.25-1.6 3.9-3.9 1.6 1.6-3.9Z" />
    </Icon>
  );
}

export function NowIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <circle cx="10" cy="10" r="7.25" />
      <path d="M10 6.25v4l2.75 1.75" />
    </Icon>
  );
}

export function SearchIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <circle cx="9" cy="9" r="5.25" />
      <path d="m13 13 3.75 3.75" />
    </Icon>
  );
}

export function TerminalIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <rect x="2.75" y="3.75" width="14.5" height="12.5" rx="3" />
      <path d="m6.25 8 2.25 2-2.25 2M10.75 12.25h3" />
    </Icon>
  );
}

export function ProjectIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="m10 2.75 6.5 3.75v7L10 17.25 3.5 13.5v-7Z" />
      <path d="m3.75 6.6 6.25 3.6 6.25-3.6M10 10.2v7" />
    </Icon>
  );
}

export function ExternalIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="M7.25 4.75h-1.5a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h7.5a2 2 0 0 0 2-2v-1.5M10.75 3.75h5.5v5.5M16 4 9.5 10.5" />
    </Icon>
  );
}

export function WhatsAppIcon({
  className = "size-4",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12.04 2a9.8 9.8 0 0 0-8.35 14.94L2.4 22l5.2-1.36A9.8 9.8 0 1 0 12.04 2Zm0 17.8a8 8 0 0 1-4.08-1.12l-.3-.18-3.08.8.82-3-.2-.31a8 8 0 1 1 6.84 3.81Zm4.4-5.97c-.24-.12-1.42-.7-1.64-.78-.22-.08-.38-.12-.54.12-.16.23-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.95-1.2-.72-.64-1.2-1.42-1.34-1.66-.14-.23-.02-.36.1-.48.1-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.46-.4-.4-.54-.4h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.68 2.56 4.06 3.6.56.24 1 .38 1.34.48.56.18 1.08.16 1.48.1.46-.06 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z" />
    </svg>
  );
}

export function MailIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <rect x="2.75" y="4.25" width="14.5" height="11.5" rx="2.25" />
      <path d="m3.5 5.5 6.5 5 6.5-5" />
    </Icon>
  );
}

export function CopyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <rect x="6.75" y="6.75" width="10" height="10" rx="2.25" />
      <path d="M13.25 6.75V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6.25a2 2 0 0 0 2 2h1.75" />
    </Icon>
  );
}

export function CheckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="m4.5 10.4 3.6 3.35 7.4-7.75" />
    </Icon>
  );
}

export function ArrowRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="M4 10h12M11.5 5.5 16 10l-4.5 4.5" />
    </Icon>
  );
}

export function ReturnIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="M15.75 4.75v4.5a2.5 2.5 0 0 1-2.5 2.5H4.5M8 8.25l-3.5 3.5 3.5 3.5" />
    </Icon>
  );
}

export function ThemeModeGlyph({
  mode,
  className,
}: {
  mode: "light" | "dark" | "auto";
  className?: string;
}) {
  const iconClassName = cn(
    "size-4 fill-none stroke-current stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round]",
    className
  );
  if (mode === "light") {
    return (
      <svg className={iconClassName} viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="3.25" />
        <path d="M10 1.75v2M10 16.25v2M1.75 10h2M16.25 10h2M4.17 4.17l1.42 1.42M14.41 14.41l1.42 1.42M15.83 4.17l-1.42 1.42M5.59 14.41l-1.42 1.42" />
      </svg>
    );
  }
  if (mode === "dark") {
    return (
      <svg className={iconClassName} viewBox="0 0 20 20" aria-hidden="true">
        <path d="M16.75 12.44A7 7 0 0 1 7.56 3.25a7 7 0 1 0 9.19 9.19Z" />
      </svg>
    );
  }
  return (
    <svg className={iconClassName} viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="7.25" />
      <path d="M10 2.75v14.5" />
      <path
        d="M10 2.75a7.25 7.25 0 0 1 0 14.5Z"
        className="fill-current stroke-none"
      />
    </svg>
  );
}

/** Edge-to-edge architectural SI monogram / portrait frame used across public navigation and hero. */
export function Monogram({
  monogram = "SI",
  avatarUrl,
  alt = "Sahabul Islam Sifat",
  showDot = false,
  circular = false,
  className,
}: {
  monogram?: string;
  avatarUrl?: string | null;
  alt?: string;
  showDot?: boolean;
  circular?: boolean;
  className?: string;
}) {
  const [failedUrl, setFailedUrl] = React.useState<string | null>(null);
  const showImage = Boolean(avatarUrl && failedUrl !== avatarUrl);
  const optimizeImage = showImage && isOptimizableImageSrc(avatarUrl);
  const avatarRadius = circular ? "rounded-full" : "rounded-xs";
  const avatarBackground = showImage ? "bg-transparent" : "bg-foreground";

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative grid size-8 shrink-0 place-items-center overflow-hidden text-[11px] font-semibold tracking-[0.02em] text-background",
        avatarBackground,
        avatarRadius,
        className
      )}
    >
      {showImage ? (
        optimizeImage ? (
          <Image
            src={avatarUrl!}
            alt={alt}
            fill
            sizes="56px"
            quality={75}
            onError={() => setFailedUrl(avatarUrl ?? null)}
            className={cn(avatarRadius, "bg-transparent object-cover object-top")}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarUrl!}
            alt={alt}
            onError={() => setFailedUrl(avatarUrl ?? null)}
            className={cn("size-full", avatarRadius, "bg-transparent object-cover object-top")}
          />
        )
      ) : (
        monogram
      )}
      {showDot ? (
        <span className="absolute right-0.5 bottom-0.5 size-2 rounded-full bg-primary motion-safe:animate-pulse" />
      ) : null}
    </span>
  );
}
