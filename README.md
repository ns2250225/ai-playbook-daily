# AI 玩法日报

每天联网收集知乎、小红书、X（推特）、Reddit、Product Hunt 等平台最新、最实用的 AI 玩法，
整理成中文摘要 + 可照着做的步骤，发布在网站上，并通过邮件每天早上 8:30 发给订阅者。

技术栈：Next.js（App Router）+ TypeScript + 原生 CSS，零额外运行时依赖。部署目标：Vercel。
邮件服务：Resend（订阅名单 + 日报发送）。

## 项目结构

```
ai-playbook-daily/
├── app/
│   ├── page.tsx                  # 首页：今日精选 + 往期入口 + 订阅框
│   ├── daily/[date]/page.tsx     # 每期页 /daily/2026-12-23
│   ├── play/[slug]/page.tsx      # 每条玩法详情页（独立 SEO + FAQ）
│   ├── category/[category]/      # 分类页（绘画/视频/办公/赚钱/工具/编程/生活）
│   ├── archive/page.tsx          # 往期归档
│   ├── about/page.tsx            # 关于页
│   ├── sitemap.ts                # 自动生成 sitemap.xml
│   ├── robots.ts                 # 自动生成 robots.txt
│   ├── globals.css               # 全站样式（原生 CSS）
│   └── api/
│       ├── subscribe/route.ts    # POST 邮箱订阅 → Resend Audience
│       └── cron/digest/route.ts  # GET 每日日报发送（Vercel Cron 调用）
├── components/
│   ├── SubscribeForm.tsx         # 订阅框组件
│   └── PlayCard.tsx              # 玩法卡片组件
├── lib/
│   ├── content.ts                # 读取 content/daily/*.json 并聚合
│   ├── email.ts                  # 日报邮件 HTML 模板 + Resend API 封装
│   └── site.ts                   # 站名、分类等站点常量
├── content/daily/
│   ├── 2026-12-22.json           # 每期内容，一个文件一期
│   └── 2026-12-23.json
├── public/llms.txt               # 给 AI 搜索引擎看的站点说明（GEO）
├── vercel.json                   # Cron：每天 UTC 00:30（北京 08:30）发日报
└── .env.example                  # 环境变量模板
```

## 本地运行

```bash
npm install
cp .env.example .env.local   # 按下面说明填值；不填也能跑，订阅接口会返回"配置中"提示
npm run dev                  # http://localhost:3000
npm run build                # 生产构建验证
```

## 环境变量

| 变量 | 说明 | 示例 |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | 网站公开地址，不带末尾斜杠 | `https://ai-playbook-daily.vercel.app` |
| `RESEND_API_KEY` | Resend API Key | `re_xxxxxxxx` |
| `RESEND_AUDIENCE_ID` | Resend 订阅名单（Audience）ID | `xxxxxxxx-xxxx-...` |
| `RESEND_FROM` | 日报发件人，需在已验证域名下 | `AI 玩法日报 <digest@yourdomain.com>` |
| `CRON_SECRET` | 定时任务鉴权密钥，自己生成一串随机字符 | 32 位以上随机串 |

未配置 Resend 时网站照常浏览：订阅接口返回明确的"配置中"错误，日报 cron 返回 `skipped` 说明，不会崩溃。

## Resend 配置步骤

