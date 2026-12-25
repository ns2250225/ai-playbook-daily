import { NextResponse } from "next/server";
import { getLatestIssue } from "@/lib/content";
import { getResendConfig, sendDigest } from "@/lib/email";

// 每天由 Vercel Cron 调用（vercel.json 配置：UTC 00:30 = 北京时间 08:30）。
// Vercel 会自动带上 Authorization: Bearer <CRON_SECRET>。
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (secret) {
    const token = request.headers
      .get("authorization")
      ?.replace(/^Bearer\s+/i, "")
      .trim();
    if (token !== secret) {
      return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
    }
  }

  const issue = getLatestIssue();
  if (!issue) {
    return NextResponse.json({ ok: true, skipped: "还没有任何一期内容" });
  }

  // 日期校验：最新一期不是今天（北京时间）就跳过，避免推送延迟时重发旧期。
  // 手动补发时可带 ?force=1 绕过。
  const todayCN = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
  }).format(new Date());
  const force = new URL(request.url).searchParams.get("force") === "1";
  if (issue.date !== todayCN && !force) {
    return NextResponse.json({
      ok: true,
      skipped: `最新一期是 ${issue.date}，不是今天 ${todayCN}，跳过发送避免重复`,
      issue: issue.date,
    });
  }

  const config = getResendConfig();
  if (!config) {
    return NextResponse.json({
      ok: true,
      skipped: "Resend 未配置（缺 RESEND_API_KEY / RESEND_FROM），本次未发送",
      issue: issue.date,
    });
  }

  try {
    const sent = await sendDigest(config, issue);
    return NextResponse.json({ ok: true, issue: issue.date, sent });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        issue: issue.date,
        error: err instanceof Error ? err.message : "发送失败",
      },
      { status: 502 }
    );
  }
}
