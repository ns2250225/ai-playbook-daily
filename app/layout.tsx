import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import SubscribeForm from "@/components/SubscribeForm";
import { Analytics } from "@vercel/analytics/next";
import { getUsedCategories } from "@/lib/content";
import {
  CATEGORY_EMOJI,
  SITE_DESCRIPTION,
  SITE_NAME,
  OG_IMAGE,
  SITE_TAGLINE,
  siteUrl,
} from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${SITE_NAME}｜${SITE_TAGLINE}`,
    template: `%s｜${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "AI 玩法",
    "AI 工具",
    "人工智能",
    "AI 绘画",
    "AI 视频",
    "AI 办公",
    "AI 赚钱",
    "提示词",
    "日报",
    "电子报",
  ],
  openGraph: {
    type: "website",
    locale: "zh_CN",
    siteName: SITE_NAME,
    title: `${SITE_NAME}｜${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    url: siteUrl(),
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE.url],
    title: `${SITE_NAME}｜${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
  },
  robots: { index: true, follow: true },
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": [{ url: "/feed.xml", title: SITE_NAME }] },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const categories = getUsedCategories();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: siteUrl(),
    description: SITE_DESCRIPTION,
    inLanguage: "zh-CN",
    publisher: { "@type": "Organization", name: SITE_NAME, url: siteUrl() },
  };

  return (
    <html lang="zh-CN">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <header className="site-header">
          <div className="container header-inner">
            <Link href="/" className="logo" aria-label={`${SITE_NAME} 首页`}>
              <span className="logo-mark">玩</span>
              {SITE_NAME}
              <small>{SITE_TAGLINE}</small>
            </Link>
            <nav className="main-nav" aria-label="主导航">
              <Link href="/">今日精选</Link>
              <Link href="/archive">往期归档</Link>
              <Link href="/about">关于</Link>
            </nav>
          </div>
        </header>

        <main>{children}</main>

        <footer className="site-footer">
          <div className="container">
            <div className="footer-inner">
              <div>
                <p className="footer-brand">{SITE_NAME}</p>
                <p className="footer-desc">
                  每天联网收集知乎、小红书、X、Threads、YouTube、Reddit、Product Hunt
                  等平台最新、最实用的 AI 玩法，整理成能直接照着做的步骤。
                </p>
                <nav className="footer-links" aria-label="分类导航">
                  {categories.map((c) => (
                    <Link key={c} href={`/category/${encodeURIComponent(c)}`}>
                      {CATEGORY_EMOJI[c] ?? "✨"} {c}
                    </Link>
                  ))}
                  <Link href="/archive">全部往期</Link>
                  <Link href="/about">关于本站</Link>
                </nav>
              </div>
              <div>
                <p className="footer-brand" style={{ fontSize: 17 }}>
                  订阅日报
                </p>
                <p className="footer-desc" style={{ marginBottom: 14 }}>
                  每天早上 8:30，一封邮件，3 分钟看完今天的新玩法。
                </p>
                <SubscribeForm compact />
              </div>
            </div>
            <div className="footer-bottom">
              <span>© {new Date().getFullYear()} {SITE_NAME} · 内容整理自公开平台，版权归原作者所有</span>
              <span>每天更新 · 免费订阅</span>
            </div>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
