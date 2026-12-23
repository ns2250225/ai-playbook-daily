import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PlayCard from "@/components/PlayCard";
import {
  getPlaysByCategory,
  getUsedCategories,
} from "@/lib/content";
import { CATEGORY_EMOJI, SITE_NAME, siteUrl, OG_IMAGE } from "@/lib/site";

export function generateStaticParams() {
  return getUsedCategories().map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: raw } = await params;
  const category = decodeURIComponent(raw);
  const plays = getPlaysByCategory(category);
  const description = `${SITE_NAME}「${category}」分类：共 ${plays.length} 条 AI ${category}玩法，来自知乎、小红书、X、Threads、YouTube、Reddit 等平台，每条都附可照着做的步骤。最新：${plays
    .slice(0, 3)
    .map((p) => p.title)
    .join("；")}。`;
  return {
    title: `AI ${category}玩法合集`,
    description,
    alternates: { canonical: `/category/${encodeURIComponent(category)}` },
    openGraph: {
      type: "website",
      title: `AI ${category}玩法合集｜${SITE_NAME}`,
      description,
      url: `${siteUrl()}/category/${encodeURIComponent(category)}`,
      images: [OG_IMAGE],
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: raw } = await params;
  const category = decodeURIComponent(raw);
  const plays = getPlaysByCategory(category);
  if (plays.length === 0) notFound();
  const categories = getUsedCategories();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `AI ${category}玩法合集`,
    url: `${siteUrl()}/category/${encodeURIComponent(category)}`,
    inLanguage: "zh-CN",
    itemListElement: plays.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.title,
      url: `${siteUrl()}/play/${p.slug}`,
    })),
  };

  return (
    <div className="container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="page-head">
        <h1>
          {CATEGORY_EMOJI[category] ?? "✨"} AI {category}玩法
        </h1>
        <p>
          共 {plays.length} 条，全部来自全网公开平台的真实讨论，每条都整理成了能直接上手的步骤。
        </p>
      </section>

      <nav className="category-row" aria-label="切换分类">
        {categories.map((c) => (
          <Link
            key={c}
            className={c === category ? "category-pill active" : "category-pill"}
            href={`/category/${encodeURIComponent(c)}`}
          >
            {CATEGORY_EMOJI[c] ?? "✨"} {c}
          </Link>
        ))}
      </nav>

      <section className="section" aria-label={`${category}玩法列表`}>
        <div className="grid">
          {plays.map((p) => (
            <PlayCard key={p.slug} play={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
