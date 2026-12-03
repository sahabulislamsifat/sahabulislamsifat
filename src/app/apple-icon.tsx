import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#090B10",
          border: "2px solid #232734",
          borderRadius: 11,
          color: "#F8FAFC",
          fontFamily: "Arial, sans-serif",
          fontSize: 64,
          fontWeight: 700,
          letterSpacing: -4,
        }}
      >
        SI
      </div>
    ),
    size
  );
}
