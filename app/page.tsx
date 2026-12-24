import type { Metadata } from "next";
import Link from "next/link";
import PlayCard from "@/components/PlayCard";
import SubscribeForm from "@/components/SubscribeForm";
import {
  formatDateCN,
  getAllIssues,
  getLatestIssue,
  getUsedCategories,
} from "@/lib/content";
import { CATEGORY_EMOJI, SITE_DESCRIPTION, SITE_NAME, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: `${SITE_NAME}｜每天 3 分钟，刷到全网最新的 AI 玩法`,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": [{ url: "/feed.xml", title: SITE_NAME }] },
  },
};

export default function HomePage() {
  const latest = getLatestIssue();
  const issues = getAllIssues();
  const past = issues.slice(1, 6);
  const categories = getUsedCategories();

  const jsonLd = latest
    ? {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: `${SITE_NAME} ${latest.date}：${latest.title}`,
        description: latest.intro,
        url: siteUrl(),
        inLanguage: "zh-CN",
        itemListElement: latest.items.map((item, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: item.title,
          url: `${siteUrl()}/play/${item.slug}`,
        })),
      }
    : null;

  return (
    <div className="container">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}

      <section className="hero">
        <p className="hero-eyebrow">AI 玩 法 日 报</p>
        <h1>
          每天 3 分钟，
          <br />
          刷到全网最新的 AI 玩法
        </h1>
        <p className="hero-sub">
          我们每天联网扫一遍知乎、小红书、X、Threads、YouTube、Reddit、Product Hunt，把真正能上手的新玩法挑出来，
          写成一步步能照着做的教程。看完就能玩，不用自己大海捞针。
        </p>
        <p className="hero-sources">
          数据来源：知乎 · 小红书 · X（推特）· Threads · YouTube · Reddit · Product Hunt · Hacker News
        </p>
        <SubscribeForm />
      </section>

      {categories.length > 0 && (
        <nav className="category-row" aria-label="按分类浏览">
          {categories.map((c) => (
            <Link
              key={c}
              className="category-pill"
              href={`/category/${encodeURIComponent(c)}`}
            >
              {CATEGORY_EMOJI[c] ?? "✨"} {c}
            </Link>
          ))}
        </nav>
      )}

      {latest ? (
        <section className="section" aria-labelledby="today-title">
          <p className="issue-date">今日精选 · {formatDateCN(latest.date)}</p>
          <div className="section-head">
            <h2 className="section-title" id="today-title">
              {latest.title}
            </h2>
            <Link className="section-more" href={`/daily/${latest.date}`}>
              看完整一期 →
            </Link>
          </div>
          <p className="issue-intro">{latest.intro}</p>
          <div className="grid">
            {latest.items.map((item) => (
              <PlayCard key={item.slug} play={{ ...item, date: latest.date }} />
            ))}
          </div>
        </section>
      ) : (
        <p className="empty-note">第一期内容正在路上，明天早上见。</p>
      )}

      {past.length > 0 && (
        <section className="section" aria-labelledby="past-title">
          <div className="section-head">
            <h2 className="section-title" id="past-title">
              往期回顾
            </h2>
            <Link className="section-more" href="/archive">
              全部归档 →
            </Link>
          </div>
          <ul className="issue-list">
            {past.map((issue) => (
              <li key={issue.date}>
                <Link href={`/daily/${issue.date}`}>
                  <span className="issue-list-date">{issue.date}</span>
                  <span className="issue-list-title">{issue.title}</span>
                  <span className="issue-list-count">{issue.items.length} 条玩法</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
