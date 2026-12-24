import { getAllPlays } from "@/lib/content";
import { SITE_DESCRIPTION, SITE_NAME, siteUrl } from "@/lib/site";

// 构建时生成静态 RSS，内容随每日新一期一起更新
export const dynamic = "force-static";

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function GET(): Response {
  const base = siteUrl();
  const plays = getAllPlays().slice(0, 50);
  const lastBuild = plays[0]
    ? new Date(`${plays[0].date}T08:30:00+08:00`).toUTCString()
    : new Date().toUTCString();

  const items = plays
    .map((play) => {
      const link = `${base}/play/${play.slug}`;
      const pubDate = new Date(`${play.date}T08:30:00+08:00`).toUTCString();
      const categories = [play.category, ...play.tags]
        .map((c) => `      <category>${escapeXml(c)}</category>`)
        .join("\n");
      return `    <item>
      <title>${escapeXml(play.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <description>${escapeXml(play.summary)}</description>
      <pubDate>${pubDate}</pubDate>
${categories}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${escapeXml(base)}</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>zh-CN</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${escapeXml(base)}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
