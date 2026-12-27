import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PlayCard from "@/components/PlayCard";
import SubscribeForm from "@/components/SubscribeForm";
import { formatDateCN, getAllIssues, getIssueByDate } from "@/lib/content";
import { SITE_NAME, siteUrl, OG_IMAGE } from "@/lib/site";

export function generateStaticParams() {
  return getAllIssues().map((i) => ({ date: i.date }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ date: string }>;
}): Promise<Metadata> {
  const { date } = await params;
  const issue = getIssueByDate(date);
  if (!issue) return { title: "未找到这一期" };
  const description = `${issue.intro} 本期共 ${issue.items.length} 条 AI 玩法：${issue.items
    .map((i) => i.title)
    .join("；")}。`;
  return {
    title: `${date} ${issue.title}`,
    description,
    alternates: { canonical: `/daily/${date}` },
    openGraph: {
      type: "article",
      title: `${issue.title}｜${SITE_NAME} ${date}`,
      description,
      url: `${siteUrl()}/daily/${date}`,
      images: [OG_IMAGE],
      publishedTime: `${date}T08:30:00+08:00`,
    },
    twitter: {
      card: "summary_large_image",
      title: `${issue.title}｜${SITE_NAME} ${date}`,
      description,
      images: [OG_IMAGE],
    },
  };
}

export default async function DailyPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  const issue = getIssueByDate(date);
  if (!issue) notFound();

  const issues = getAllIssues();
  const idx = issues.findIndex((i) => i.date === date);
  const newer = idx > 0 ? issues[idx - 1] : null;
  const older = idx >= 0 && idx < issues.length - 1 ? issues[idx + 1] : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${SITE_NAME} ${issue.date}：${issue.title}`,
    description: issue.intro,
    url: `${siteUrl()}/daily/${issue.date}`,
    inLanguage: "zh-CN",
    itemListElement: issue.items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.title,
      url: `${siteUrl()}/play/${item.slug}`,
    })),
  };

  return (
    <div className="container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="page-head">
        <p className="issue-date">{formatDateCN(issue.date)} · 共 {issue.items.length} 条玩法</p>
        <h1>{issue.title}</h1>
        <p>{issue.intro}</p>
      </section>

      <section className="section" aria-label="本期玩法列表">
        <div className="grid">
          {issue.items.map((item) => (
            <PlayCard key={item.slug} play={{ ...item, date: issue.date }} />
          ))}
        </div>
      </section>

      <nav
        aria-label="上一期下一期"
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 16,
          padding: "10px 0 6px",
          fontSize: 15,
        }}
      >
        <span>
          {older && (
            <Link href={`/daily/${older.date}`} style={{ color: "var(--accent)" }}>
              ← 上一期：{older.title}
            </Link>
          )}
        </span>
        <span>
          {newer && (
            <Link href={`/daily/${newer.date}`} style={{ color: "var(--accent)" }}>
              下一期：{newer.title} →
            </Link>
          )}
        </span>
      </nav>

      <SubscribeForm />
    </div>
  );
}
