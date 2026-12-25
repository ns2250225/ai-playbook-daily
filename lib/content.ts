import fs from "node:fs";
import path from "node:path";

export interface PlaySource {
  name: string;
  url: string;
}

export interface PlayItem {
  slug: string;
  title: string;
  summary: string;
  how: string[];
  category: string;
  tags: string[];
  source: PlaySource;
  /** 热度 1-5 */
  heat: number;
}

export interface DailyIssue {
  date: string; // YYYY-MM-DD
  title: string;
  intro: string;
  items: PlayItem[];
}

export interface PlayWithDate extends PlayItem {
  date: string;
}

const CONTENT_DIR = path.join(process.cwd(), "content", "daily");

function readIssueFile(file: string): DailyIssue | null {
  try {
    const raw = fs.readFileSync(path.join(CONTENT_DIR, file), "utf-8");
    const data = JSON.parse(raw) as DailyIssue;
    if (!data.date || !Array.isArray(data.items)) return null;
    return data;
  } catch {
    return null;
  }
}

/** 所有期，按日期从新到旧 */
export function getAllIssues(): DailyIssue[] {
  if (!fs.existsSync(CONTENT_DIR)) return [];
  return fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .map(readIssueFile)
    .filter((x): x is DailyIssue => x !== null)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getLatestIssue(): DailyIssue | null {
  return getAllIssues()[0] ?? null;
}

export function getIssueByDate(date: string): DailyIssue | null {
  return getAllIssues().find((i) => i.date === date) ?? null;
}

/** 全部玩法条目（带所属日期），新到旧；同 slug 只保留最新一期 */
export function getAllPlays(): PlayWithDate[] {
  const seen = new Set<string>();
  const plays: PlayWithDate[] = [];
  for (const issue of getAllIssues()) {
    for (const item of issue.items) {
      if (seen.has(item.slug)) continue;
      seen.add(item.slug);
      plays.push({ ...item, date: issue.date });
    }
  }
  return plays;
}

export function getPlayBySlug(slug: string): PlayWithDate | null {
  return getAllPlays().find((p) => p.slug === slug) ?? null;
}

export function getPlaysByCategory(category: string): PlayWithDate[] {
  return getAllPlays().filter((p) => p.category === category);
}

export function getUsedCategories(): string[] {
  return [...new Set(getAllPlays().map((p) => p.category))];
}

/** 相关玩法（详情页底部推荐）：同标签优先，其次同分类，加强内链 */
export function getRelatedPlays(play: PlayWithDate, limit = 3): PlayWithDate[] {
  const tags = new Set(play.tags);
  return getAllPlays()
    .filter((p) => p.slug !== play.slug)
    .map((p) => ({
      p,
      score:
        p.tags.filter((t) => tags.has(t)).length * 2 +
        (p.category === play.category ? 1 : 0),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.p);
}

export function formatDateCN(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  const wd = weekdays[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${y} 年 ${m} 月 ${d} 日 · ${wd}`;
}
