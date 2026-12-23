import Link from "next/link";
import type { PlayWithDate } from "@/lib/content";
import { CATEGORY_EMOJI } from "@/lib/site";

export default function PlayCard({ play }: { play: PlayWithDate }) {
  const heat = Math.max(1, Math.min(5, play.heat));
  return (
    <article className="card">
      <div className="card-meta">
        <Link className="chip" href={`/category/${encodeURIComponent(play.category)}`}>
          {CATEGORY_EMOJI[play.category] ?? "✨"} {play.category}
        </Link>
        <span className="heat" aria-label={`热度 ${heat} 分（满分 5）`}>
          {"🔥".repeat(heat)}
        </span>
      </div>
      <h3 className="card-title">
        <Link href={`/play/${play.slug}`}>{play.title}</Link>
      </h3>
      <p className="card-summary">{play.summary}</p>
      <div className="card-foot">
        <span className="card-source">来源 · {play.source.name}</span>
        <Link className="card-more" href={`/play/${play.slug}`}>
          看玩法步骤 →
        </Link>
      </div>
    </article>
  );
}
