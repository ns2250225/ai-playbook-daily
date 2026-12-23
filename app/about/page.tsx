import type { Metadata } from "next";
import SubscribeForm from "@/components/SubscribeForm";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const metadata: Metadata = {
  title: "关于本站",
  description: `${SITE_NAME}是什么、内容从哪来、怎么订阅每天早上 8:30 的 AI 玩法日报邮件。`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="container">
      <section className="page-head">
        <h1>关于{SITE_NAME}</h1>
        <p>{SITE_TAGLINE}。</p>
      </section>

      <div className="prose">
        <h2>这是什么站？</h2>
        <p>
          AI 的新玩法每天都在各个平台冒出来：知乎上的实操帖、小红书上的出图教程、X
          上的提示词技巧、Threads 上的短帖灵感、YouTube 上的实操演示、Reddit 上的工具测评、Product Hunt
          上的新产品。信息太多、太散，自己刷一圈要一小时。
        </p>
        <p>
          {SITE_NAME}做的事很简单：每天早上把这些平台扫一遍，挑出真正能上手、值得一试的玩法，
          整理成中文摘要 + 一步步能照着做的步骤，6–8 条一期，3 分钟看完。
        </p>

        <h2>内容从哪里来？</h2>
        <p>
          每条玩法都标注来源平台并附原始链接，方便你去看原讨论。内容整理自公开平台，
          版权归原作者所有；如果你的内容被收录且希望移除，联系我们即可处理。
        </p>

        <h2>怎么订阅日报？</h2>
        <p>
          在下方填邮箱即可免费订阅。每天早上 8:30（北京时间）我们会把当天一期发到你的邮箱，
          不发广告，随时可以退订（回复邮件写「退订」）。
        </p>

        <h2>分类说明</h2>
        <ul>
          <li>🎨 绘画：AI 出图、修图、风格迁移、提示词技巧</li>
          <li>🎬 视频：AI 视频生成、数字人、剪辑自动化</li>
          <li>💼 办公：文档、表格、会议、汇报提效</li>
          <li>💰 赚钱：用 AI 接单、做内容、开店的实操路径</li>
          <li>🧰 工具：值得一试的新 AI 产品与小工具</li>
          <li>💻 编程：AI 写代码、做网站、自动化脚本</li>
          <li>🏠 生活：学习、旅行、健康、日常琐事里的 AI 用法</li>
        </ul>
      </div>

      <SubscribeForm />
    </div>
  );
}
