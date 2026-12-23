import { ImageResponse } from "next/og";
import { OG_FONT_BASE64 } from "@/lib/og-font";

export const alt = "AI 玩法日报｜每天 3 分钟，刷到全网最新的 AI 玩法";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** 社交分享封面图（og:image），构建时生成，无需二进制文件入库 */
export default function OpenGraphImage() {
  const fontData = Buffer.from(OG_FONT_BASE64, "base64");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 90px",
          backgroundColor: "#faf7f2",
          borderLeft: "18px solid #b07d2b",
          fontFamily: "Noto Sans CJK SC",
        }}
      >
        <div
          style={{
            fontSize: 34,
            letterSpacing: 8,
            color: "#b07d2b",
            marginBottom: 28,
          }}
        >
          AI 玩法日报
        </div>
        <div style={{ fontSize: 96, color: "#1c1917", lineHeight: 1.15 }}>
          每天 3 分钟
        </div>
        <div style={{ fontSize: 72, color: "#1c1917", lineHeight: 1.25 }}>
          刷到全网最新的 AI 玩法
        </div>
        <div style={{ fontSize: 34, color: "#78716c", marginTop: 36 }}>
          知乎 · 小红书 · X · Threads · YouTube · Reddit
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 34,
            marginTop: 28,
          }}
        >
          <span style={{ color: "#b07d2b", marginRight: 18 }}>layman.xin</span>
          <span style={{ color: "#78716c" }}>
            免费订阅，每天早上 8:30 发到邮箱
          </span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Noto Sans CJK SC",
          data: fontData,
          style: "normal",
          weight: 700,
        },
      ],
    }
  );
}
