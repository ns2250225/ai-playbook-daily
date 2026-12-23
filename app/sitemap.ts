import type { MetadataRoute } from "next";
import { getAllIssues, getAllPlays, getUsedCategories } from "@/lib/content";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const issues = getAllIssues();
  const latest = issues[0]?.date;

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: base,
      lastModified: latest ? new Date(`${latest}T08:30:00+08:00`) : new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    { url: `${base}/archive`, changeFrequency: "daily", priority: 0.7 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.5 },
  ];

  const dailyPages: MetadataRoute.Sitemap = issues.map((issue) => ({
    url: `${base}/daily/${issue.date}`,
    lastModified: new Date(`${issue.date}T08:30:00+08:00`),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const playPages: MetadataRoute.Sitemap = getAllPlays().map((play) => ({
    url: `${base}/play/${play.slug}`,
    lastModified: new Date(`${play.date}T08:30:00+08:00`),
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  const categoryPages: MetadataRoute.Sitemap = getUsedCategories().map((c) => ({
    url: `${base}/category/${encodeURIComponent(c)}`,
    changeFrequency: "daily",
    priority: 0.6,
  }));

  return [...staticPages, ...dailyPages, ...playPages, ...categoryPages];
}
