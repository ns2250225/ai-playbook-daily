"use client";

import { useState } from "react";

type Status = "idle" | "loading" | "success" | "error";

export default function SubscribeForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "loading") return;
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (res.ok && data.ok) {
        setStatus("success");
        setMessage(data.message ?? "订阅成功！明天早上 8:30，第一封日报准时到。");
        setEmail("");
      } else {
        setStatus("error");
        setMessage(data.error ?? "订阅失败，请稍后再试。");
      }
    } catch {
      setStatus("error");
      setMessage("网络开小差了，请稍后再试。");
    }
  }

  return (
    <div className={compact ? "subscribe compact" : "subscribe"}>
      {!compact && (
        <>
          <h2 className="subscribe-title">每天早上，把最新 AI 玩法送到你邮箱</h2>
          <p className="subscribe-desc">
            免费订阅，每天 8:30 一封：6–8 条能照着做的 AI 玩法步骤，3 分钟看完。不发广告，随时可退订。
          </p>
        </>
      )}
      <form className="subscribe-form" onSubmit={onSubmit}>
        <label className="sr-only" htmlFor={compact ? "email-compact" : "email-main"}>
          邮箱地址
        </label>
        <input
          id={compact ? "email-compact" : "email-main"}
          type="email"
          required
          placeholder="输入你的邮箱，如 you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={status === "loading"}
          autoComplete="email"
        />
        <button type="submit" disabled={status === "loading"}>
          {status === "loading" ? "订阅中…" : "免费订阅"}
        </button>
      </form>
      {message && (
        <p
          className={status === "success" ? "subscribe-msg ok" : "subscribe-msg err"}
          role="status"
        >
          {message}
        </p>
      )}
    </div>
  );
}
