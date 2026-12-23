export const SITE_NAME = "AI 玩法日报";
export const SITE_TAGLINE = "每天 3 分钟，刷到全网最新的 AI 玩法";
export const SITE_DESCRIPTION =
  "AI 玩法日报每天联网收集知乎、小红书、X（推特）、Threads、YouTube、Reddit、Product Hunt 等平台最新、最实用的 AI 玩法，整理成可直接照着做的步骤。免费订阅，每天早上 8:30 发到你的邮箱。";

export function siteUrl(): string {
  const url = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  return (url && url.length > 0 ? url : "https://ai-playbook-daily.vercel.app").replace(/\/$/, "");
}

export const CATEGORIES = [
  "绘画",
  "视频",
  "办公",
  "赚钱",
  "工具",
  "编程",
  "生活",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_EMOJI: Record<string, string> = {
  绘画: "🎨",
  视频: "🎬",
  办公: "💼",
  赚钱: "💰",
  工具: "🧰",
  编程: "💻",
  生活: "🏠",
};

/** 社交分享封面图（og:image / twitter:image），1200×630 */
export const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME}｜${SITE_TAGLINE}`,
};
