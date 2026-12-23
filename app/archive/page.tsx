import type { Metadata } from "next";
import Link from "next/link";
import { getAllIssues } from "@/lib/content";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "往期归档",
  description: `${SITE_NAME}全部往期归档：按日期浏览每天收录的 AI 玩法，来自知乎、小红书、X、Threads、YouTube、Reddit、Product Hunt 等平台。`,
  alternates: { canonical: "/archive" },
};

export default function ArchivePage() {
  const issues = getAllIssues();
  const totalPlays = issues.reduce((n, i) => n + i.items.length, 0);

  return (
    <div className="container">
      <section className="page-head">
        <h1>往期归档</h1>
        <p>
          已更新 {issues.length} 期、共 {totalPlays} 条玩法。点开任意一期，看当天的全部精选。
        </p>
      </section>

      <section className="section" aria-label="全部期数">
        {issues.length === 0 ? (
          <p className="empty-note">还没有往期内容，第一期正在路上。</p>
        ) : (
          <ul className="issue-list">
            {issues.map((issue) => (
              <li key={issue.date}>
                <Link href={`/daily/${issue.date}`}>
                  <span className="issue-list-date">{issue.date}</span>
                  <span className="issue-list-title">{issue.title}</span>
                  <span className="issue-list-count">
                    {issue.items.length} 条玩法
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
