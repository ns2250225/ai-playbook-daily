import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PlayCard from "@/components/PlayCard";
import SubscribeForm from "@/components/SubscribeForm";
import {
  formatDateCN,
  getAllPlays,
  getPlayBySlug,
  getRelatedPlays,
  type PlayWithDate,
} from "@/lib/content";
import { CATEGORY_EMOJI, SITE_NAME, siteUrl, OG_IMAGE } from "@/lib/site";

export function generateStaticParams() {
  return getAllPlays().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const play = getPlayBySlug(slug);
  if (!play) return { title: "未找到这条玩法" };
  return {
    title: play.title,
    description: play.summary,
    keywords: [play.category, ...play.tags, "AI 玩法"],
    alternates: { canonical: `/play/${play.slug}` },
    openGraph: {
      type: "article",
      title: `${play.title}｜${SITE_NAME}`,
      description: play.summary,
      url: `${siteUrl()}/play/${play.slug}`,
      images: [OG_IMAGE],
      publishedTime: `${play.date}T08:30:00+08:00`,
      tags: play.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: `${play.title}｜${SITE_NAME}`,
      description: play.summary,
      images: [OG_IMAGE.url],
    },
  };
}

/** 基于玩法内容生成 FAQ（利于搜索与 AI 问答引用） */
function buildFaq(play: PlayWithDate): { q: string; a: string }[] {
  return [
    {
      q: `「${play.title}」是什么玩法？`,
      a: play.summary,
    },
    {
      q: `这个 ${play.category} 玩法具体怎么做？`,
      a: play.how.map((s, i) => `第 ${i + 1} 步：${s}`).join(" "),
    },
    {
      q: "这个玩法是从哪里看到的？",
      a: `它来自 ${play.source.name}，由${SITE_NAME}在 ${play.date} 的一期中收录整理。原始讨论可以看来源链接：${play.source.url}。`,
    },
    {
      q: "在哪里能每天看到这类新玩法？",
      a: `${SITE_NAME}每天早上 7:00 发布新一期、8:30 把日报发到订阅邮箱，收集知乎、小红书、X、Threads、YouTube、Reddit 等平台的最新 AI 玩法。你可以在本站免费订阅邮箱日报，每天自动收到。`,
    },
  ];
}

export default async function PlayPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const play = getPlayBySlug(slug);
  if (!play) notFound();

  const related = getRelatedPlays(play);
  const faq = buildFaq(play);
  const heat = Math.max(1, Math.min(5, play.heat));

  const pageUrl = `${siteUrl()}/play/${play.slug}`;
  const authorLd = {
    "@type": "Organization",
    name: SITE_NAME,
    url: siteUrl(),
  };

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: play.title,
    description: play.summary,
    image: [`${siteUrl()}/opengraph-image`],
    inLanguage: "zh-CN",
    articleSection: play.category,
    keywords: play.tags.join(", "),
    datePublished: `${play.date}T08:30:00+08:00`,
    dateModified: `${play.date}T08:30:00+08:00`,
    url: pageUrl,
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
    author: authorLd,
    publisher: authorLd,
    isBasedOn: play.source.url,
  };

  const howToLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: play.title,
    description: play.summary,
    image: [`${siteUrl()}/opengraph-image`],
    inLanguage: "zh-CN",
    datePublished: `${play.date}T08:30:00+08:00`,
    author: authorLd,
    step: play.how.map((step, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: `步骤 ${i + 1}：${step.slice(0, 18)}${step.length > 18 ? "…" : ""}`,
      text: step,
      url: `${pageUrl}#step-${i + 1}`,
    })),
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "首页", item: siteUrl() },
      {
        "@type": "ListItem",
        position: 2,
        name: `${play.date} 一期`,
        item: `${siteUrl()}/daily/${play.date}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: play.category,
        item: `${siteUrl()}/category/${encodeURIComponent(play.category)}`,
      },
      { "@type": "ListItem", position: 4, name: play.title, item: pageUrl },
    ],
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />

      <article className="article">
        <nav className="breadcrumb" aria-label="面包屑">
          <Link href="/">首页</Link> /{" "}
          <Link href={`/daily/${play.date}`}>{play.date} 一期</Link> /{" "}
          <Link href={`/category/${encodeURIComponent(play.category)}`}>
            {play.category}
          </Link>
        </nav>

        <div className="card-meta" style={{ marginBottom: 0 }}>
          <Link
            className="chip"
            href={`/category/${encodeURIComponent(play.category)}`}
          >
            {CATEGORY_EMOJI[play.category] ?? "✨"} {play.category}
          </Link>
          <span className="heat" aria-label={`热度 ${heat} 分（满分 5）`}>
            {"🔥".repeat(heat)}
          </span>
        </div>

        <h1>{play.title}</h1>
        <p className="issue-date">
          收录于 {formatDateCN(play.date)} · 来源 {play.source.name}
        </p>
        <p className="article-lede">{play.summary}</p>

        <h2>怎么玩：照着做就行</h2>
        <ol className="steps">
          {play.how.map((step, i) => (
            <li key={i} id={`step-${i + 1}`}>{step}</li>
          ))}
        </ol>

        {play.tags.length > 0 && (
          <div className="tag-row" aria-label="标签">
            {play.tags.map((t) => (
              <span key={t} className="tag">
                #{t}
              </span>
            ))}
          </div>
        )}

        <div className="source-box">
          原始来源：{play.source.name} ——{" "}
          <a href={play.source.url} target="_blank" rel="noopener noreferrer">
            去原平台看讨论 ↗
          </a>
          。玩法由{SITE_NAME}整理成中文步骤，细节以原帖为准。
        </div>

        <h2>常见问题</h2>
        {faq.map((f) => (
          <div className="faq-item" key={f.q}>
            <h3>{f.q}</h3>
            <p>{f.a}</p>
          </div>
        ))}
      </article>

      {related.length > 0 && (
        <section className="section" aria-labelledby="related-title">
          <div className="section-head">
            <h2 className="section-title" id="related-title">
              更多{play.category}玩法
            </h2>
            <Link
              className="section-more"
              href={`/category/${encodeURIComponent(play.category)}`}
            >
              看全部 →
            </Link>
          </div>
          <div className="grid">
            {related.map((p) => (
              <PlayCard key={p.slug} play={p} />
            ))}
          </div>
        </section>
      )}

      <SubscribeForm />
    </div>
  );
}
