import { ImageResponse } from "next/og";
import { OG_FONT_BASE64 } from "@/lib/og-font";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** 站点图标（favicon）：暖纸底 + 琥珀色「玩」字，与 logo-mark 一致，构建时生成 */
export default function Icon() {
  const fontData = Buffer.from(OG_FONT_BASE64, "base64");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#faf7f2",
          borderRadius: 14,
          fontFamily: "Noto Sans CJK SC",
          fontSize: 42,
          color: "#b07d2b",
        }}
      >
        玩
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Noto Sans CJK SC", data: fontData, style: "normal", weight: 700 },
      ],
    },
  );
}
