import { NextResponse } from "next/server";
import { addSubscriber, getResendConfig } from "@/lib/email";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  let email = "";
  try {
    const body = (await request.json()) as { email?: unknown };
    email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  } catch {
    return NextResponse.json(
      { ok: false, error: "请求格式不对，请刷新页面再试。" },
      { status: 400 }
    );
  }

  if (!EMAIL_RE.test(email) || email.length > 254) {
    return NextResponse.json(
      { ok: false, error: "邮箱格式看起来不对，检查一下再提交。" },
      { status: 400 }
    );
  }

  const config = getResendConfig();
  if (!config) {
    // 尚未配置 Resend：明确告知，但不崩溃
    return NextResponse.json(
      {
        ok: false,
        error: "订阅系统还在配置中（站长尚未接入邮件服务），请过几天再来。",
      },
      { status: 503 }
    );
  }

  try {
    const result = await addSubscriber(config, email);
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: `订阅失败：${result.error ?? "邮件服务返回异常"}` },
        { status: 502 }
      );
    }
    return NextResponse.json({
      ok: true,
      message: "订阅成功！明天早上 8:30，第一封日报准时到你的邮箱。",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "订阅失败：连不上邮件服务，请稍后再试。" },
      { status: 502 }
    );
  }
}
