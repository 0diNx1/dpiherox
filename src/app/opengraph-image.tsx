import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "DPIHEROX cybersecurity community";

export default function Image() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "#171918", color: "#e8ebea" }}>
      <div style={{ fontSize: 110, color: "#34c77f" }}>DPIHEROX</div>
      <div style={{ fontSize: 44 }}>Cybersecurity community forum</div>
    </div>,
    size,
  );
}