1. 注册 [resend.com](https://resend.com) 账号（免费额度：每月 3000 封、每天 100 封，起步够用）。
2. **API Keys** 页面 → Create API Key，复制 `re_` 开头的密钥 → 填到 `RESEND_API_KEY`。
3. **Audiences** 页面 → Create Audience（如命名 `daily-subscribers`），复制 Audience ID → 填到 `RESEND_AUDIENCE_ID`。
4. **Domains** 页面 → Add Domain，添加自己的域名并按提示在 DNS 里加 SPF/DKIM 记录，验证通过后发件地址用该域名（如 `digest@yourdomain.com`）→ 填到 `RESEND_FROM`。
   - 暂时没有域名时，`RESEND_FROM` 可填 `AI 玩法日报 <onboarding@resend.dev>` 做测试，但只能发给注册邮箱本人，正式运营务必绑自己的域名，否则送达率很差、容易进垃圾箱。

## 部署到 Vercel（GitHub 导入方式，推荐）

1. 把本项目推到你的 GitHub 仓库（公开或私有均可）。
2. 登录 [vercel.com](https://vercel.com) → Add New → Project → Import 这个仓库，框架会自动识别为 Next.js，不用改构建设置。
3. 在导入页或 Project Settings → Environment Variables 里填上上面 5 个环境变量（`NEXT_PUBLIC_SITE_URL` 先填 Vercel 分配的域名，绑自定义域名后改过来重新部署）。
4. Deploy。之后每次往 GitHub 推代码，Vercel 自动重新部署。
5. Cron 已在 `vercel.json` 里配置：每天 UTC 00:30（北京时间 08:30）自动调用 `/api/cron/digest`。
   Vercel 会自动带上 `Authorization: Bearer <CRON_SECRET>`，只要环境变量里设了 `CRON_SECRET` 即可。
   注意：Vercel 免费版（Hobby）Cron 每天最多触发一次、时间可能有几十分钟浮动，对日报足够。
6. （可选）Settings → Domains 绑定自定义域名，并把 `NEXT_PUBLIC_SITE_URL` 改成该域名后重新部署，
   sitemap、OpenGraph、邮件里的链接会自动跟着变。

## 每日内容更新流程

每天只需新增一个文件，不用改任何代码：

1. 在 `content/daily/` 下新建 `YYYY-MM-DD.json`（参考已有两期格式）：

   ```json
   {
     "date": "2026-12-24",
     "title": "本期主题一句话",
     "intro": "本期导语，2-3 句",
     "items": [
       {
         "slug": "english-kebab-case-unique-id",
         "title": "玩法标题",
         "summary": "中文摘要，说明这是什么、为什么值得试",
         "how": ["第一步……", "第二步……", "第三步……"],
         "category": "绘画",
         "tags": ["标签1", "标签2"],
         "source": { "name": "小红书", "url": "https://www.xiaohongshu.com/..." },
         "heat": 4
       }
     ]
   }
   ```

   - `category` 从「绘画 / 视频 / 办公 / 赚钱 / 工具 / 编程 / 生活」里选（新分类会自动生成分类页）。
   - `slug` 全站唯一，用英文小写加连字符，它决定详情页 URL `/play/<slug>`。
   - `heat` 为热度 1–5。
2. 提交并推送到 GitHub，Vercel 自动部署，首页、归档、分类、sitemap 全部自动更新。
3. 当天 08:30 的 Cron 会读取**最新一期**并群发日报邮件。
   ⚠️ 注意：如果某天没更新新一期，Cron 会把上一期再发一遍。运营时请保证每天在 08:30 前把新一期推上去；
   若计划停更某天，可在 Vercel 后台临时关闭 Cron（Project → Settings → Cron Jobs）。

## SEO / GEO 已内置

- 每页独立 `title` / `description` / OpenGraph / canonical；详情页按玩法生成关键词。
- `app/sitemap.ts` 自动生成 sitemap（首页、每期、每条玩法、每个分类）。
- `app/robots.ts` 允许抓取、屏蔽 `/api/`，并声明 sitemap 地址。
- JSON-LD 结构化数据：全站 WebSite、首页/每期/分类 ItemList、详情页 Article + FAQPage。
- 详情页含基于玩法内容生成的 FAQ 问答段落，利于搜索引擎与 AI 问答引用。
- `public/llms.txt`：给 AI 搜索引擎的站点结构说明。
- 语义化标题层级（h1/h2/h3）、面包屑导航、移动端适配。

## 常见问题

- **订阅时提示"订阅系统还在配置中"**：`RESEND_API_KEY` / `RESEND_AUDIENCE_ID` / `RESEND_FROM` 没填或还是占位符。
- **日报没发出去**：先在 Vercel 后台看 Cron Jobs 的执行日志；接口返回 `skipped` 说明 Resend 未配置，
  返回 401 说明 `CRON_SECRET` 与请求头不一致（手动测试时需带 `Authorization: Bearer <CRON_SECRET>`）。
- **手动触发一次日报**（测试用）：
  `curl -H "Authorization: Bearer <CRON_SECRET>" https://你的域名/api/cron/digest`
- **邮件进垃圾箱**：确认发件域名已在 Resend 验证（SPF/DKIM 通过），且 `RESEND_FROM` 用的是该域名。
