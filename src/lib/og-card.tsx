import { ImageResponse } from "next/og";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
} as const;

export function renderPortfolioOgImage({
  eyebrow,
  title,
  subtitle,
  badges,
  monogram = "SI",
  footerLeft = "Sahabul Islam Sifat · AI-First Full-Stack Web, App & Software Developer",
  footerRight = "sahabulislamsifat.me",
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  badges: readonly string[];
  monogram?: string;
  footerLeft?: string;
  footerRight?: string;
}) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#07090d",
          color: "#f4f6fa",
          padding: "56px 64px",
          fontFamily: "sans-serif",
          backgroundImage:
            "radial-gradient(circle at 85% 15%, rgba(14, 165, 233, 0.18), transparent 48%)",
        }}
      >
        {/* Top Brand Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "9999px",
                backgroundColor: "#0f141d",
                border: "1px solid rgba(255, 255, 255, 0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "20px",
                fontWeight: 700,
                color: "#f4f6fa",
              }}
            >
              {monogram}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "16px",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#0ea5e9",
                fontWeight: 600,
              }}
            >
              {eyebrow}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              borderRadius: "9999px",
              border: "1px solid rgba(14, 165, 233, 0.35)",
              backgroundColor: "rgba(14, 165, 233, 0.12)",
              padding: "8px 16px",
              fontSize: "14px",
              color: "#e0f2fe",
            }}
          >
            <div
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "9999px",
                backgroundColor: "#0ea5e9",
              }}
            />
            <div style={{ display: "flex" }}>Portfolio &amp; Architecture</div>
          </div>
        </div>

        {/* Main Hero Content Frame (rounded-sm geometry) */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            borderRadius: "6px",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            backgroundColor: "#0f141d",
            padding: "40px 44px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: title.length > 34 ? "44px" : "52px",
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              color: "#f4f6fa",
            }}
          >
            {title}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "22px",
              lineHeight: 1.45,
              color: "#98a2b3",
              maxWidth: "980px",
            }}
          >
            {subtitle}
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
              marginTop: "8px",
            }}
          >
            {badges.slice(0, 6).map((badge) => (
              <div
                key={badge}
                style={{
                  display: "flex",
                  borderRadius: "4px",
                  border: "1px solid rgba(255, 255, 255, 0.14)",
                  backgroundColor: "#0c1017",
                  padding: "6px 14px",
                  fontSize: "15px",
                  color: "#f4f6fa",
                }}
              >
                {badge}
              </div>
            ))}
          </div>
        </div>

        {/* Footer Metadata */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            borderTop: "1px solid rgba(255, 255, 255, 0.1)",
            paddingTop: "20px",
            fontSize: "18px",
            color: "#98a2b3",
          }}
        >
          <div style={{ display: "flex" }}>{footerLeft}</div>
          <div style={{ display: "flex", color: "#0ea5e9", fontWeight: 600 }}>
            {footerRight}
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
    }
  );
}
