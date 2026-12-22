import { ImageResponse } from "next/og";
import { site, theme } from "@/content";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: theme.colors.accent, color: theme.colors.onAccent, fontSize: 44, fontWeight: 700, borderRadius: 14 }}>
        {site.name.charAt(0)}
      </div>
    ),
    size,
  );
}
