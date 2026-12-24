import type { DailyIssue } from "./content";
import { formatDateCN } from "./content";
import { SITE_NAME, siteUrl } from "./site";

const RESEND_API = "https://api.resend.com";

export interface ResendConfig {
  apiKey: string;
  from: string;
}

/** 读取 Resend 配置；未配置完整时返回 null（调用方据此优雅降级） */
export function getResendConfig(): ResendConfig | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM?.trim();
  if (!apiKey || !from) return null;
  if (apiKey.includes("xxxx")) return null;
  return { apiKey, from };
}

async function resendFetch(
  config: ResendConfig,
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  return fetch(`${RESEND_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
}

/** 把邮箱加入 Resend 全局联系人（订阅者名单）。已存在也视为成功。 */
export async function addSubscriber(
  config: ResendConfig,
  email: string
): Promise<{ ok: boolean; error?: string }> {
  const res = await resendFetch(config, "/contacts", {
    method: "POST",
    body: JSON.stringify({ email, unsubscribed: false }),
  });
  if (res.ok) return { ok: true };
  const body = (await res.json().catch(() => ({}))) as { message?: string };
  // 重复订阅时 Resend 会报错，对用户来说等同于已订阅成功
  if (body.message && /already exists/i.test(body.message)) return { ok: true };
  return { ok: false, error: body.message ?? `Resend 返回 ${res.status}` };
}

interface ResendContact {
  id: string;
  email: string;
  unsubscribed: boolean;
}

/** 拉取全部未退订的订阅者邮箱（Resend 默认每页 20 条，必须翻页） */
export async function listSubscribers(config: ResendConfig): Promise<string[]> {
  const emails: string[] = [];
  let after: string | null = null;
  for (let page = 0; page < 100; page++) {
    const qs = new URLSearchParams({ limit: "100" });
    if (after) qs.set("after", after);
    const res = await resendFetch(config, `/contacts?${qs.toString()}`);
    if (!res.ok) {
      throw new Error(`拉取订阅者失败：Resend 返回 ${res.status}`);
    }
    const data = (await res.json()) as {
      data?: ResendContact[];
      has_more?: boolean;
    };
    const contacts = data.data ?? [];
    for (const c of contacts) {
      if (!c.unsubscribed && c.email) emails.push(c.email);
    }
    if (!data.has_more || contacts.length === 0) break;
    after = contacts[contacts.length - 1].id;
  }
  return emails;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** 日报邮件 HTML（内联样式，兼容主流邮箱客户端） */
export function renderDigestHtml(issue: DailyIssue): string {
  const base = siteUrl();
  const itemsHtml = issue.items
    .map((item, i) => {
      const steps = item.how
        .map((s) => `<li style="margin:4px 0;">${escapeHtml(s)}</li>`)
        .join("");
      return `
      <div style="border:1px solid #e5e0d8;border-radius:12px;padding:18px 20px;margin:0 0 14px;background:#ffffff;">
        <div style="font-size:12px;color:#b07d2b;letter-spacing:1px;margin-bottom:6px;">
          ${String(i + 1).padStart(2, "0")} · ${escapeHtml(item.category)} · 热度 ${"🔥".repeat(Math.max(1, Math.min(5, item.heat)))}
        </div>
        <h2 style="font-size:18px;line-height:1.4;margin:0 0 8px;color:#1c1917;">
          <a href="${base}/play/${item.slug}" style="color:#1c1917;text-decoration:none;">${escapeHtml(item.title)}</a>
        </h2>
        <p style="font-size:14px;line-height:1.7;color:#44403c;margin:0 0 10px;">${escapeHtml(item.summary)}</p>
        <ol style="font-size:14px;line-height:1.7;color:#44403c;margin:0 0 10px;padding-left:20px;">${steps}</ol>
        <div style="font-size:12px;color:#a8a29e;">
          来源：<a href="${escapeHtml(item.source.url)}" style="color:#b07d2b;">${escapeHtml(item.source.name)}</a>
          · <a href="${base}/play/${item.slug}" style="color:#b07d2b;">在网站上看这条玩法</a>
        </div>
      </div>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="zh-CN">
<body style="margin:0;padding:0;background:#faf7f2;font-family:-apple-system,'PingFang SC','Microsoft YaHei',sans-serif;">
  <div style="max-width:640px;margin:0 auto;padding:28px 16px 40px;">
    <div style="text-align:center;margin-bottom:22px;">
      <div style="font-size:13px;letter-spacing:3px;color:#b07d2b;">${SITE_NAME}</div>
      <h1 style="font-size:24px;line-height:1.4;color:#1c1917;margin:10px 0 6px;">${escapeHtml(issue.title)}</h1>
      <div style="font-size:13px;color:#a8a29e;">${formatDateCN(issue.date)} · 共 ${issue.items.length} 条玩法</div>
    </div>
    <p style="font-size:15px;line-height:1.8;color:#44403c;margin:0 0 20px;">${escapeHtml(issue.intro)}</p>
    ${itemsHtml}
    <div style="text-align:center;margin:26px 0 8px;">
      <a href="${base}/daily/${issue.date}" style="display:inline-block;background:#1c1917;color:#faf7f2;text-decoration:none;font-size:14px;padding:11px 26px;border-radius:999px;">在网站上看完整一期</a>
    </div>
    <div style="font-size:12px;line-height:1.8;color:#a8a29e;text-align:center;margin-top:28px;border-top:1px solid #e5e0d8;padding-top:16px;">
      你收到这封邮件，是因为你订阅了「${SITE_NAME}」。<br/>
      不想再收到？回复这封邮件写「退订」，我们会把你移出名单。<br/>
      <a href="${base}" style="color:#b07d2b;">${base.replace(/^https?:\/\//, "")}</a>
    </div>
  </div>
</body>
</html>`;
}

export function digestSubject(issue: DailyIssue): string {
  return `【${SITE_NAME}】${issue.title}（${issue.date.slice(5).replace("-", "/")}）`;
}

/**
 * 给全部订阅者发送日报（Resend batch 接口，每批最多 100 封）。
 * 返回实际发送封数。
 */
export async function sendDigest(
  config: ResendConfig,
  issue: DailyIssue
): Promise<number> {
  const subscribers = await listSubscribers(config);
  if (subscribers.length === 0) return 0;

  const html = renderDigestHtml(issue);
  const subject = digestSubject(issue);
  let sent = 0;

  for (let i = 0; i < subscribers.length; i += 100) {
    const batch = subscribers.slice(i, i + 100).map((to) => ({
      from: config.from,
      to,
      subject,
      html,
    }));
    const res = await resendFetch(config, "/emails/batch", {
      method: "POST",
      body: JSON.stringify(batch),
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { message?: string };
      throw new Error(
        `发送日报失败（第 ${i / 100 + 1} 批）：${body.message ?? res.status}`
      );
    }
    sent += batch.length;
  }
  return sent;
}
